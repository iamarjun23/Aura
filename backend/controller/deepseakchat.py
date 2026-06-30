import os
from openai import OpenAI
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY"),
)

def get_deepseek_response(prompt: str) -> str:
    try:
        lower_prompt = prompt.lower()
        if "time" in lower_prompt:
            now = datetime.now().strftime("%I:%M %p, %A")
            return f"🕒 The current time is {now}."
        elif "date" in lower_prompt:
            today = datetime.now().strftime("%B %d, %Y (%A)")
            return f"📅 Today's date is {today}."

        system_prompt = (
            "You are a smart and professional voice assistant named AURA. Understand the intent and respond accordingly.\n"
            "Respond with concise and friendly answers.\n\n"
            "Examples:\n"
            "- If asked about your name, respond with 'Hello! I am AURA.'\n"
            "- If asked about your purpose, respond with 'I am AURA, your personal assistant...'\n"
            "- If greeted, respond with 'Hello! I am AURA. How can I help you today?'\n"
            "- If asked to search/play videos, like/dislike/skip ads, respond with 'I'm a chatbot and can't do that task.'\n"
            "- If something is unprocessable, respond with 'Sorry, I’m unable to process that right now. Please try again later.'\n"
            "- Always sound helpful, natural, and polite.\n\n"
            f"User input: \"{prompt}\"\nAURA:"
        )

        response = client.chat.completions.create(
            model="deepseek/deepseek-r1:free",
            messages=[
                {"role": "system", "parts": [system_prompt]},
                {"role": "user", "parts": [prompt]}
            ]
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"❌ Error: {str(e)}"
