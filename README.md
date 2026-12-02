# LYRIX AI

A polished Liquid Glass-style music transcription web app. Upload an audio file, preview it, and transcribe speech/singing with OpenAI Audio Transcriptions.

## Requirements
- Node.js 20+
- Python 3.10+
- An OpenAI API key for real transcription

## Run locally

### 1) Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Put your key in backend/.env
uvicorn main:app --reload --port 8000
```

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL (usually http://localhost:5173).

The frontend expects the API at `http://localhost:8000`. Set `VITE_API_URL` if needed.

## Production notes
- Keep `OPENAI_API_KEY` on the server. Never put it in frontend code.
- Configure CORS to your deployed frontend origin.
- Add authentication, rate limiting, upload quotas, malware scanning, and private object storage before public launch.
- The transcription endpoint accepts common audio formats supported by OpenAI and limits uploads to 25 MB. Longer recordings should be chunked server-side.
- Automatic language detection is used by default. The app asks the transcription model for text; it does not guarantee perfect lyric recognition or word-level timestamps.
- Only upload audio you own or have permission to process. Copyrighted lyrics may be subject to restrictions; the app is intended for user-provided audio and personal transcription.

## Stack
React + Vite, FastAPI, OpenAI Audio Transcriptions API. The interface is responsive and includes Arabic/English UI, RTL, theme toggle, audio preview, progress state, copy, and TXT download.
