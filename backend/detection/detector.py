import cv2
import numpy as np
from ultralytics import YOLO

class TrafficDetector:
    def __init__(self):
        self.model = YOLO('yolov8n.pt')
        self.vehicle_classes = ['car', 'truck', 'bus', 'motorcycle', 'bicycle', 'van']
    
    def detect(self, image_path):
        image = cv2.imread(image_path)
        if image is None:
            return {"error": "Could not read image"}
        
        results = self.model(image)
        vehicles = []
        
        for r in results:
            boxes = r.boxes
            if boxes is not None:
                for box in boxes:
                    cls = int(box.cls[0])
                    name = self.model.names[cls]
                    if name in self.vehicle_classes:
                        vehicles.append({
                            'type': name,
                            'confidence': float(box.conf[0]),
                            'bbox': box.xyxy[0].tolist()
                        })
        
        count = len(vehicles)
        if count == 0:
            density = "No Traffic 🟢"
            color = "green"
        elif count < 5:
            density = "Light Traffic 🟢"
            color = "green"
        elif count < 10:
            density = "Moderate Traffic 🟡"
            color = "yellow"
        elif count < 20:
            density = "Heavy Traffic 🟠"
            color = "orange"
        else:
            density = "Severe Traffic 🔴"
            color = "red"
        
        return {
            "vehicle_count": count,
            "traffic_density": density,
            "density_color": color,
            "vehicles": vehicles,
            "status": "success"
        }