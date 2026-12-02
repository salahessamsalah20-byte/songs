import os
import tempfile
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI

load_dotenv()
app = FastAPI(title="LYRIX AI API", version="1.0.0")

origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin, "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

MAX_BYTES = 25 * 1024 * 1024
ALLOWED = {".mp3", ".wav", ".m4a", ".mp4", ".mpeg", ".mpga", ".webm", ".ogg", ".flac"}

@app.get("/api/health")
def health():
    return {"ok": True, "service": "lyrix-ai"}

@app.post("/api/transcribe")
async def transcribe(
    file: UploadFile = File(...),
    language: Optional[str] = Form(default=None),
):
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="أضف OPENAI_API_KEY في ملف backend/.env أولاً.")

    suffix = Path(file.filename or "audio.mp3").suffix.lower()
    if suffix not in ALLOWED:
        raise HTTPException(status_code=415, detail="صيغة الملف غير مدعومة. استخدم MP3 أو WAV أو M4A أو صيغة صوت شائعة.")
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="الملف فارغ.")
    if len(content) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="حجم الملف أكبر من 25 ميجابايت حالياً.")

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(content)
            tmp_path = tmp.name

        client = OpenAI(api_key=api_key)
        model = os.getenv("OPENAI_TRANSCRIPTION_MODEL", "gpt-4o-mini-transcribe")
        with open(tmp_path, "rb") as audio:
            params = {"model": model, "file": audio}
            if language and language != "auto":
                params["language"] = language
            result = client.audio.transcriptions.create(**params)

        transcript = getattr(result, "text", "") or ""
        if not transcript.strip():
            raise HTTPException(status_code=422, detail="لم نتمكن من استخراج كلمات واضحة من هذا الملف.")
        return {
            "text": transcript.strip(),
            "language": language or "auto",
            "model": model,
            "filename": file.filename,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail="حدث خطأ أثناء تحليل الصوت. تحقق من مفتاح API وحاول مرة أخرى.") from exc
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)
