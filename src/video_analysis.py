import os
import subprocess

import cv2
import imageio_ffmpeg
from collections import Counter
from ultralytics import YOLO

from src.fall_detection import detect_fall_on_frame
from src.zone_detection import check_restricted_zone_frame

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PERSON_MODEL = os.path.join(BASE_DIR, "models", "person_detection.pt")
PPE_MODEL = os.path.join(BASE_DIR, "models", "vest.pt")

RAW_VIDEO = os.path.join(BASE_DIR, "outputs", "video_result_raw.mp4")
OUTPUT_VIDEO = os.path.join(BASE_DIR, "outputs", "video_result.mp4")

FRAME_SKIP = 3
MAX_ANALYZED_FRAMES = 120


def convert_to_browser_mp4(input_path, output_path):
    """Re-encode OpenCV mp4v output to H.264 for Chrome/Edge playback."""
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [
            ffmpeg,
            "-y",
            "-i",
            input_path,
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "23",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-an",
            output_path,
        ],
        check=True,
        capture_output=True,
    )
    return output_path


def analyze_video(video_path, person_model=None, ppe_model=None):
    if person_model is None:
        person_model = YOLO(PERSON_MODEL)
    if ppe_model is None:
        ppe_model = YOLO(PPE_MODEL)

    cap = cv2.VideoCapture(video_path)

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = int(cap.get(cv2.CAP_PROP_FPS)) or 25
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    os.makedirs(os.path.join(BASE_DIR, "outputs"), exist_ok=True)

    writer = cv2.VideoWriter(
        RAW_VIDEO,
        cv2.VideoWriter_fourcc(*"mp4v"),
        fps,
        (width, height),
    )

    person_counts = []
    helmet_counts = []
    vest_counts = []
    fall_counts = []
    zone_violation_counts = []
    timeline = []

    frame_index = 0
    analyzed_frames = 0
    last_annotated = None

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        frame_index += 1
        run_detection = frame_index % FRAME_SKIP == 0 and analyzed_frames < MAX_ANALYZED_FRAMES

        if run_detection:
            analyzed_frames += 1
            person_results = person_model.predict(frame, conf=0.5, verbose=False)
            ppe_results = ppe_model.predict(frame, conf=0.5, verbose=False)

            person_count = len(person_results[0].boxes)
            helmet_count = 0
            vest_count = 0
            for box in ppe_results[0].boxes:
                cls = int(box.cls[0])
                if cls == 0:
                    helmet_count += 1
                elif cls == 1:
                    vest_count += 1

            fall_count, fall_frame = detect_fall_on_frame(person_results, frame.copy())
            zone_violations, zone_frame = check_restricted_zone_frame(frame.copy(), person_results)

            person_counts.append(person_count)
            helmet_counts.append(helmet_count)
            vest_counts.append(vest_count)
            fall_counts.append(fall_count)
            zone_violation_counts.append(zone_violations)

            if fall_count > 0 and fall_frame is not None:
                last_annotated = fall_frame
            elif zone_violations > 0 and zone_frame is not None:
                last_annotated = zone_frame
            else:
                last_annotated = ppe_results[0].plot()

            seconds = frame_index / fps
            timestamp = f"{int(seconds // 60):02d}:{int(seconds % 60):02d}"
            event = None
            if fall_count > 0:
                event = "Fall Detected"
            elif zone_violations > 0:
                event = "Zone Violation"

            if event or frame_index % (fps * 5) < FRAME_SKIP:
                timeline.append(
                    {
                        "timestamp": timestamp,
                        "workers": person_count,
                        "helmets": helmet_count,
                        "vests": vest_count,
                        "falls": fall_count,
                        "zoneViolations": zone_violations,
                        "event": event,
                    }
                )

        annotated_frame = last_annotated if last_annotated is not None else frame
        annotated_frame = cv2.resize(annotated_frame, (width, height))
        writer.write(annotated_frame)

    cap.release()
    writer.release()

    if os.path.exists(RAW_VIDEO) and os.path.getsize(RAW_VIDEO) > 0:
        try:
            convert_to_browser_mp4(RAW_VIDEO, OUTPUT_VIDEO)
        except subprocess.CalledProcessError:
            import shutil
            shutil.copy2(RAW_VIDEO, OUTPUT_VIDEO)

    result_base = {
        "timeline": timeline[:20],
        "framesAnalyzed": analyzed_frames,
        "totalFrames": total_frames,
        "output_video": OUTPUT_VIDEO,
    } 

    if len(person_counts) == 0:
        return {
            "persons": 0,
            "helmets": 0,
            "vests": 0,
            "fallCount": 0,
            "zoneViolations": 0,
            **result_base,
        }

    return {
        "persons": Counter(person_counts).most_common(1)[0][0],
        "helmets": max(helmet_counts),
        "vests": max(vest_counts),
        "fallCount": sum(fall_counts),
        "zoneViolations": sum(zone_violation_counts),
        **result_base,
    }
