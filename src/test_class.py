from ultralytics import YOLO

model = YOLO("../models/vest.pt")

results = model.predict(
    source="../test_images/hh.jpeg",   # image clearly containing vest
    conf=0.25
)

for box in results[0].boxes:
    cls = int(box.cls[0])
    conf = float(box.conf[0])

    print("Class:", cls)
    print("Confidence:", conf)