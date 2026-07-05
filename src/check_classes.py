from ultralytics import YOLO

model = YOLO("../models/vest.pt")

print(model.names)