from ultralytics import YOLO
from zone_detection import check_restricted_zone
from fall_detection import detect_fall

# =========================
# LOAD MODELS
# =========================

person_model = YOLO("../models/person_detection.pt")
ppe_model = YOLO("../models/vest.pt")

# =========================
# IMAGE PATH
# =========================

image_path = "../test_images/vv.jpeg"

# =========================
# PERSON DETECTION
# =========================

person_results = person_model.predict(
    source=image_path,
    save=True,
    project="../outputs",
    name="person",
    exist_ok=True,
    conf=0.5
)

person_count = len(person_results[0].boxes)

# =========================
# FALL DETECTION
# =========================

fall_count, _ = detect_fall(person_results)

# =========================
# PPE DETECTION
# =========================

ppe_results = ppe_model.predict(
    source=image_path,
    save=True,
    project="../outputs",
    name="ppe",
    exist_ok=True,
    conf=0.5
)

helmet_count = 0
vest_count = 0

for box in ppe_results[0].boxes:

    cls = int(box.cls[0])

    # Class 0 = Helmet
    if cls == 0:
        helmet_count += 1

    # Class 1 = Safety Vest
    elif cls == 1:
        vest_count += 1

# =========================
# RESTRICTED ZONE CHECK
# =========================

zone_violations, _ = check_restricted_zone(
    image_path,
    person_results
)

# =========================
# SAFETY CALCULATIONS
# =========================

missing_helmets = max(0, person_count - helmet_count)
missing_vests = max(0, person_count - vest_count)

risk_score = (
    (missing_helmets * 50)
    +
    (missing_vests * 30)
    +
    (zone_violations * 40)
    +
    (fall_count * 100)
)

if risk_score >= 150:
    risk_level = "HIGH"

elif risk_score >= 70:
    risk_level = "MEDIUM"

else:
    risk_level = "LOW"

# =========================
# REPORT
# =========================

print("\n===================================")
print("         SAFEEDGE AI REPORT")
print("===================================")

print(f"Persons Detected      : {person_count}")
print(f"Helmets Detected      : {helmet_count}")
print(f"Safety Vests Detected : {vest_count}")

print("\nViolations")
print("---------------------------")
print(f"Missing Helmets : {missing_helmets}")
print(f"Missing Vests   : {missing_vests}")

print("\nRestricted Zone")
print("---------------------------")
print(f"Violations : {zone_violations}")

if zone_violations > 0:
    print("ALERT: Worker entered restricted zone 🚨")
else:
    print("No restricted zone violation ✅")

print("\nFall Detection")
print("---------------------------")
print(f"Falls Detected : {fall_count}")

if fall_count > 0:
    print("ALERT: Worker Fall Detected 🚨")
else:
    print("No Fall Detected ✅")

print("\nRisk Assessment")
print("---------------------------")
print(f"Risk Score : {risk_score}")
print(f"Risk Level : {risk_level}")

print("\nOutputs Saved To:")
print("../outputs/person/")
print("../outputs/ppe/")
print("../outputs/restricted_zone_result.jpg")

print("\nDetection Completed Successfully!")