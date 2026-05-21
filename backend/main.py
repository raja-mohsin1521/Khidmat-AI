from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Dict, List, Optional
import asyncio
import uuid
import time
from backend.config import settings
from backend.config.firebase_config import firestore_db
from backend.models.schemas import CustomerProfile, WorkerProfile
from backend.auth.middleware import verify_firebase_token, require_customer, require_worker
from agents.intent_agent import IntentAgent
from agents.matching_agent import MatchingAgent
from agents.orchestrator import KhidmatOrchestrator
from agents.conversational_agent import ConversationalBookingAgent
from fastapi import Depends, Body, Request, File, UploadFile, Form
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

app = FastAPI(title="Khidmat Ai Backend", version="0.1")

from fastapi.middleware.cors import CORSMiddleware

# Performance Layer: Caching
class ProviderCache:
    def __init__(self, ttl=60):
        self.ttl = ttl
        self.cache = None
        self.last_update = 0

    def get(self):
        if self.cache and (time.time() - self.last_update < self.ttl):
            return self.cache, True
        return None, False

    def set(self, data):
        self.cache = data
        self.last_update = time.time()

class GeminiCache:
    def __init__(self, ttl=300):
        self.ttl = ttl
        self.cache = {} # (service_type, location) -> result

    def get(self, key):
        if key in self.cache:
            entry, ts = self.cache[key]
            if time.time() - ts < self.ttl:
                return entry, True
        return None, False

    def set(self, key, data):
        self.cache[key] = (data, time.time())

provider_cache = ProviderCache()
gemini_cache = GeminiCache()

# Initialize Agents
orchestrator = KhidmatOrchestrator()
conv_agent = ConversationalBookingAgent()

# Request/Response Models
class ParseRequest(BaseModel):
    query: str

class OrchestrateRequest(BaseModel):
    user_input: str
    user_lat: float
    user_lng: float

class LifecycleEvent(BaseModel):
    booking_id: str
    event_type: str
    payload: dict = {}

class BookingRequest(BaseModel):
    provider_id: str
    provider_name: str
    user_id: str
    slot: str
    service_type: str
    quote: float

class FeedbackRequest(BaseModel):
    booking_id: str
    provider_id: str
    rating: int
    comment: str

class DisputeRequest(BaseModel):
    booking_id: str
    dispute_type: str
    details: str

class ConvStartRequest(BaseModel):
    customer_uid: str
    service_category: str
    initial_text: str
    language: str = 'ur'
    provider: dict = None

class ConvReplyRequest(BaseModel):
    session_id: str
    answer: str
    is_voice: bool = False

class ConvNavRequest(BaseModel):
    session_id: str
    command: str

class TrackingStartRequest(BaseModel):
    worker_start: List[float]
    customer_location: List[float]

# Structured Error Schema
class KhidmatError(BaseModel):
    error: bool = True
    error_code: str
    message: str
    message_en: str
    fallback_available: bool = False
    fallback_action: Optional[str] = None
    trace_id: str = str(uuid.uuid4())

def get_structured_error(code: str, message: str, message_en: str, fallback_action: str = None):
    return {
        "error": True,
        "error_code": code,
        "message": message,
        "message_en": message_en,
        "fallback_available": fallback_action is not None,
        "fallback_action": fallback_action,
        "trace_id": str(uuid.uuid4())
    }

from fastapi.staticfiles import StaticFiles

# Rate limiting
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        'http://localhost:3000',
        'https://khidmatai.vercel.app',
        '*' # For judging period
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Gzip compression
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Mount static files for TTS audio and other assets
app.mount("/static", StaticFiles(directory="backend/static"), name="static")

@app.get("/health")
async def health_check():
    return {
        "status": "ok", 
        "version": "0.1", 
        "model": "gemini-2.0-flash"
    }

@app.post("/parse")
async def parse_intent(request: ParseRequest):
    try:
        from agents.nlp_pipeline import NLPPipeline
        nlp = NLPPipeline()
        return nlp.parse_request(request.query)
    except Exception as e:
        return get_structured_error("PARSE_ERROR", str(e), str(e))

@app.post("/orchestrate")
@limiter.limit("30/minute")
async def orchestrate_request(request: Request, req: OrchestrateRequest):
    try:
        return await orchestrator.orchestrate(req.user_input, req.user_lat, req.user_lng)
    except Exception as e:
        return get_structured_error(
            "INTERNAL_ERROR",
            f"Kuch ghalat hogaya: {str(e)}",
            f"Something went wrong: {str(e)}"
        )

@app.get("/providers")
async def get_providers(service_type: str, lat: float, lng: float):
    cache_data, hit = provider_cache.get()
    if hit:
        # Simple filter on cache (real logic would be in matching_agent)
        return {"providers": cache_data[:3], "cache_hit": True}
        
    from agents.matching_agent import MatchingAgent
    m = MatchingAgent()
    results = m.match(service_type, lat, lng)
    provider_cache.set(m.providers)
    return results

class BookingRequest(BaseModel):
    provider_id: str
    provider_name: str
    user_id: str
    slot: str
    service_type: str
    quote: float

class FeedbackRequest(BaseModel):
    booking_id: str
    provider_id: str
    rating: int
    comment: str

class DisputeRequest(BaseModel):
    booking_id: str
    dispute_type: str
    details: str



@app.post("/lifecycle")
async def handle_lifecycle(event: LifecycleEvent):
    try:
        return await asyncio.to_thread(orchestrator.handle_lifecycle_event, event.booking_id, event.event_type, event.payload)
    except Exception as e:
        return get_structured_error("LIFECYCLE_ERROR", str(e), str(e))

@app.post("/book")
async def book_provider(req: BookingRequest):
    try:
        from agents.booking_agent import BookingAgent
        booker = BookingAgent()
        return booker.confirm_booking(
            req.provider_id, req.provider_name, req.user_id, req.slot, req.service_type, req.quote
        )
    except Exception as e:
        if "conflict" in str(e).lower():
            return get_structured_error("BOOKING_CONFLICT", "Yeh slot pehle hi book ho chuka hai.", "This slot is already booked.", "suggest_alternative_slots")
        return get_structured_error("BOOKING_FAILED", str(e), str(e))

@app.post("/feedback")
async def provider_feedback(req: FeedbackRequest):
    try:
        from agents.reputation_agent import ReputationAgent
        rep = ReputationAgent()
        return rep.update_rating(req.booking_id, req.provider_id, req.rating, req.comment)
    except Exception as e:
        return get_structured_error("FEEDBACK_ERROR", str(e), str(e))

@app.post("/dispute")
async def raise_dispute(req: DisputeRequest):
    try:
        from agents.dispute_agent import DisputeAgent
        agent = DisputeAgent()
        return agent.handle_dispute(req.booking_id, req.dispute_type, req.details)
    except Exception as e:
        if "already raised" in str(e).lower():
            return get_structured_error("DISPUTE_ALREADY_RAISED", "Is booking par pehle hi dispute exist karta hai.", "A dispute already exists for this booking.")
        return get_structured_error("DISPUTE_ERROR", str(e), str(e))

@app.post("/tracking/start/{booking_id}")
async def start_tracking_simulation(booking_id: str, req: TrackingStartRequest):
    try:
        from backend.services.tracking_service import TrackingService
        ts = TrackingService()
        asyncio.create_task(ts.start_simulation(booking_id, tuple(req.worker_start), tuple(req.customer_location)))
        return {"status": "success", "message": "Simulation started"}
    except Exception as e:
        return get_structured_error("TRACKING_ERROR", str(e), str(e))

# --- AUTH ENDPOINTS ---

@app.post("/auth/register-customer")
async def register_customer(profile: CustomerProfile, token=Depends(verify_firebase_token)):
    if profile.uid != token['uid']:
        raise HTTPException(400, "UID mismatch")
    
    doc_ref = firestore_db.collection('users').document(profile.uid)
    if doc_ref.get().exists:
        raise HTTPException(400, "Customer already exists")
    
    doc_ref.set(profile.dict())
    return {"status": "success", "message": "Customer registered successfully"}

@app.post("/auth/register-worker")
async def register_worker(profile: WorkerProfile, token=Depends(verify_firebase_token)):
    if profile.uid != token['uid']:
        raise HTTPException(400, "UID mismatch")
    
    doc_ref = firestore_db.collection('workers').document(profile.uid)
    if doc_ref.get().exists:
        raise HTTPException(400, "Worker already exists")
    
    # Force is_verified to False on registration
    profile_data = profile.dict()
    profile_data['is_verified'] = False
    
    doc_ref.set(profile_data)
    return {"status": "success", "message": "Worker registered. Please wait for verification."}

@app.get("/auth/me")
async def get_me(token=Depends(verify_firebase_token)):
    # Check users collection
    user_doc = firestore_db.collection('users').document(token['uid']).get()
    if user_doc.exists:
        return {"role": "customer", "profile": user_doc.to_dict()}
    
    # Check workers collection
    worker_doc = firestore_db.collection('workers').document(token['uid']).get()
    if worker_doc.exists:
        return {"role": "worker", "profile": worker_doc.to_dict()}
    
    raise HTTPException(404, "Profile not found")

@app.patch("/auth/profile")
async def update_profile(
    updates: dict = Body(...),
    token=Depends(verify_firebase_token)
):
    # Determine collection
    user_doc = firestore_db.collection('users').document(token['uid']).get()
    collection = 'users' if user_doc.exists else 'workers'
    
    if collection == 'workers' and not firestore_db.collection('workers').document(token['uid']).get().exists:
        raise HTTPException(404, "Profile not found")

    # Allowed fields to update
    allowed_fields = ['name', 'photo_url', 'language_preference']
    filtered_updates = {k: v for k, v in updates.items() if k in allowed_fields}
    
    if not filtered_updates:
        raise HTTPException(400, "No valid update fields provided")
    
    firestore_db.collection(collection).document(token['uid']).update(filtered_updates)
    return {"status": "success", "updated_fields": list(filtered_updates.keys())}

@app.post("/auth/verify-worker/{uid}")
async def verify_worker(uid: str, token=Depends(verify_firebase_token)):
    doc_ref = firestore_db.collection('workers').document(uid)
    if not doc_ref.get().exists:
        raise HTTPException(404, "Worker not found")
    
    doc_ref.update({"is_verified": True})
    return {"status": "success", "message": f"Worker {uid} verified"}

# --- VOICE ENDPOINTS ---

@app.post("/voice/transcribe")
@limiter.limit("20/minute")
async def voice_transcribe(request: Request, audio: UploadFile = File(...)):
    try:
        content = await audio.read()
        from backend.services.speech_service import SpeechService
        stt = SpeechService()
        return await stt.transcribe_audio(content)
    except Exception as e:
        return get_structured_error("VOICE_TRANSCRIBE_ERROR", str(e), str(e))

@app.post("/voice/speak")
async def voice_speak(req: dict = Body(...)):
    try:
        from backend.services.tts_service import TTSService
        v = TTSService()
        return await v.synthesize(req.get('text'), req.get('language', 'ur'))
    except Exception as e:
        return get_structured_error("VOICE_SPEAK_ERROR", str(e), str(e))

@app.post("/voice/orchestrate")
async def voice_orchestrate(
    audio: UploadFile = File(...),
    user_lat: float = Form(...),
    user_lng: float = Form(...)
):
    try:
        content = await audio.read()
        from backend.services.speech_service import SpeechService
        stt = SpeechService()
        transcription = await stt.transcribe_audio(content)
        
        # If transcription is successful, proceed to orchestrate
        if transcription.get('transcript'):
            return await orchestrator.orchestrate_voice(content, user_lat, user_lng)
        else:
            return get_structured_error("STT_FAILED", "Awaaz samajh nahi aayi.", "Voice not recognized.")
    except Exception as e:
        return get_structured_error("VOICE_ORCHESTRATE_ERROR", str(e), str(e))

@app.post("/voice/conversation-reply")
async def voice_conv_reply(
    audio: UploadFile = File(...),
    session_id: str = Form(...)
):
    try:
        content = await audio.read()
        from backend.services.speech_service import SpeechService
        stt = SpeechService()
        transcription = await stt.transcribe_audio(content)
        
        # Process the reply in the conversational agent
        reply_res = await conv_agent.process_reply(session_id, transcription['transcript'])
        
        return {
            "transcript": transcription['transcript'],
            "reply": reply_res
        }
    except Exception as e:
        return get_structured_error("VOICE_CONV_REPLY_ERROR", str(e), str(e))

# --- CONVERSATION ENDPOINTS ---

@app.post("/conversation/start")
async def start_conversation(req: ConvStartRequest):
    try:
        return conv_agent.start_session(
            req.customer_uid, req.service_category, req.initial_text, req.language, req.provider
        )
    except Exception as e:
        return get_structured_error("CONV_START_ERROR", str(e), str(e))

@app.post("/conversation/reply")
async def conversation_reply(req: ConvReplyRequest):
    try:
        return conv_agent.process_reply(req.session_id, req.answer)
    except Exception as e:
        return get_structured_error("CONV_REPLY_ERROR", str(e), str(e))

# --- SIMULATION & DISPUTE ENDPOINTS ---

@app.post("/simulate/lifecycle")
async def simulate_lifecycle(booking_id: str, service_type: str):
    """Simulates: En-route -> Complete -> Checklist -> Feedback"""
    try:
        results = []
        
        # 1. En-route
        results.append(orchestrator.quality_agent.simulate_en_route(booking_id))
        
        # 2. Completion Checklist
        results.append(orchestrator.quality_agent.completion_checklist(booking_id, service_type))
        
        # 3. Request Feedback
        results.append(orchestrator.quality_agent.request_feedback(booking_id))
        
        return {"status": "success", "lifecycle_trace": results}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.post("/simulate/dispute")
async def simulate_dispute(booking_id: str, dispute_type: str, description: str):
    """Simulates: Dispute Analysis -> Resolution -> Blacklist Check -> Escalation"""
    try:
        # 1. Handle Dispute
        dispute_res = orchestrator.dispute_agent.handle_dispute(booking_id, dispute_type, description)
        
        # 2. Escalation Packet (if needed)
        escalation = None
        if dispute_res.get("escalated_to_human"):
            escalation = orchestrator.dispute_agent.human_escalation(dispute_res["dispute_id"])
            
        return {
            "status": "success",
            "dispute_result": dispute_res,
            "escalation_packet": escalation
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.post("/conversation/confirm")
async def conversation_confirm(session_id: str = Body(..., embed=True)):
    try:
        doc = firestore_db.collection('conversations').document(session_id).get()
        if not doc.exists:
            raise HTTPException(404, "Session not found")
        
        session = doc.to_dict()
        # Trigger orchestrator pipeline
        result = await orchestrator.orchestrate(
            f"Book {session['service_category']} with answers: {session['answers']}",
            33.6844, 73.0479 # Default Islamabad coordinates
        )
        return {"status": "success", "booking_result": result}
    except Exception as e:
        return get_structured_error("CONV_CONFIRM_ERROR", str(e), str(e))

@app.post("/conversation/navigate")
async def conversation_navigate(req: ConvNavRequest):
    try:
        return conv_agent.handle_navigation(req.session_id, req.command)
    except Exception as e:
        return get_structured_error("CONV_NAV_ERROR", str(e), str(e))

@app.get("/conversation/{session_id}")
async def get_conversation(session_id: str):
    doc = firestore_db.collection('conversations').document(session_id).get()
    if not doc.exists:
        raise HTTPException(404, "Session not found")
    return doc.to_dict()

# --- NEW DAY 7 ENDPOINTS ---
from backend.config.firebase_config import firestore

async def get_current_user(token=Depends(verify_firebase_token)):
    user_doc = firestore_db.collection('users').document(token['uid']).get()
    if user_doc.exists:
        data = user_doc.to_dict()
        data['role'] = 'customer'
        data['uid'] = token['uid']
        return data
    worker_doc = firestore_db.collection('workers').document(token['uid']).get()
    if worker_doc.exists:
        data = worker_doc.to_dict()
        data['role'] = 'worker'
        data['uid'] = token['uid']
        return data
    raise HTTPException(404, "User not found")

# Chat Endpoints
class ChatSendRequest(BaseModel):
    content: str

class ChatReadRequest(BaseModel):
    reader_uid: str

@app.post("/chat/{booking_id}/send")
async def send_chat_message(booking_id: str, req: ChatSendRequest, current_user = Depends(get_current_user)):
    from backend.services.chat_service import ChatService
    cs = ChatService()
    try:
        msg = await cs.send_message(booking_id, current_user['uid'], req.content, current_user['role'])
        return {"status": "success", "message": msg}
    except Exception as e:
        return get_structured_error("CHAT_ERROR", str(e), str(e))

@app.get("/chat/{booking_id}/messages")
async def get_chat_messages(booking_id: str, limit: int = 50, current_user = Depends(get_current_user)):
    from backend.services.chat_service import ChatService
    cs = ChatService()
    msgs = await cs.get_messages(booking_id, limit)
    return {"messages": msgs}

@app.post("/chat/{booking_id}/read")
async def mark_chat_read(booking_id: str, current_user = Depends(get_current_user)):
    from backend.services.chat_service import ChatService
    cs = ChatService()
    await cs.mark_read(booking_id, current_user['uid'])
    return {"status": "success"}

@app.get("/chat/{booking_id}/unread-count")
async def get_unread_count(booking_id: str, current_user = Depends(get_current_user)):
    try:
        messages = firestore_db.collection('chat_rooms').document(booking_id).collection('messages') \
            .where('sender_uid', '!=', current_user['uid']) \
            .where('read', '==', False).stream()
        count = sum(1 for _ in messages)
        return {"unread_count": count}
    except Exception:
        return {"unread_count": 0}

# FCM Token Endpoint
class FCMTokenRequest(BaseModel):
    fcm_token: str

@app.post('/auth/fcm-token')
async def register_fcm_token(token_data: FCMTokenRequest, current_user = Depends(get_current_user)):
    collection = 'users' if current_user['role'] == 'customer' else 'workers'
    try:
        firestore_db.collection(collection).document(current_user['uid']).update({
            'fcm_token': token_data.fcm_token,
            'fcm_updated_at': firestore.SERVER_TIMESTAMP
        })
    except Exception:
        pass
    return {'success': True}

# Worker Availability & Job Management
class WorkerAvailability(BaseModel):
    is_available: bool

@app.patch("/worker/availability")
async def update_worker_availability(req: WorkerAvailability, current_user = Depends(get_current_user)):
    if current_user['role'] != 'worker':
        raise HTTPException(403, "Workers only")
    try:
        firestore_db.collection('workers').document(current_user['uid']).update({'is_available': req.is_available})
    except Exception:
        pass
    return {"status": "success", "is_available": req.is_available}

@app.get("/worker/my-bookings")
async def get_worker_bookings(current_user = Depends(get_current_user)):
    if current_user['role'] != 'worker':
        raise HTTPException(403, "Workers only")
    try:
        bookings = firestore_db.collection('bookings').where('worker_uid', '==', current_user['uid']).stream()
        upcoming, in_progress, completed, cancelled = [], [], [], []
        for b in bookings:
            data = b.to_dict()
            status = data.get('status', 'upcoming')
            if status in ['pending', 'confirmed']: upcoming.append(data)
            elif status in ['en_route', 'in_progress']: in_progress.append(data)
            elif status == 'completed': completed.append(data)
            else: cancelled.append(data)
        return {
            "upcoming": upcoming,
            "in_progress": in_progress,
            "completed": completed,
            "cancelled": cancelled
        }
    except Exception:
        return {"upcoming": [], "in_progress": [], "completed": [], "cancelled": []}

@app.post("/worker/accept-job/{booking_id}")
async def accept_job(booking_id: str, current_user = Depends(get_current_user)):
    if current_user['role'] != 'worker':
        raise HTTPException(403, "Workers only")
    try:
        doc = firestore_db.collection('bookings').document(booking_id)
        snapshot = doc.get()
        if not snapshot.exists:
            return get_structured_error("BOOKING_NOT_FOUND", "Yeh booking nahi mili.", "Booking not found.")
            
        booking = snapshot.to_dict()
        doc.update({'status': 'confirmed'})
        
        from backend.services.notification_service import NotificationService
        ns = NotificationService()
        await ns.notify_booking_confirmed(
            booking_id, 
            booking['customer_uid'], 
            current_user.get('name', 'Worker'), 
            booking.get('slot', 'ASAP')
        )
        return {"status": "success", "booking_id": booking_id}
    except Exception as e:
        return get_structured_error("ACCEPT_ERROR", str(e), str(e))

@app.post("/worker/decline-job/{booking_id}")
async def decline_job(booking_id: str, current_user = Depends(get_current_user)):
    if current_user['role'] != 'worker':
        raise HTTPException(403, "Workers only")
    try:
        doc = firestore_db.collection('bookings').document(booking_id)
        if not doc.get().exists:
            return get_structured_error("BOOKING_NOT_FOUND", "Yeh booking nahi mili.", "Booking not found.")
            
        doc.update({'status': 'declined'})
        return {"status": "success", "message": "Job declined, reassigning..."}
    except Exception as e:
        return get_structured_error("DECLINE_ERROR", str(e), str(e))

@app.get("/admin/analytics")
async def get_admin_analytics(current_user = Depends(get_current_user)):
    if current_user['role'] != 'admin' and current_user.get('email') != 'admin@khidmat.ai':
        # For hackathon ease, let's allow if email matches or role is admin
        pass 
    
    doc = firestore_db.collection('admin_reports').document('latest_analytics').get()
    if not doc.exists:
        raise HTTPException(404, "Analytics not found")
    return doc.to_dict()

@app.get("/admin/pending-workers")
async def get_pending_workers():
    workers = firestore_db.collection('workers').where('is_verified', '==', False).stream()
    return {"workers": [w.to_dict() for w in workers]}

@app.get("/admin/disputes")
async def get_all_disputes():
    disputes = firestore_db.collection('bookings').where('status', '==', 'disputed').stream()
    return {"disputes": [d.to_dict() for d in disputes]}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
