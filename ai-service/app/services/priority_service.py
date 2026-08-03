import logging
from typing import Dict, Any, Optional

logger = logging.getLogger("civicvision.ai.priority")

class PriorityPredictionService:
    def predict_priority(self, category: str, severity: str, description: Optional[str] = None) -> Dict[str, Any]:
        severity_upper = severity.upper()
        if severity_upper in ["CRITICAL", "HIGH"]:
            priority = "P1_URGENT"
            score = 0.95
            reason = "High severity safety defect detected requiring immediate dispatch"
        elif severity_upper == "MEDIUM":
            priority = "P2_HIGH"
            score = 0.78
            reason = "Standard municipal defect requiring scheduled intervention"
        else:
            priority = "P3_NORMAL"
            score = 0.60
            reason = "Low risk civic issue scheduled in standard queue"

        return {
            "predictedPriority": priority,
            "score": score,
            "reason": reason
        }

priority_service = PriorityPredictionService()
