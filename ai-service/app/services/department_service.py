import logging
from typing import Dict, Any, Optional

logger = logging.getLogger("civicvision.ai.department")

class DepartmentPredictionService:
    def predict_department(self, category: str, description: Optional[str] = None) -> Dict[str, Any]:
        category_upper = category.upper()
        mapping = {
            "POTHOLE": ("ROAD_DEPT", "Public Works & Road Maintenance", 0.98),
            "GARBAGE_ACCUMULATION": ("SANITATION_DEPT", "Sanitation & Solid Waste Management", 0.96),
            "STREET_LIGHT_DEFECT": ("ELECTRICAL_DEPT", "Electrical & Street Lighting Department", 0.95),
            "WATER_LEAKAGE": ("WATER_DEPT", "Water Supply & Sewage Board", 0.97)
        }

        code, name, confidence = mapping.get(category_upper, ("GENERAL_DEPT", "General Grievance Cell", 0.80))
        return {
            "recommendedDepartmentCode": code,
            "departmentName": name,
            "confidence": confidence
        }

department_service = DepartmentPredictionService()
