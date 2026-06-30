import os
import queue
import sys
import threading
import time

import numpy as np
import pyttsx3
import sounddevice as sd
from faster_whisper import WhisperModel
from scipy.io import wavfile


class VoiceHandler:
    def __init__(self):
        self.engine = pyttsx3.init()
        self.model = WhisperModel("base", device="cuda", compute_type="float16")

        # Voice engine settings
        self.engine.setProperty('rate', 200)
        voices = self.engine.getProperty('voices')
        self.engine.setProperty('volume', 1.0)
        self.engine.setProperty('voice', voices[1].id if len(voices) > 1 else voices[0].id)

        # Audio settings
        self.sample_rate = 16000
        self.record_seconds = 5
        self.quit_words = ["exit", "quit", "stop"]

        # TTS thread setup
        self.queue = queue.Queue()
        self.lock = threading.Lock()
        self.tts_thread = threading.Thread(target=self._run_tts_loop, daemon=True)
        self.tts_thread.start()

    def _run_tts_loop(self):
        while True:
            text = self.queue.get()
            try:
                with self.lock:
                    # Re-initialize engine every time
                    engine = pyttsx3.init()
                    engine.setProperty('rate', 200)
                    voices = engine.getProperty('voices')
                    engine.setProperty('volume', 1.0)
                    engine.setProperty('voice', voices[1].id if len(voices) > 1 else voices[0].id)

                    print(f"🔊 Speaking: {text}")
                    engine.say(text)
                    engine.runAndWait()
                    engine.stop()
                    print("✅ Done")
            except Exception as e:
                print(f"❌ TTS Error: {e}")
            self.queue.task_done()



    def speak(self, text):
        """Queue text to be spoken safely"""
        if text:
            self.queue.put(text)
        else:
            print("No text to speak.")

    def model_speak_init(self):
        self.speak("Hey! I am AURA, your personal assistant. How can I help you today?")

    def listen(self):
        """function to listen to the user's voice """
        self.speak("AURA is listening...")
        print("Listening...")
        audio_data = sd.rec(int(self.sample_rate * self.record_seconds), samplerate=self.sample_rate, channels=1, dtype='float32')
        sd.wait()
        audio = np.squeeze(audio_data)
        return audio

    def transcribe(self, audio):
        """function to transcribe the audio using Whisper model"""
        try:
            segments, _ = self.model.transcribe(audio, language="en", beam_size=1, vad_filter=True)
            text = " ".join([segment.text for segment in segments]).lower().strip()

            if not text:
                print("No speech detected.")
                return None

            print(f"Transcribed text: {text}")
            if any(word in text for word in self.quit_words):
                print("Exiting AURA...")
                self.speak("Exiting AURA...")
                self.speak("Goodbye!")
                time.sleep(1)  # Allow time for the queue to speak
                sys.exit()

            return text
        except Exception as e:
            print(f"Error in transcription: {e}")
            return None
