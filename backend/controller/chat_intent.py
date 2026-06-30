import os
import sys

import google.generativeai as genai
from dotenv import load_dotenv

from controller.voice_control import VoiceHandler


class chatintent:
    def __init__(self):
        self.voice_handler = VoiceHandler()
        load_dotenv()
        self.api_key = os.getenv("GEMINI_API_KEY_v2")
        
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY_v2 environment variable is not set.")
        genai.configure(api_key=self.api_key)
        self.model = genai.GenerativeModel("gemini-1.5-flash")
    
    
    def get_response(self, user_input):
        prompt = f"""
        You are a smart and professional voice assistant. Understand the intent and respond accordingly.
        
        
        Respond with a concise and relevant answer.
        
        Examples:
        - if asked about your name, respond with "Hello! I am AURA"
        - if asked about your purpose, respond with "I am AURA, your personal assistant. I can help you with various tasks like searching for checking the weather, and more."
        - if asked about your capabilities, respond with "I can help you with tasks, checking the weather, and more."
        - if greeted(hi,hello), respond with hello! I am AURA, your personal assistant. How can I help you today?
        - if asked about the weather, respond with the current weather in the user's location. 
        - if asked explain give a 500 words explanation. 
        - if asked to search for a video, respond with "Im a chatbot cant do the request task."
        - if asked to search for a topic, respond with "Searching for <topic> on Wikipedia."    
        - if asked to play a video, respond with "Im a chatbot cant do the request task."
        - if asked to skip an ad, respond with "Im a chatbot cant do the request task."
        - if asked to like a video, respond with "Im a chatbot cant do the request task."
        - if asked to dislike a video, respond with "Im a chatbot cant do the request task."
        - if the code is struck, respond with "Sorry, I am unable to process your request at the moment. Please try again later."
        
        Also be and sound natural and friendly in your responses.
        User input: "{user_input}"
        AURA:
        """
        response = self.model.generate_content(prompt)
        return response.text.strip()