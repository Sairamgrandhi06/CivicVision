import time
import uuid
import logging
from typing import Optional
from fastapi import APIRouter, HTTPException, Query, BackgroundTasks
from app.schemas.ai_schemas import (
    AnalyzeRequest,
    AnalyzeResponse,
    PriorityRequest,
    PriorityResponse,
    DepartmentRequest,
    DepartmentResponse,
    DuplicateRequest,
    DuplicateResponse,
    RiskRequest,
    RiskResponse,
    HealthResponse
)
from app.services.pii_blur_service import pii_blur_service
from app.services.yolo_service import yolo_service
from app.services.priority_service import priority_service
from app.services.department_service import department_service
from app.services.duplicate_service import duplicate_service
from app.services.risk_service import risk_service

logger = logging.getLogger("civicvision.ai.router")
router = APIRouter()

@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_complaint(request: AnalyzeRequest):
    start_time = time.time()
    try:
        image = pii_blur_service.download_image(request.imageUrl)
        blurred_image, pii_blurred = pii_blur_service.detect_and_blur_pii(image)
        prediction = yolo_service.predict_category_and_severity(blurred_image)
        duration_ms = int((time.time() - start_time) * 1000)

        return AnalyzeResponse(
            requestId=str(uuid.uuid4()),
            detectedCategory=prediction["detectedCategory"],
            predictedSeverity=prediction["predictedSeverity"],
            confidenceScore=prediction["confidenceScore"],
            piiBlurApplied=pii_blurred,
            executionTimeMs=duration_ms,
            modelVersion="v1.0.0-YOLOv8n"
        )
    except Exception as e:
        logger.error(f"Image analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

@router.post("/priority", response_model=PriorityResponse)
async def predict_priority(request: PriorityRequest):
    result = priority_service.predict_priority(request.category, request.severity, request.description)
    return PriorityResponse(**result)

@router.post("/department", response_model=DepartmentResponse)
async def predict_department(request: DepartmentRequest):
    result = department_service.predict_department(request.category, request.description)
    return DepartmentResponse(**result)

@router.post("/duplicate", response_model=DuplicateResponse)
async def detect_duplicates(request: DuplicateRequest):
    candidates = [c.dict() for c in request.candidateComplaints] if request.candidateComplaints else []
    result = duplicate_service.find_duplicates(request.latitude, request.longitude, request.addressText, candidates)
    return DuplicateResponse(**result)

@router.post("/risk", response_model=RiskResponse)
async def assess_risk(request: RiskRequest):
    result = risk_service.assess_risk(request.citizenId, request.category, request.severity)
    return RiskResponse(**result)

@router.get("/health", response_model=HealthResponse)
async def get_health():
    return HealthResponse(
        status="HEALTHY",
        gpuAvailable=yolo_service.use_gpu,
        modelLoaded=True,
        modelVersion="v1.0.0-YOLOv8n"
    )

@router.get("/model-info")
async def get_model_info():
    return {
        "modelName": "YOLOv8n-Infrastructure",
        "framework": "PyTorch / ONNX Runtime",
        "version": "1.0.0",
        "supportedCategories": ["POTHOLE", "GARBAGE_ACCUMULATION", "STREET_LIGHT_DEFECT", "WATER_LEAKAGE"],
        "confidenceThreshold": yolo_service.confidence_threshold
    }
