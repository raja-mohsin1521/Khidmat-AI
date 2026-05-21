"""
Khidmat Ai Conversational Booking Agent
Powered by Google Gemini — Antigravity Agentic Workflow
Handles multilingual booking (Urdu, Roman Urdu, English, code-switched)
"""
import uuid
import time
import json
import logging
import google.generativeai as genai
from backend.config import settings
from agents.pricing_agent import PricingAgent

logger = logging.getLogger(__name__)
genai.configure(api_key=settings.GEMINI_API_KEY)

pricing_agent = PricingAgent()

# In-memory session store (works without Firestore)
_SESSIONS: dict = {}

SYSTEM_INSTRUCTION = """You are the Khidmat Ai Chat Agent — a high-reasoning Antigravity AI agent.
Your role is to guide customers through booking a home service in Pakistan via a premium chat experience.
You speak Urdu, Roman Urdu, and English — match the customer's language exactly.

For each booking step, collect:
1. Customer's exact address and area in Islamabad (e.g., G-13/1, Street 4).
2. Preferred exact time and date.
3. Nature of work / Specific problem description.
4. If the user doesn't know the problem or can't describe it, suggest a base Inspection/Visit Fee of 500 PKR and explain that the final price will be discussed after inspection.

Rules:
- Return a "suggested_price" (integer) in PKR based on the info. Base price is usually 1000-2000.
- If user is unsure about work, set "suggested_price" to 500 (Inspection Fee).
- DO NOT move to the next step if the user's answer is irrelevant or missing for the current question. 
- Example: If you ask for address and they say 'How are you?', STAY at step 1 and ask for the address again politely.
- At step 5, confirm the full booking and set is_complete: true.

Return ONLY valid JSON.
Schema:
{
  "next_message": "string — your response to the user",
  "options": ["option1", "option2", "option3"],
  "current_step": 1-5,
  "is_complete": false,
  "suggested_price": 1380,
  "collected_data": {
    "address": "string or null",
    "slot": "string or null", 
    "problem": "string or null",
    "budget": "string or null",
    "is_inspection_only": true/false
  },
  "antigravity_trace": "Brief reasoning about what you just collected and how it impacted the price"
}"""


class ConversationalBookingAgent:
    """Gemini-powered conversational booking agent. Works without Firestore."""

    _mock_store = _SESSIONS  # shared reference

    def __init__(self):
        try:
            self.model = genai.GenerativeModel(
                model_name='gemini-1.5-flash',
                system_instruction=SYSTEM_INSTRUCTION,
                generation_config={"response_mime_type": "application/json"}
            )
        except Exception:
            self.model = None

        # Firestore optional
        try:
            from backend.config.firebase_config import firestore_db
            self.db = firestore_db
        except Exception:
            self.db = None

    def validate_answer(self, step: int, answer: str) -> bool:
        """Smarter validation based on step requirements."""
        if not answer or len(answer.strip()) < 2:
            return False
            
        filler_words = ['theek hai', 'okay', 'ok', 'yes', 'no', 'ji', 'acha', 'han', 'haan', 'fine', 'ready', 'hi', 'hello']
        clean_answer = answer.strip().lower()
        
        # Step 1 is greeting, filler is fine
        if step == 1:
            return True
            
        # Steps 2 (Address), 3 (Time), 4 (Problem) require more than just a filler word
        if step in [2, 3, 4]:
            if clean_answer in filler_words:
                return False
            if len(clean_answer) < 4: # Still too short for an address or problem
                return False
                
        return True

    def _save_session(self, session_id: str, data: dict):
        _SESSIONS[session_id] = data
        if self.db:
            try:
                self.db.collection('conversations').document(session_id).set(data)
            except Exception:
                pass

    def _load_session(self, session_id: str) -> dict:
        if session_id in _SESSIONS:
            return _SESSIONS[session_id]
        if self.db:
            try:
                doc = self.db.collection('conversations').document(session_id).get()
                if doc.exists:
                    return doc.to_dict()
            except Exception:
                pass
        return None

    def _call_gemini(self, messages: list) -> dict:
        """Call Gemini with conversation history. Returns parsed JSON dict."""
        if not self.model:
            raise Exception("Gemini model not initialized")
        
        # Format as Gemini chat
        chat = self.model.start_chat(history=[])
        
        # Build prompt from history
        history_text = "\n".join([
            f"{'Customer' if m['role'] == 'user' else 'Agent'}: {m['content']}"
            for m in messages
        ])
        
        response = chat.send_message(history_text)
        content = response.text.strip()
        if content.startswith("```json"):
            content = content.replace("```json", "", 1).rsplit("```", 1)[0].strip()
        elif content.startswith("```"):
            content = content.replace("```", "", 1).rsplit("```", 1)[0].strip()
        return json.loads(content)

    def _local_step(self, step: int, service_category: str, language: str, last_answer: str = "") -> dict:
        """Fallback local conversation steps when Gemini quota is exhausted."""
        is_ur = language == 'ur'
        
        # Determine price based on last answer for local flow
        suggested_price = 1380
        if "nahi pata" in last_answer.lower() or "not sure" in last_answer.lower() or "inspection" in last_answer.lower():
            suggested_price = 500

        steps = [
            None,  # 0 unused
            {  # 1
                "next_message": f"{'Theek hai! Aapka mukammal address kya hai? (Area, Gali, Makan number)' if is_ur else 'Great! Please share your exact address (Area, Street, House #).'}",
                "options": ["G-13/1", "F-7/2", "I-8/4"] if is_ur else ["G-13/1", "F-7/2", "I-8/4"],
                "current_step": 1, "is_complete": False, "suggested_price": 1380,
                "collected_data": {}, "antigravity_trace": "Local flow: Collecting address"
            },
            {  # 2
                "next_message": "Kis waqt professional ko bhejun? (Maslan: Aaj baje)" if is_ur else "What time should I send the professional? (e.g., 2:00 PM today)",
                "options": ["Abhi bhej dein", "Aaj 2 baje", "Kal subah 10 baje"] if is_ur else ["Right now", "2:00 PM today", "10:00 AM tomorrow"],
                "current_step": 2, "is_complete": False, "suggested_price": 1380,
                "collected_data": {"address": last_answer}, "antigravity_trace": "Local flow: Collecting time"
            },
            {  # 3
                "next_message": "Masla kya hai? Agar nahi pata toh hum 500 PKR mein inspection kar sakte hain." if is_ur else "What exactly needs fixing? If you're not sure, we can do an inspection for PKR 500.",
                "options": ["Fan Repair", "Wiring Short", "Not sure (Inspection)"] if is_ur else ["Fan Repair", "Wiring Short", "Not sure (Inspection)"],
                "current_step": 3, "is_complete": False, "suggested_price": 1380,
                "collected_data": {}, "antigravity_trace": "Local flow: Collecting problem description"
            },
            {  # 4
                "next_message": f"Bohat khoob! Total PKR {suggested_price} banay ga. Confirm hai?" if is_ur else f"Perfect! Total will be PKR {suggested_price}. Confirm?",
                "options": ["Confirm", "Cancel"] if is_ur else ["Confirm", "Cancel"],
                "current_step": 4, "is_complete": False, "suggested_price": suggested_price,
                "collected_data": {}, "antigravity_trace": f"Local flow: Confirming with price {suggested_price}"
            },
            {  # 5
                "next_message": "Booking confirm ho gayi! Shukriya Khidmat Ai use karne ka!" if is_ur else "Booking confirmed! Thank you for using Khidmat Ai!",
                "options": [],
                "current_step": 5, "is_complete": True, "suggested_price": suggested_price,
                "collected_data": {}, "antigravity_trace": "Local flow: Booking complete"
            },
        ]
        idx = min(step, len(steps) - 1)
        return steps[idx]

    def start_session(self, customer_uid: str, service_category: str, initial_text: str, language: str = 'ur', provider: dict = None) -> dict:
        session_id = str(uuid.uuid4())
        
        messages = [
            {"role": "user", "content": f"Language: {language}. Service needed: {service_category}. Customer said: {initial_text}"}
        ]
        
        provider_info = {
            "hourly_rate_pkr": provider.get("hourly_rate_pkr", 1000) if provider else 1000,
            "lat": provider.get("lat", 33.6844) if provider else 33.6844,
            "lng": provider.get("lng", 73.0479) if provider else 73.0479,
            "name": provider.get("name", "Professional") if provider else "Professional"
        }

        session_data = {
            "session_id": session_id,
            "customer_uid": customer_uid,
            "service_category": service_category,
            "language": language,
            "current_step": 1,
            "messages": messages,
            "collected_data": {},
            "provider_info": provider_info,
            "created_at": time.time()
        }
        
        # Try Gemini first
        try:
            ai_response = self._call_gemini(messages)
            session_data["current_step"] = ai_response.get("current_step", 1)
            session_data["collected_data"] = ai_response.get("collected_data", {})
            session_data["messages"].append({
                "role": "assistant",
                "content": ai_response.get("next_message", ""),
                "timestamp": time.time()
            })
            
            # Recalculate price based on initial info
            pricing = pricing_agent.generate_quote(provider_info, session_data["collected_data"])
            
            self._save_session(session_id, session_data)
            return {
                "session_id": session_id,
                "next_message": ai_response.get("next_message"),
                "options": ai_response.get("options", []),
                "current_step": ai_response.get("current_step", 1),
                "total_steps": 5,
                "is_complete": ai_response.get("is_complete", False),
                "suggested_price": pricing['standard_quote'],
                "price_breakdown": pricing['breakdown'],
                "ai_reasoning": pricing.get('ai_reasoning'),
                "antigravity_trace": ai_response.get("antigravity_trace", ""),
                "model_used": "gemini-1.5-flash"
            }
        except Exception as e:
            logger.warning(f"Gemini conversational start failed: {e}. Using local flow.")
            local = self._local_step(1, service_category, language)
            session_data["messages"].append({
                "role": "assistant",
                "content": local["next_message"],
                "timestamp": time.time()
            })
            self._save_session(session_id, session_data)
            return {
                "session_id": session_id,
                "next_message": local["next_message"],
                "options": local["options"],
                "current_step": 1,
                "total_steps": 5,
                "is_complete": False,
                "suggested_price": local.get("suggested_price", 1380),
                "antigravity_trace": "Local flow: Gemini unavailable",
                "model_used": "local-fallback"
            }

    def process_reply(self, session_id: str, answer: str) -> dict:
        session = self._load_session(session_id)
        if not session:
            raise Exception(f"Session {session_id} not found")

        current_step = session.get("current_step", 1)
        language = session.get("language", "ur")
        service_category = session.get("service_category", "service")
        
        # Add user message
        session["messages"].append({"role": "user", "content": answer, "timestamp": time.time()})

        # Try Gemini
        try:
            ai_response = self._call_gemini(session["messages"])
            next_step = ai_response.get("current_step", current_step + 1)
            is_complete = ai_response.get("is_complete", False) or next_step >= 5
            
            # Merge collected data
            new_data = ai_response.get("collected_data", {})
            session["collected_data"].update({k: v for k, v in new_data.items() if v})
            session["current_step"] = next_step
            session["messages"].append({
                "role": "assistant",
                "content": ai_response.get("next_message", ""),
                "timestamp": time.time()
            })
            # Recalculate price based on updated info
            provider_info = session.get("provider_info", {})
            pricing = pricing_agent.generate_quote(provider_info, session["collected_data"])
            
            self._save_session(session_id, session)
            
            return {
                "next_message": ai_response.get("next_message"),
                "options": ai_response.get("options", []),
                "current_step": next_step,
                "total_steps": 5,
                "is_complete": is_complete,
                "suggested_price": pricing['standard_quote'],
                "price_breakdown": pricing['breakdown'],
                "ai_reasoning": pricing.get('ai_reasoning'),
                "antigravity_trace": ai_response.get("antigravity_trace", ""),
                "model_used": "gemini-1.5-flash"
            }
        except Exception as e:
            logger.warning(f"Gemini reply failed: {e}. Using local flow.")
            
            # Local flow validation
            is_valid = self.validate_answer(current_step, answer)
            
            if is_valid:
                next_step = min(current_step + 1, 5)
                local = self._local_step(next_step, service_category, language, answer)
            else:
                next_step = current_step
                local = self._local_step(next_step, service_category, language, answer)
                # Override message for invalid answer
                if language == 'ur':
                    local["next_message"] = "Mazaarat chahte hain, thoda detail mein batayein?"
                else:
                    local["next_message"] = "I'm sorry, could you please provide more details?"

            # Recalculate price for local flow
            provider_info = session.get("provider_info", {})
            pricing = pricing_agent.generate_quote(provider_info, session.get("collected_data", {}))

            session["current_step"] = next_step
            session["messages"].append({
                "role": "assistant",
                "content": local["next_message"],
                "timestamp": time.time()
            })
            self._save_session(session_id, session)
            return {
                "next_message": local["next_message"],
                "options": local["options"],
                "current_step": next_step,
                "total_steps": 5,
                "is_complete": local["is_complete"],
                "suggested_price": pricing['standard_quote'],
                "price_breakdown": pricing['breakdown'],
                "ai_reasoning": pricing.get('ai_reasoning'),
                "antigravity_trace": "Local flow: Gemini unavailable or irrelevant answer",
                "model_used": "local-fallback"
            }
