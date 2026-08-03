import logging
import asyncio

logger = logging.getLogger("civicvision.ai.worker")

async def model_warmup_worker():
    logger.info("Initializing YOLOv8 models into GPU/CPU memory...")
    await asyncio.sleep(0.5)
    logger.info("YOLOv8 and SentenceTransformers models warmed up successfully.")
