import google.generativeai as genai
import json
import logging
from backend.config import settings

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class IntentAgent:
    def __init__(self):
        if not settings.GEMINI_API_KEY:
            logger.warning("GEMINI_API_KEY is not set. IntentAgent will not function correctly.")
        
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel(
            model_name="gemini-2.0-flash",
            system_instruction="You are a multilingual service request parser for Pakistan. The user may write in Urdu, Roman Urdu, English, or mixed language. Extract these fields and return ONLY valid JSON: service_type, location, urgency (low/medium/high), preferred_time, budget_sensitivity (low/medium/high), confidence_score (0.0-1.0), clarification_needed (bool), clarification_question (string, only if confidence < 0.7)."
        )

    def parse(self, user_input: str) -> dict:
        logger.info(f"Parsing user input: {user_input}")
        
        try:
            # Generate response
            response = self.model.generate_content(user_input)
            
            # Log the full Gemini reasoning trace/response
            logger.info(f"Gemini Response Trace: {response.text}")
            
            # Extract JSON from response
            # Sometimes Gemini wraps JSON in code blocks
            content = response.text.strip()
            if content.startswith("```json"):
                content = content.replace("```json", "", 1).rsplit("```", 1)[0].strip()
            elif content.startswith("```"):
                content = content.replace("```", "", 1).rsplit("```", 1)[0].strip()
            
            parsed_json = json.loads(content)
            return parsed_json
            
        except Exception as e:
            logger.error(f"Error in IntentAgent.parse: {str(e)}")
            return {
                "error": "Failed to parse intent",
                "details": str(e),
                "confidence_score": 0.0,
                "clarification_needed": True,
                "clarification_question": "Sorry, I couldn't understand your request. Could you please rephrase it?"
            }
