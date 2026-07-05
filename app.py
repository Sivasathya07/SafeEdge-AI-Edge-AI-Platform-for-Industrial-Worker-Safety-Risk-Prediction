import streamlit as st
from generate_report import generate_pdf
from ultralytics import YOLO
from PIL import Image
import tempfile
import cv2
import os

# =========================
# PAGE CONFIG
# =========================

st.set_page_config(
    page_title="SafeEdge AI",
    page_icon="🦺",
    layout="wide"
)

st.title("🦺 SafeEdge AI")
st.subheader("Smart Worker Safety & Risk Prediction Platform")
mode = st.sidebar.selectbox(
    "Select Mode",
    ["Image Analysis", "Video Analysis"]
)

# =========================
# LOAD MODELS
# =========================

@st.cache_resource
def load_models():
    person_model = YOLO("models/person_detection.pt")
    ppe_model = YOLO("models/vest.pt")
    return person_model, ppe_model

person_model, ppe_model = load_models()

# =========================
# UPLOAD IMAGE
# =========================

if mode == "Image Analysis":

    uploaded_file = st.file_uploader(
        "Upload Image",
        type=["jpg", "jpeg", "png"]
    )

else:

    uploaded_file = st.file_uploader(
        "Upload Video",
        type=["mp4", "avi", "mov"]
    )

if mode == "Image Analysis" and uploaded_file:

    image = Image.open(uploaded_file)

    st.image(
        image,
        caption="Uploaded Image",
        use_container_width=True
    )

    # Save temporary image
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
        image.save(tmp.name)
        image_path = tmp.name

    # =========================
    # PERSON DETECTION
    # =========================

    person_results = person_model.predict(
        source=image_path,
        conf=0.5,
        verbose=False
    )

    person_count = len(person_results[0].boxes)

    # Image with person boxes
    person_img = person_results[0].plot()

    # =========================
    # PPE DETECTION
    # =========================

    ppe_results = ppe_model.predict(
        source=image_path,
        conf=0.5,
        verbose=False
    )

    ppe_img = ppe_results[0].plot()

    helmet_count = 0
    vest_count = 0

    for box in ppe_results[0].boxes:

        cls = int(box.cls[0])

        if cls == 0:
            helmet_count += 1

        elif cls == 1:
            vest_count += 1

    # =========================
    # FALL & ZONE DETECTION
    # =========================
    from src.fall_detection import detect_fall
    from src.zone_detection import check_restricted_zone

    fall_count, _ = detect_fall(person_results)
    zone_violations, _ = check_restricted_zone(image_path, person_results)

    # =========================
    # RISK ENGINE
    # =========================
    from src.risk_engine import calculate_risk

    risk_dict = calculate_risk(person_count, helmet_count, vest_count, fall_count, zone_violations)
    risk_score = risk_dict["risk_score"]
    risk_level = risk_dict["risk_level"]
    missing_helmets = risk_dict["missing_helmets"]
    missing_vests = risk_dict["missing_vests"]

    # =========================
    # DETECTION RESULTS
    # =========================

    st.markdown("---")
    st.header("Detection Results")

    col1, col2, col3 = st.columns(3)

    with col1:
        st.metric("Persons", person_count)

    with col2:
        st.metric("Helmets", helmet_count)

    with col3:
        st.metric("Safety Vests", vest_count)

    # =========================
    # SHOW DETECTION IMAGES
    # =========================

    st.markdown("---")
    st.header("Detection Visualization")

    c1, c2 = st.columns(2)

    with c1:
        st.subheader("Person Detection")
        st.image(
            cv2.cvtColor(person_img, cv2.COLOR_BGR2RGB),
            use_container_width=True
        )

    with c2:
        st.subheader("PPE Detection")
        st.image(
            cv2.cvtColor(ppe_img, cv2.COLOR_BGR2RGB),
            use_container_width=True
        )

    # =========================
    # VIOLATIONS
    # =========================

    st.markdown("---")
    st.header("Violations")

    st.write(f"Missing Helmets : {missing_helmets}")
    st.write(f"Missing Vests : {missing_vests}")
    st.write(f"Falls Detected : {fall_count}")

    # =========================
    # RISK ASSESSMENT
    # =========================

    st.markdown("---")
    st.header("Risk Assessment")

    if risk_level == "HIGH":
        st.error(f"Risk Level : {risk_level}")

    elif risk_level == "MEDIUM":
        st.warning(f"Risk Level : {risk_level}")

    else:
        st.success(f"Risk Level : {risk_level}")

    st.metric("Risk Score", risk_score)

    os.remove(image_path)

    st.markdown("---")
    st.header("Download Safety Report")

    pdf_file = generate_pdf(
        person_count,
        helmet_count,
        vest_count,
        fall_count,
        risk_score,
        risk_level
    )

    with open(pdf_file, "rb") as pdf:

        st.download_button(
            label="📄 Download PDF Report",
            data=pdf,
            file_name="SafeEdge_Report.pdf",
            mime="application/pdf"
        )

    # =========================
# CLEANUP
# =========================

try:
    os.remove(image_path)
except:
    pass

# =========================
# VIDEO ANALYSIS
# =========================

if mode == "Video Analysis" and uploaded_file:

    st.markdown("---")
    st.header("🎥 Video Analysis")

    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
        tmp.write(uploaded_file.read())
        video_path = tmp.name

    st.video(video_path)

    from src.video_analysis import analyze_video

    with st.spinner("Analyzing video..."):

        result = analyze_video(video_path)
        st.write(result)

    persons = result["persons"]
    helmets = result["helmets"]
    vests = result["vests"]
    output_video = result["output_video"]

    missing_helmets = result["missing_helmets"]
    missing_vests = result["missing_vests"]
    risk_score = result["risk_score"]
    risk_level = result["risk_level"]

    col1, col2, col3 = st.columns(3)

    with col1:
        st.metric("Persons", persons)

    with col2:
        st.metric("Helmets", helmets)

    with col3:
        st.metric("Vests", vests)

    st.markdown("---")

    if risk_level == "HIGH":
        st.error(f"Risk Level: {risk_level}")

    elif risk_level == "MEDIUM":
        st.warning(f"Risk Level: {risk_level}")

    else:
        st.success(f"Risk Level: {risk_level}")

    st.metric("Risk Score", risk_score)

    st.markdown("---")
    st.subheader("🎥 Processed Video with Bounding Boxes")

    with open(output_video, "rb") as f:
        video_bytes = f.read()

    st.video(video_bytes)

    try:
      os.remove(video_path)
    except:
      pass