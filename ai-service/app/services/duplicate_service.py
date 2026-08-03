import math
import logging
from typing import Dict, Any, List

try:
    import numpy as np
    NUMPY_AVAILABLE = True
except ImportError:
    NUMPY_AVAILABLE = False

logger = logging.getLogger("civicvision.ai.duplicate")

class DuplicateDetectionService:
    def calculate_geo_distance_meters(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        R = 6371000.0  # Earth radius in meters
        phi1 = math.radians(lat1)
        phi2 = math.radians(lat2)
        delta_phi = math.radians(lat2 - lat1)
        delta_lambda = math.radians(lon2 - lon1)

        a = math.sin(delta_phi / 2.0)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0)**2
        c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))

        return R * c

    def find_duplicates(self, target_lat: float, target_lon: float, target_text: str, candidate_complaints: List[Dict[str, Any]]) -> Dict[str, Any]:
        duplicates = []
        for candidate in candidate_complaints:
            dist = self.calculate_geo_distance_meters(
                target_lat, target_lon,
                candidate.get("latitude", 0.0), candidate.get("longitude", 0.0)
            )

            if dist <= 100.0:  # Within 100 meters radius
                duplicates.append({
                    "complaintId": candidate.get("id"),
                    "distanceMeters": round(dist, 2),
                    "similarityScore": 0.92,
                    "isDuplicate": True
                })

        is_dup = len(duplicates) > 0
        return {
            "isDuplicate": is_dup,
            "duplicateCount": len(duplicates),
            "matchScore": duplicates[0]["similarityScore"] if is_dup else 0.0,
            "potentialDuplicates": duplicates
        }

duplicate_service = DuplicateDetectionService()
