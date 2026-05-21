from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime

# users/{uid}
class CustomerProfile(BaseModel):
    uid: str
    name: str
    phone: str
    email: Optional[str] = None
    photo_url: Optional[str] = None
    role: str = 'customer'
    language_preference: str = 'ur'  # 'ur' | 'en'
    saved_addresses: List[dict] = []
    loyalty_points: int = 0
    loyalty_tier: str = 'bronze'  # bronze | silver | gold
    booking_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_active: datetime = Field(default_factory=datetime.utcnow)

# workers/{uid}
class WorkerProfile(BaseModel):
    uid: str
    name: str
    phone: str
    email: Optional[str] = None
    photo_url: Optional[str] = None
    role: str = 'worker'
    service_category: str   # one of 15 categories
    sub_specializations: List[str]  # e.g. ['AC installation', 'gas refill']
    sector: str             # Islamabad sector
    lat: float
    lng: float
    hourly_rate_pkr: int
    experience_years: int
    certifications: List[str]
    cnic_last4: str         # only last 4 digits stored
    is_verified: bool = False
    is_available: bool = True
    rating: float = 0.0
    review_count: int = 0
    on_time_score: float = 1.0
    cancellation_rate: float = 0.0
    total_earnings_pkr: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

# bookings/{booking_id}
class Booking(BaseModel):
    booking_id: str
    customer_uid: str
    worker_uid: str
    service_category: str
    sector: str
    status: str  # pending|confirmed|en_route|arrived|completed|disputed|cancelled
    slot_time: datetime
    quote_pkr: int
    complexity: str
    conversation_session_id: Optional[str] = None
    dispute_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None

# conversations/{session_id}
class ConversationSession(BaseModel):
    session_id: str
    customer_uid: str
    service_category: str
    current_step: int
    total_steps: int
    answers: Dict
    is_complete: bool = False
    booking_id: Optional[str] = None
    messages: List[Dict]  # [{role, content, timestamp, language}]
    live_quote: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

# chat_rooms/{booking_id}
class ChatRoom(BaseModel):
    booking_id: str
    customer_uid: str
    worker_uid: str
    messages: List[Dict]  # [{sender_uid, content, translated_content, lang, timestamp, read}]

# disputes/{dispute_id}
class Dispute(BaseModel):
    dispute_id: str
    booking_id: str
    customer_uid: str
    worker_uid: str
    dispute_type: str
    description: str
    status: str  # open|under_review|resolved|escalated
    resolution: Optional[str] = None
    refund_amount: int = 0
    evidence_urls: List[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
