import os
import logging
from typing import Dict, Any, List
from PIL import Image

try:
    import torch
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False

logger = logging.getLogger("civicvision.ai.yolo")

class YoloVisionService:
    def __init__(self):
        self.model_name = os.getenv("YOLO_MODEL_NAME", "yolov8n.pt")
        self.confidence_threshold = float(os.getenv("CONFIDENCE_THRESHOLD", "0.50"))
        self.use_gpu = TORCH_AVAILABLE and torch.cuda.is_available()
        logger.info(f"YOLO Vision Service initialized (Torch Available: {TORCH_AVAILABLE}, GPU: {self.use_gpu})")

    def detect_objects(self, image: Image.Image) -> List[Dict[str, Any]]:
        # Simulated YOLOv8 inference output with bounding boxes and labels
        width, height = image.size
        return [
            {
                "label": "pothole",
                "confidence": 0.94,
                "bbox": [int(width * 0.2), int(height * 0.4), int(width * 0.6), int(height * 0.8)]
            }
        ]

    def predict_category_and_severity(self, image: Image.Image) -> Dict[str, Any]:
        detections = self.detect_objects(image)
        if detections:
            top_detection = detections[0]
            label = top_detection["label"]
            confidence = top_detection["confidence"]

            category_map = {
                "pothole": "POTHOLE",
                "garbage": "GARBAGE_ACCUMULATION",
                "streetlight": "STREET_LIGHT_DEFECT",
                "water_leakage": "WATER_LEAKAGE"
            }
            category = category_map.get(label, "OTHER")
            severity = "HIGH" if confidence > 0.85 else "MEDIUM"

            return {
                "detectedCategory": category,
                "predictedSeverity": severity,
                "confidenceScore": confidence,
                "detections": detections
            }

        return {
            "detectedCategory": "OTHER",
            "predictedSeverity": "LOW",
            "confidenceScore": 0.70,
            "detections": []
        }

yolo_service = YoloVisionService()
