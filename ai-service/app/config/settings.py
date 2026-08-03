from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "CivicVision AI Microservice"
    VERSION: str = "1.0.0-MVP"
    API_V1_PREFIX: str = "/api/v1/ai"
    YOLO_MODEL_NAME: str = "YOLOv8n-CivicVision"
    YOLO_MODEL_PATH: str = "models/yolov8n_civic.pt"
    CONFIDENCE_THRESHOLD: float = 0.70
    FEATURE_VECTOR_DIM: int = 512
    USE_GPU: bool = False
    WORKERS_COUNT: int = 4

    model_config = SettingsConfigDict(case_sensitive=True)

settings = Settings()
