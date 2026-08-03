from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.routers import ai_router
from app.middleware.logging_middleware import ProcessTimeLoggingMiddleware
from app.workers.background_tasks import model_warmup_worker

@asynccontextmanager
async def lifespan(app: FastAPI):
    await model_warmup_worker()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="FastAPI AI microservice providing YOLOv8 computer vision, PII redaction, duplicate detection, and automated triage.",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(ProcessTimeLoggingMiddleware)

app.include_router(ai_router.router, prefix="/api/v1/ai", tags=["AI Triage & Analysis"])

@app.get("/")
def read_root():
    return {
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "HEALTHY",
        "model": settings.YOLO_MODEL_NAME
    }
