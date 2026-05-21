import os
import json
import logging
from typing import Optional, List, Dict
from pydantic import BaseModel, Field
from agents.intent_agent import IntentAgent
from agents.cache_utils import gemini_cache

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Module-level flag: set to True when Gemini quota is exhausted
# Persists for the lifetime of the server process
_GEMINI_QUOTA_EXHAUSTED = False

class ParsedRequest(BaseModel):
    service_type: Optional[str] = Field(None, description="The type of service requested")
    location: Optional[str] = Field(None, description="The location mentioned")
    urgency: str = Field("medium", description="Urgency level: low, medium, high, critical")
    preferred_time: Optional[str] = Field(None, description="Preferred time: morning, afternoon, evening, ASAP, specific time")
    constraints: List[str] = Field(default_factory=list, description="Any constraints mentioned (e.g., budget, tool requirements)")
    user_preferences: List[str] = Field(default_factory=list, description="Any user preferences (e.g., female provider, specific brand)")
    budget_sensitivity: str = Field("medium", description="Budget sensitivity")
    confidence_score: float = Field(0.0, description="Confidence score")
    clarification_needed: bool = Field(False, description="Whether more information is needed")
    clarification_question: Optional[str] = Field(None, description="The question to ask")
    model_used: str = Field("none", description="The model name used for parsing")

class NLPPipeline:
    def __init__(self):
        self.intent_agent = IntentAgent()

    def parse_request(self, text: str) -> ParsedRequest:
        global _GEMINI_QUOTA_EXHAUSTED

        # 1. Check Cache
        cache_key = f"intent_v4_{text.strip().lower()}"
        cached = gemini_cache.get(cache_key)
        if cached:
            return ParsedRequest(**cached)

        # 2. FAST PATH: Keyword Matcher first
        kw_result = self._keyword_match(text)
        if kw_result:
            gemini_cache.set(cache_key, kw_result.model_dump())
            return kw_result

        # 3. GEMINI API: Only for ambiguous requests
        if not _GEMINI_QUOTA_EXHAUSTED:
            try:
                parsed_data = self.intent_agent.parse(text)

                if parsed_data.get('service_type') and parsed_data.get('confidence_score', 0) >= 0.4:
                    res = ParsedRequest(
                        service_type=parsed_data.get("service_type"),
                        location=parsed_data.get("location"),
                        urgency=parsed_data.get("urgency", "medium"),
                        preferred_time=parsed_data.get("preferred_time"),
                        constraints=parsed_data.get("constraints", []),
                        user_preferences=parsed_data.get("user_preferences", []),
                        budget_sensitivity=parsed_data.get("budget_sensitivity", "medium"),
                        confidence_score=parsed_data.get("confidence_score", 0.0),
                        clarification_needed=parsed_data.get("clarification_needed", False),
                        clarification_question=parsed_data.get("clarification_question"),
                        model_used=parsed_data.get("model_used", "gemini-1.5-flash")
                    )
                    gemini_cache.set(cache_key, res.model_dump())
                    return res
            except Exception as e:
                if '429' in str(e) or 'quota' in str(e).lower():
                    _GEMINI_QUOTA_EXHAUSTED = True
        
        # 4. FINAL FALLBACK
        return ParsedRequest(
            service_type=None,
            confidence_score=0.0,
            clarification_needed=True,
            clarification_question="Mazaarat chahte hain, please batayein aapko kaunsi service chahiye?",
            model_used="error-fallback"
        )

    def _keyword_match(self, text: str) -> Optional[ParsedRequest]:
        clean_text = text.lower()
        
        # Service mappings (already comprehensive in previous version)
        # We'll stick to the existing SERVICE_KEYWORDS but improve the extraction of other fields
        
        SERVICE_KEYWORDS = {
            'ac_technician': ['ac', 'a.c', 'air condition', 'cooling', 'ٹھنڈا', 'tnda', 'inverter'],
            'plumber': ['plumber', 'pipe', 'paani', 'پانی', 'water', 'tap', 'leakage', 'motor', 'pump', 'موٹر'],
            'electrician': ['electrician', 'bijli', 'بجلی', 'light', 'wiring', 'fan', 'bulb', 'pankha', 'پنکھا'],
            'mechanic': ['mechanic', 'car', 'gaadi', 'گاڑی', 'vehicle', 'bike', 'engine', 'oil change'],
            'cleaner': ['safai', 'صفائی', 'clean', 'cleaning', 'jhadu', 'sweep', 'mop'],
            'appliance_repair': ['fridge', 'refrigerator', 'oven', 'microwave', 'washing machine', 'فریج'],
        }

        best_service = None
        best_score = 0
        for service, keywords in SERVICE_KEYWORDS.items():
            score = sum(1 for kw in keywords if kw in clean_text)
            if score > best_score:
                best_score = score
                best_service = service

        if best_service and best_score > 0:
            # 1. Location Extraction
            location = None
            locs = {'G-13': ['g13', 'g-13'], 'F-7': ['f7', 'f-7'], 'I-8': ['i8', 'i-8'], 'DHA': ['dha'], 'Bahria': ['bahria']}
            for l, ks in locs.items():
                if any(k in clean_text for k in ks):
                    location = l
                    break
            
            # 2. Urgency Extraction
            urgency = 'medium'
            if any(w in clean_text for w in ['abhi', 'jaldi', 'urgent', 'emergency', 'asap']):
                urgency = 'high'
            elif any(w in clean_text for w in ['aaram se', 'kal', 'fursat']):
                urgency = 'low'

            # 3. Preferred Time Extraction
            preferred_time = None
            times = {
                'morning': ['morning', 'subah', 'subha'],
                'afternoon': ['afternoon', 'dopahar', 'dopher'],
                'evening': ['evening', 'sham', 'shaam'],
                'night': ['night', 'raat'],
                'ASAP': ['asap', 'jaldi', 'abhi']
            }
            for t, ks in times.items():
                if any(k in clean_text for k in ks):
                    preferred_time = t
                    break

            # 4. Constraints & Preferences
            constraints = []
            if any(w in clean_text for w in ['sasta', 'kam paise', 'budget']):
                constraints.append("budget_restricted")
            
            user_preferences = []
            if any(w in clean_text for w in ['female', 'aurat', 'lady']):
                user_preferences.append("female_provider_preferred")
            if any(w in clean_text for w in ['brand', 'authorized', 'company']):
                user_preferences.append("brand_authorized")

            return ParsedRequest(
                service_type=best_service,
                location=location or 'Islamabad',
                urgency=urgency,
                preferred_time=preferred_time,
                constraints=constraints,
                user_preferences=user_preferences,
                budget_sensitivity='high' if "budget_restricted" in constraints else 'medium',
                confidence_score=0.9,
                model_used='keyword-matcher-v4'
            )
        return None

        return None  # No match — caller will try Gemini or ask clarification

# Singleton instance
pipeline = NLPPipeline()

def parse_request(text: str) -> ParsedRequest:
    return pipeline.parse_request(text)
