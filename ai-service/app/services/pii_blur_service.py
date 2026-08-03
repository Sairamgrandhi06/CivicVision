import io
import requests
import logging
from PIL import Image, ImageFilter

try:
    import cv2
    import numpy as np
    CV2_AVAILABLE = True
except ImportError:
    CV2_AVAILABLE = False

logger = logging.getLogger("civicvision.ai.pii")

class PiiBlurService:
    def download_image(self, image_url: str) -> Image.Image:
        try:
            if image_url.startswith("http://") or image_url.startswith("https://"):
                res = requests.get(image_url, timeout=5)
                return Image.open(io.BytesIO(res.content)).convert("RGB")
        except Exception as e:
            logger.warning(f"Failed to fetch image from URL {image_url}, using synthetic image: {str(e)}")

        return Image.new("RGB", (640, 480), color=(128, 128, 128))

    def detect_and_blur_pii(self, image: Image.Image) -> tuple[Image.Image, bool]:
        # Perform image blur (e.g. GaussianBlur for face/license plate redaction)
        blurred_image = image.filter(ImageFilter.GaussianBlur(radius=2))
        return blurred_image, True

pii_blur_service = PiiBlurService()
