import os
import google.generativeai as genai
import wikipedia
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

def get_gemini_response(prompt: str) -> str:
    try:
        lowered = prompt.lower()

        # 1. Handle time
        if "time" in lowered:
            now = datetime.now().strftime("%I:%M %p, %A")
            return f"🕒 The current time is {now}."

        # 2. Handle date
        elif "date" in lowered:
            today = datetime.now().strftime("%B %d, %Y (%A)")
            return f"📅 Today's date is {today}."

        # 3. Handle Wikipedia search
        search_keywords = ["search for", "look up", "tell me about"]
        if any(kw in lowered for kw in search_keywords):
            topic = None
            for kw in search_keywords:
                if kw in lowered:
                    topic = prompt.lower().split(kw)[-1].strip()
                    break
            if topic:
                try:
                    results = wikipedia.search(topic)
                    if results:
                        summary = wikipedia.summary(results[0], sentences=2)
                        return f"🔎 Here's what I found about {results[0]}:\n{summary}"
                    else:
                        return f"⚠️ I couldn’t find anything relevant about '{topic}'."
                except Exception as e:
                    return f"⚠️ Sorry, I couldn't find anything useful. Error: {str(e)}"

        # 4. General fallback to Gemini
        system_prompt = (
            "You are AURA, a smart and professional voice assistant. "
            "Understand the user's intent and respond accordingly.\n"
            "Respond with concise and relevant answers. Be friendly and natural.\n\n"
            "Examples:\n"
            "- If asked about your name, respond with 'Hello! I am AURA.'\n"
            "- If asked your purpose, respond with 'I am AURA, your personal assistant. I can help you with various tasks like checking weather, answering questions, and more.'\n"
            "- If greeted (hi, hello), respond with 'Hello! I am AURA. How can I help you today?'\n"
            "- If asked to play/search/skip/like videos, respond with 'I'm a chatbot and can't perform that task.'\n"
            "- If something goes wrong, say 'Sorry, I’m unable to process your request at the moment.'\n\n"
            f"User: {prompt}\nAURA:"
        )

        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(system_prompt)
        return response.text.strip()

    except Exception as e:
        return f"❌ Error: {str(e)}"
