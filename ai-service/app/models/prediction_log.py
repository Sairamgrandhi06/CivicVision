from datetime import datetime, timezone
import uuid
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from app.database.database import Base

class PredictionLog(Base):
    __tablename__ = "prediction_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    request_id = Column(String(100), nullable=False)
    input_type = Column(String(50), nullable=False)
    detected_category = Column(String(100), nullable=False)
    predicted_severity = Column(String(50), nullable=False)
    confidence_score = Column(Float, nullable=False)
    execution_time_ms = Column(Integer, nullable=False)
    pii_blurred = Column(Boolean, default=True)
    model_version = Column(String(50), default="v1.0.0-YOLOv8n")
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
