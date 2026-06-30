import base64
import datetime
import io
import math
import os
import subprocess
import sys
import tempfile
import threading
import time
from typing import Optional
from uuid import uuid4

import numpy as np
import openai
import pyttsx3
import soundfile as sf
from controller.chat_intent import chatintent
from controller.deepseakchat import get_deepseek_response
from controller.geminichat import get_gemini_response
from controller.intent_handler_v2 import IntentHandler_V2
from controller.intent_voice_handler import IntentVoiceHandler
from controller.transcibeaudio import VoiceTranscriber
from controller.voice_control import VoiceHandler
from controller.workflow_manager import WorkflowManager
from dotenv import load_dotenv
from fastapi import Body, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from models.automation_email import AutomationEmail
from models.automation_system import SystemBot
from pydantic import BaseModel
from pydub import AudioSegment
from scipy.io import wavfile
from openai import OpenAI
# Load environment variables
load_dotenv()
last_intent_data = {}
last_text = ""
# Initialize components
app = FastAPI()

intent_handler_1 = chatintent()
transcriber = VoiceTranscriber()
intent_handler = IntentHandler_V2()
# Global shared instances (like in main.py)
voice_handler = VoiceHandler()
intent_classifier = IntentHandler_V2()
intent_voice_handler = IntentVoiceHandler()
workflow_manager = WorkflowManager(voice_handler, intent_voice_handler)
email_bot = AutomationEmail()
system_bot = SystemBot()
openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY", "your-openai-key"))
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
email_state = {"active": False, "step": 0, "data": {}}
tts_initialized = False  # 🔁 Flag to skip TTS on first run
conversation_memory = {}
class WebServiceRequest(BaseModel):
    message: str
    source: str = "text"
    thread_id: str | None = None
class MessageInput(BaseModel):
    message: str

class WebServiceResponse(BaseModel):
    status: str
    message: str
    follow_up: str | None
    thread_id: str
    history: list[dict]

class MessageInput(BaseModel):
    message: str
    thread_id: Optional[str] = None
class PromptInput(BaseModel):
    prompt: str
    model: str = "gemini"
class AudioRequest(BaseModel):
    audio_base64: str
class PromptRequest(BaseModel):
    prompt: str
class TTSRequest(BaseModel):
    message: str
class FilePathRequest(BaseModel):
    file_path: str
class PromptInput(BaseModel):
    prompt: str
    model: str = "gemini"  # Default to "gemini" if not specified
class PromptRequest(BaseModel):
    prompt: str
    model: str = "gemini"

@app.post("/chat")
async def chat_route(data: PromptInput):
    prompt = data.prompt.strip()
    model = data.model.strip().lower()

    if not prompt:
        raise HTTPException(status_code=400, detail="Prompt is required.")

    try:
        if model == "gemini":
            answer = get_gemini_response(prompt)
        elif model == "deepseek":
            answer = get_deepseek_response(prompt)
        else:
            raise HTTPException(status_code=400, detail=f"❌ Unsupported model: {model}")

        return JSONResponse(content={"answer": answer})
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": f"❌ Internal error: {str(e)}"})

@app.post("/voice/transcribe")
async def transcribe_voice(data: AudioRequest):
    try:
        if not data.audio_base64:
            return {"error": "Missing audio data."}

        audio_bytes = base64.b64decode(data.audio_base64)
        audio_buffer = io.BytesIO(audio_bytes)

        # Try decoding audio using pydub (e.g. for webm, ogg, etc.)
        try:
            audio_segment = AudioSegment.from_file(audio_buffer, format="webm")
            audio_segment = audio_segment.set_channels(1).set_frame_rate(16000)
        except Exception as ex:
            return {"error": f"❌ Failed to decode audio: {ex}"}

        # Convert to raw numpy array
        audio_np = np.array(audio_segment.get_array_of_samples()).astype(np.float32) / (2**15)
        sample_rate = 16000

        # Ensure mono
        if audio_np.ndim > 1:
            audio_np = audio_np[:, 0]

        # Normalize
        max_val = np.max(np.abs(audio_np))
        if max_val > 0:
            audio_np = audio_np / max_val

        # Split into 3-second chunks
        chunk_duration = 3  # seconds
        chunk_size = chunk_duration * sample_rate
        total_chunks = math.ceil(len(audio_np) / chunk_size)

        all_text = []
        for i in range(total_chunks):
            start = int(i * chunk_size)
            end = int(min((i + 1) * chunk_size, len(audio_np)))
            chunk = audio_np[start:end]

            if len(chunk) < 1000:
                continue

            print(f"🔹 Transcribing chunk {i + 1}/{total_chunks}")

            # Save chunk to a temp .wav file
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp_chunk:
                sf.write(tmp_chunk.name, chunk, sample_rate)
                tmp_chunk_path = tmp_chunk.name

            with open(tmp_chunk_path, "rb") as audio_file:
                transcript = openai.audio.transcriptions.create(
                    file=audio_file,
                    model="whisper-1"
                )
                chunk_text = transcript.text.strip()
                if chunk_text:
                    all_text.append(chunk_text)

        final_text = " ".join(all_text).strip()
        return {"transcription": final_text or "No speech detected"}

    except Exception as e:
        return {"error": str(e)}



@app.post("/voice/speak")
def speak_text(data: TTSRequest):
    try:
        voice_handler.speak(data.message)
        return {"status": "speaking", "message": data.message}
    except Exception as e:
        return {"error": str(e)}

@app.post("/intent")
def handle_intent(data: TTSRequest):
    response = intent_voice_handler.get_response(data.message)
    return {"response": response}

@app.post("/Keyboard")
def main():
    try:
        script_path = r"C:\Users\Arjun\Desktop\Aura-1\Aura\HandKeyboard\main.py"
        subprocess.Popen(["python", script_path], creationflags=subprocess.CREATE_NO_WINDOW)
        return {"status": "Virtual Keyboard Started"}
    except Exception as e:
        return {"error": str(e)}

email_state = {
    "active": False,
    "step": 0,
    "data": {}
}

class WebServiceRequest(BaseModel):
    message: str
    thread_id: Optional[str] = None


@app.post("/webservices")
async def handle_command(data: WebServiceRequest):
    global email_state, tts_initialized

    text = data.message.strip()
    if not text:
        return {"success": False, "message": "Empty input"}

    response_text = ""

    # 📨 Email Multi-turn
    if email_state["active"]:
        step = email_state["step"]
        if step == 0:
            email_state["data"]["to"] = text
            email_state["step"] += 1
            response_text = "What should be the subject?"
        elif step == 1:
            email_state["data"]["subject"] = text
            email_state["step"] += 1
            response_text = "What is the message body?"
        elif step == 2:
            email_state["data"]["body"] = text
            try:
                email_bot.send_email(email_state["data"])
                response_text = "Email sent successfully! ✅"
            except Exception as e:
                response_text = f"Failed to send email: {str(e)}"
            email_state = {"active": False, "step": 0, "data": {}}

    else:
        # 🔍 1. Classify intent
        intent_data = intent_classifier.classify_intent(text)
        intent = intent_data.get("intent", "")

        # 💻 2. System-level intent handling
        if "shutdown" in intent:
            system_bot.shutdown()
            response_text = "System shutdown initiated."
        elif "restart" in intent:
            system_bot.restart()
            response_text = "System restart initiated."
        elif "sleep" in intent:
            system_bot.sleep()
            response_text = "System sleep initiated."
        elif "volume up" in intent:
            system_bot.volume_up()
            response_text = "Volume increased."
        elif "volume down" in intent:
            system_bot.volume_down()
            response_text = "Volume decreased."
        elif "mute" in intent:
            system_bot.mute()
            response_text = "Volume muted."
        elif "screenshot" in intent:
            system_bot.take_screenshot()
            response_text = "Screenshot taken."
        elif "open app" in intent:
            app_name = intent_data.get("app_name") or "notepad"
            system_bot.open_app(app_name)
            response_text = f"Launched {app_name}."
        elif "send email" in intent:
            email_state["active"] = True
            email_state["step"] = 0
            email_state["data"] = {}
            response_text = "Sure. Who is the recipient?"
        else:
            # 🧠 3. Default: workflow execution
            result = workflow_manager.execute_workflow(intent_data, text)

            # If workflow returns direct output, use that
            if isinstance(result, str) and result.strip():
                response_text = result.strip()
            else:
                response_text = intent_voice_handler.get_response(intent_data)

    # 🗣️ 4. Speak output (skip only on first time)
    if not tts_initialized:
        tts_initialized = True  # ✅ Skip first time
    else:
        try:
            subprocess.Popen([
                "python", "-c",
                f"""
import pyttsx3
engine = pyttsx3.init()
engine.setProperty('rate', 200)
engine.setProperty('volume', 1.0)
engine.say({repr(response_text)})
engine.runAndWait()
"""
            ])
        except Exception as e:
            print(f"❌ Subprocess TTS Error: {e}")

    return {
        "success": True,
        "response": response_text,
        "email_active": email_state["active"]
    }
class ChatRequest(BaseModel):
    message: str
    language: str = "English"

class ChatResponse(BaseModel):
    response: str

@app.post("/voicechat", response_model=ChatResponse)
async def voicechat(req: ChatRequest):
    try:
        completion = openai_client.chat.completions.create(
            model="gpt-4o-mini",  # Use gpt-4-0125-preview or gpt-4.0-mini if needed
            messages=[
                {
                    "role": "system",
                    "content": f"You are a helpful AI assistant. Always reply in {req.language}."
                },
                {
                    "role": "user",
                    "content": req.message
                },
            ]
        )

        return {"response": completion.choices[0].message.content.strip()}

    except Exception as e:
        print("OpenAI error:", e)
        return {"response": "Sorry, there was an error. Please try again later."}
class VoiceCommandRequest(BaseModel):
    message: str
    confirm: bool = False

# 🧠 Store last intent for voice session
last_voice_intent_data = None
last_voice_input = ""

@app.post("/voice_command")
async def handle_voice_command(data: VoiceCommandRequest):
    global last_voice_intent_data, last_voice_input
    text = data.message.strip()

    if not text:
        return {"success": False, "message": "Empty input."}

    if not data.confirm:
        # Step 1: Just classify, do not execute
        intent_data = intent_classifier.classify_intent(text)
        last_voice_intent_data = intent_data
        last_voice_input = text

        # Prepare a confirmation message
        intent = intent_data.get("intent", "")
        action_summary = f"Intent '{intent}' detected. Should I proceed?"

        return {
            "success": True,
            "response": action_summary,
            "requires_confirmation": True
        }

    else:
        # Step 2: Execute previously classified intent
        if not last_voice_intent_data:
            return {"success": False, "message": "No previous voice command to confirm."}

        response_text = ""

        try:
            intent = last_voice_intent_data.get("intent", "")

            if "shutdown" in intent:
                system_bot.shutdown()
                response_text = "System shutdown initiated."
            elif "restart" in intent:
                system_bot.restart()
                response_text = "System restart initiated."
            elif "sleep" in intent:
                system_bot.sleep()
                response_text = "System sleep initiated."
            elif "volume up" in intent:
                system_bot.volume_up()
                response_text = "Volume increased."
            elif "volume down" in intent:
                system_bot.volume_down()
                response_text = "Volume decreased."
            elif "mute" in intent:
                system_bot.mute()
                response_text = "Volume muted."
            elif "screenshot" in intent:
                system_bot.take_screenshot()
                response_text = "Screenshot taken."
            elif "open app" in intent:
                app_name = last_voice_intent_data.get("app_name") or "notepad"
                system_bot.open_app(app_name)
                response_text = f"Launched {app_name}."
            elif "send email" in intent:
                response_text = "Sending email requires manual input. Use chat instead."
            else:
                result = workflow_manager.execute_workflow(last_voice_intent_data, last_voice_input)
                response_text = result.strip() if isinstance(result, str) and result.strip() else \
                    intent_voice_handler.get_response(last_voice_intent_data)

            # 🗣️ TTS Output
            try:
                subprocess.Popen([
                    "python", "-c",
                    f"""
import pyttsx3
engine = pyttsx3.init()
engine.setProperty('rate', 200)
engine.setProperty('volume', 1.0)
engine.say({repr(response_text)})
engine.runAndWait()
"""
                ])
            except Exception as e:
                print(f"❌ Voice TTS Error: {e}")

            return {
                "success": True,
                "response": response_text,
                "executed": True
            }

        finally:
            # Always reset after execution
            last_voice_intent_data = None
            last_voice_input = ""
@app.post("/voice_command/cancel")
async def cancel_voice_command():
    global last_voice_intent_data, last_voice_input
    last_voice_intent_data = None
    last_voice_input = ""
    return {"success": True, "message": "Intent cancelled."}


@app.post("/multivoice")
async def transcribe_audio(data: dict):
    audio_base64 = data.get("audio_base64")
    audio_data = base64.b64decode(audio_base64)

    with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as tmp:
        tmp.write(audio_data)
        tmp_path = tmp.name

    audio_file = open(tmp_path, "rb")
    transcript = openai.audio.transcriptions.create(
        file=audio_file,
        model="whisper-1",
    )

    # ✅ Use attribute access, not dict access
    return {"transcription": transcript.text}
