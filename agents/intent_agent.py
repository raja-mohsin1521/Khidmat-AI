import google.generativeai as genai
import json
import logging
from backend.config import settings
from backend.config.models import MODEL_CONFIG

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class IntentAgent:
    def __init__(self):
        if not settings.GEMINI_API_KEY:
            logger.warning("GEMINI_API_KEY is not set. IntentAgent will not function correctly.")
        
        genai.configure(api_key=settings.GEMINI_API_KEY)
        
        # System instruction — comprehensive multilingual prompt
        self.system_instruction = (
            "You are a multilingual AI service request parser for Khidmat Ai, Pakistan's informal service marketplace.\n"
            "INPUT: A user message in Urdu script, Roman Urdu, English, or mixed/code-switched language.\n\n"
            "OUTPUT: A single valid JSON object with EXACTLY these fields:\n"
            "{\n"
            '  "service_type": "<one of the 15 types below or null>",\n'
            '  "location": "<area/sector name or null>",\n'
            '  "urgency": "<low|medium|high|critical>",\n'
            '  "preferred_time": "<time string or null>",\n'
            '  "budget_sensitivity": "<low|medium|high>",\n'
            '  "confidence_score": <0.0 to 1.0>,\n'
            '  "clarification_needed": <true|false>,\n'
            '  "clarification_question": "<question in same language as input or null>",\n'
            '  "job_complexity": "<basic|intermediate|complex>"\n'
            "}\n\n"
            "THE 15 VALID SERVICE TYPES AND THEIR KEYWORDS:\n"
            "1. ac_technician — AC, air conditioner, inverter, split unit, cooling, \u0679\u06be\u0646\u062f\u0627, thanda, AC kharab, gas bharwana\n"
            "2. plumber — plumber, paani, motor, pump, water pump, pipe, nalka, nal, toilet, commode, flush, drain, blockage, tanki, bore, submersible, \u0645\u0648\u0679\u0631, \u067e\u0645\u067e, \u067e\u0627\u0646\u06cc, motor kharab, pump kharab, motor band, pani nahi aa raha\n"
            "3. electrician — electrician, bijli, electric, wiring, short circuit, fuse, MCB, switch, socket, bulb, fan, bijli gai, current, \u0628\u062c\u0644\u06cc\n"
            "4. mechanic — mechanic, car, gaadi, bike, motorcycle, engine, tyre, puncture, battery, clutch, brake, \u06af\u0627\u0691\u06cc\n"
            "5. tutor — tutor, teacher, ustad, parhana, tuition, maths, science, subject, coaching, \u0627\u0633\u062a\u0627\u062f\n"
            "6. beautician — beautician, salon, makeup, mehndi, hair, waxing, facial, threading, parlor, \u0645\u06c1\u0646\u062f\u06cc\n"
            "7. carpenter — carpenter, wood, furniture, door, darwaza, almari, wardrobe, sofa repair, lakri\n"
            "8. painter — painter, paint, rang, deewar, wall, polish, whitewash, safedi, \u0631\u0646\u06af\n"
            "9. appliance_repair — fridge, oven, microwave, washing machine, TV, appliance, machine kharab\n"
            "10. security_guard — security, guard, chaukidar, watchman, event guard, \u0686\u0648\u06a9\u06cc\u062f\u0627\u0631\n"
            "11. gardener — maali, garden, lawn, plants, flowers, tree cutting, grass, \u0645\u0627\u0644\u06cc\n"
            "12. driver — driver, gaadi chalana, car rent, pickup, drop, chauffeur, \u0688\u0631\u0627\u0626\u06cc\u0648\u0631\n"
            "13. nurse_caretaker — nurse, dekhbhal, elderly, budhay, patient, caretaker, injection, \u0646\u0631\u0633\n"
            "14. mason_mistri — mistri, tiles, cement, renovation, floor, plaster, seepage, \u0645\u0633\u062a\u0631\u06cc\n"
            "15. cleaner — safai, clean, jhadu, sweep, carpet clean, house cleaning, \u0635\u0641\u0627\u0626\u06cc\n\n"
            "CRITICAL MAPPING RULES:\n"
            "- 'motor kharab', 'motor nahi chal rahi', 'pump kharab', '\u0645\u0648\u0679\u0631 \u062e\u0631\u0627\u0628' → service_type = 'plumber', urgency = 'high'\n"
            "- 'bijli nahi hai', 'short circuit', 'bijli gai' → service_type = 'electrician'\n"
            "- 'AC bilkul kaam nahi kar raha' → service_type = 'ac_technician', urgency = 'high'\n"
            "- urgency = 'high' if any: jaldi, abhi, emergency, urgent, \u0641\u0648\u0631\u06cc, kharab, band, bilkul, ASAP\n"
            "- budget_sensitivity = 'low' if any: sasta, budget, mehenga nahi, zyada nahi, kam rate\n"
            "- If confidence < 0.6, set clarification_needed = true. Write clarification_question in SAME language as the input.\n"
            "- ONLY return valid JSON. No explanation, no markdown, no code fences."
        )

        # Initialize base model as fallback
        self.fallback_model = genai.GenerativeModel(
            model_name=MODEL_CONFIG['intent_parser']['fallback'],
            system_instruction=self.system_instruction
        )
        
        # Initialize fine-tuned model if configured
        self.finetuned_model = None
        if MODEL_CONFIG['intent_parser']['use_finetuned']:
            try:
                # If using the google-generativeai library, it expects 'tunedModels/...'
                # instead of 'projects/.../endpoints/...'
                model_name = MODEL_CONFIG['intent_parser']['primary']
                if 'endpoints/' in model_name:
                    # Map endpoint to a tuned model ID if possible, otherwise skip
                    pass
                else:
                    self.finetuned_model = genai.GenerativeModel(model_name=model_name)
            except Exception as e:
                logger.error(f"Failed to load fine-tuned model: {str(e)}")

    def _call_model(self, model, user_input: str, model_name: str) -> dict:
        """Call a single model and parse JSON response."""
        response = model.generate_content(user_input, request_options={'timeout': 8.0})
        content = response.text.strip()
        if content.startswith("```json"):
            content = content.replace("```json", "", 1).rsplit("```", 1)[0].strip()
        elif content.startswith("```"):
            content = content.replace("```", "", 1).rsplit("```", 1)[0].strip()
        parsed_json = json.loads(content)
        parsed_json['model_used'] = model_name
        return parsed_json

    def parse(self, user_input: str) -> dict:
        logger.info(f"Parsing user input: {user_input}")

        # Model cascade: try each in order, skip on quota errors, re-raise quota to caller
        models_to_try = [
            (self.fallback_model, MODEL_CONFIG['intent_parser']['fallback']),
        ]

        # Optionally add flash-lite as secondary
        fallback_v2 = MODEL_CONFIG['intent_parser'].get('fallback_v2')
        if fallback_v2:
            try:
                lite_model = genai.GenerativeModel(
                    model_name=fallback_v2,
                    system_instruction=self.system_instruction
                )
                models_to_try.append((lite_model, fallback_v2))
            except Exception:
                pass

        last_error = None
        for model, name in models_to_try:
            try:
                result = self._call_model(model, user_input, name)
                logger.info(f"Successfully parsed with {name}")
                return result
            except Exception as e:
                err_str = str(e)
                if 'ResourceExhausted' in err_str or '429' in err_str or 'quota' in err_str.lower():
                    logger.warning(f"{name} quota exhausted, trying next model.")
                    last_error = e
                    continue  # try next model
                else:
                    # Non-quota error — re-raise so NLPPipeline handles it
                    raise

        # All models exhausted — re-raise last quota error so NLPPipeline sets the flag
        raise last_error or Exception("All Gemini models failed")
