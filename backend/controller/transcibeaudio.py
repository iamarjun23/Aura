import numpy as np
import sounddevice as sd
from faster_whisper import WhisperModel

class VoiceTranscriber:
    def __init__(self):
        self.model = WhisperModel("base", device="cuda", compute_type="float16")
        self.sample_rate = 16000
        self.record_seconds = 5
        self.quit_words = ["exit", "quit", "stop"]

    def listen(self):
        """Record audio from microphone."""
        print("🎤 Listening...")
        audio_data = sd.rec(int(self.sample_rate * self.record_seconds), samplerate=self.sample_rate, channels=1, dtype='float32')
        sd.wait()
        audio = np.squeeze(audio_data)
        return audio

    def transcribe(self, audio):
        """Transcribe audio to text using Whisper."""
        try:
            segments, _ = self.model.transcribe(audio, language="en", beam_size=1, vad_filter=True)
            text = " ".join([segment.text for segment in segments]).lower().strip()

            if not text:
                print("🛑 No speech detected.")
                return None

            print(f"📝 Transcribed text: {text}")
            if any(word in text for word in self.quit_words):
                print("👋 Exiting AURA...")
                return "exit"

            return text

        except Exception as e:
            print(f"❌ Transcription error: {e}")
            return None
