"""
SafeEdge AI — FastAPI backend for React frontend.
Run: uvicorn api_server:app --reload --port 8000
"""

import base64
import os
import tempfile
from contextlib import asynccontextmanager

import cv2
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from ultralytics import YOLO

from src.fall_detection import detect_fall
from src.zone_detection import check_restricted_zone

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_DIR = os.path.join(BASE_DIR, "outputs")
os.makedirs(OUTPUT_DIR, exist_ok=True)

person_model = None
ppe_model = None


def load_models():
    global person_model, ppe_model
    person_model = YOLO(os.path.join(BASE_DIR, "models", "person_detection.pt"))
    ppe_model = YOLO(os.path.join(BASE_DIR, "models", "vest.pt"))


@asynccontextmanager
async def lifespan(app: FastAPI):
    load_models()
    yield


app = FastAPI(title="SafeEdge AI API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def bgr_to_data_url(img_bgr) -> str:
    _, buffer = cv2.imencode(".jpg", img_bgr, [cv2.IMWRITE_JPEG_QUALITY, 90])
    encoded = base64.b64encode(buffer).decode("utf-8")
    return f"data:image/jpeg;base64,{encoded}"


from src.risk_engine import calculate_risk


def assess_risk(person_count, helmet_count, vest_count, fall_count=0, zone_violations=0):
    res = calculate_risk(person_count, helmet_count, vest_count, fall_count, zone_violations)
    return {
        "missingHelmets": res["missingHelmets"],
        "missingVests": res["missingVests"],
        "riskScore": res["riskScore"],
        "riskLevel": res["riskLevel"],
        "compliance": res["compliance"],
        "violations": res["violations"],
        "insights": res["insights"],
    }



@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "models_loaded": person_model is not None and ppe_model is not None,
    }


@app.post("/api/analyze/image")
async def analyze_image(image: UploadFile = File(...)):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload a valid image file (JPG, PNG).")

    contents = await image.read()
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
        tmp.write(contents)
        image_path = tmp.name

    try:
        person_results = person_model.predict(source=image_path, conf=0.5, verbose=False)
        ppe_results = ppe_model.predict(source=image_path, conf=0.5, verbose=False)

        person_count = len(person_results[0].boxes)
        person_img = person_results[0].plot()
        ppe_img = ppe_results[0].plot()

        helmet_count = 0
        vest_count = 0
        for box in ppe_results[0].boxes:
            cls = int(box.cls[0])
            if cls == 0:
                helmet_count += 1
            elif cls == 1:
                vest_count += 1

        base_image = cv2.imread(image_path)
        fall_count, fall_img = detect_fall(person_results, base_image.copy() if base_image is not None else None)

        zone_output_path = os.path.join(OUTPUT_DIR, "restricted_zone_result.jpg")
        zone_violations, zone_img = check_restricted_zone(
            image_path,
            person_results,
            save_path=zone_output_path,
        )

        risk = assess_risk(person_count, helmet_count, vest_count, fall_count, zone_violations)

        return {
            "personCount": person_count,
            "helmetCount": helmet_count,
            "vestCount": vest_count,
            "fallCount": fall_count,
            "zoneViolations": zone_violations,
            "personDetectionImage": bgr_to_data_url(person_img),
            "ppeDetectionImage": bgr_to_data_url(ppe_img),
            "fallDetectionImage": bgr_to_data_url(fall_img) if fall_img is not None else None,
            "zoneDetectionImage": bgr_to_data_url(zone_img) if zone_img is not None else None,
            **risk,
        }
    finally:
        try:
            os.remove(image_path)
        except OSError:
            pass


@app.post("/api/analyze/video")
async def analyze_video(video: UploadFile = File(...)):
    if not video.content_type or not video.content_type.startswith("video/"):
        raise HTTPException(status_code=400, detail="Please upload a valid video file (MP4, AVI, MOV).")

    contents = await video.read()
    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
        tmp.write(contents)
        video_path = tmp.name

    try:
        from src.video_analysis import analyze_video as run_video_analysis

        result = run_video_analysis(video_path, person_model=person_model, ppe_model=ppe_model)
        persons = result["persons"]
        helmets = result["helmets"]
        vests = result["vests"]
        fall_count = result.get("fallCount", 0)
        zone_violations = result.get("zoneViolations", 0)
        risk = assess_risk(persons, helmets, vests, fall_count, zone_violations)

        return {
            "persons": persons,
            "helmets": helmets,
            "vests": vests,
            "fallCount": fall_count,
            "zoneViolations": zone_violations,
            "timeline": result.get("timeline", []),
            "processedVideoUrl": "/api/outputs/video_result.mp4",
            **risk,
        }
    finally:
        try:
            os.remove(video_path)
        except OSError:
            pass


@app.get("/api/outputs/{filename}")
async def get_output(filename: str):
    path = os.path.join(OUTPUT_DIR, filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Output file not found.")
    return FileResponse(
        path,
        media_type="video/mp4",
        filename=filename,
        headers={
            "Accept-Ranges": "bytes",
            "Cache-Control": "no-cache",
            "Access-Control-Allow-Origin": "*",
        },
    )
