import base64
import cv2
import numpy as np
from fastapi import FastAPI, HTTPException
from fast_alpr import ALPR
from pydantic import BaseModel

app = FastAPI()
alpr = ALPR()  # YOLO plate detector + OCR model, downloaded on first run


class Photo(BaseModel):
    image: str  # base64 or data URL


@app.post("/recognize")
def recognize(photo: Photo):
    raw = base64.b64decode(photo.image.split(",")[-1])
    img = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(400, "Bad image")
    found = [r for r in alpr.predict(img) if r.ocr]
    if not found:
        return {"plate": ""}
    best = max(found, key=lambda r: r.detection.confidence)
    return {"plate": best.ocr.text}
