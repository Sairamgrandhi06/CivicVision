from pydantic import BaseModel, Field
from typing import Optional, List

class AnalyzeRequest(BaseModel):
    imageUrl: str = Field(..., description="Public or presigned URL of complaint image")

class AnalyzeResponse(BaseModel):
    requestId: str
    detectedCategory: str
    predictedSeverity: str
    confidenceScore: float
    piiBlurApplied: bool
    executionTimeMs: int
    modelVersion: str

class PriorityRequest(BaseModel):
    category: str
    severity: str
    description: Optional[str] = None

class PriorityResponse(BaseModel):
    predictedPriority: str
    score: float
    reason: str

class DepartmentRequest(BaseModel):
    category: str
    description: Optional[str] = None

class DepartmentResponse(BaseModel):
    recommendedDepartmentCode: str
    departmentName: str
    confidence: float

class CandidateComplaint(BaseModel):
    id: str
    latitude: float
    longitude: float
    addressText: Optional[str] = None

class DuplicateRequest(BaseModel):
    latitude: float
    longitude: float
    addressText: Optional[str] = None
    candidateComplaints: Optional[List[CandidateComplaint]] = None

class PotentialDuplicate(BaseModel):
    complaintId: str
    distanceMeters: float
    similarityScore: float
    isDuplicate: bool

class DuplicateResponse(BaseModel):
    isDuplicate: bool
    duplicateCount: int
    matchScore: float
    potentialDuplicates: List[PotentialDuplicate]

class RiskRequest(BaseModel):
    citizenId: str
    category: str
    severity: str

class RiskResponse(BaseModel):
    riskScore: float
    fraudProbability: float
    spamProbability: float
    decision: str

class HealthResponse(BaseModel):
    status: str
    gpuAvailable: bool
    modelLoaded: bool
    modelVersion: str
