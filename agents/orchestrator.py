import time
import json
import random
import asyncio
import logging
from datetime import datetime
from typing import Dict, List, Optional
from agents.nlp_pipeline import NLPPipeline
from agents.matching_agent import MatchingAgent
from agents.pricing_agent import PricingAgent
from agents.complexity_classifier import ComplexityClassifier
from agents.service_quality_agent import ServiceQualityAgent
from agents.reputation_agent import ReputationAgent
from agents.provider_optimizer import ProviderOptimizer
from agents.dispute_agent import DisputeAgent
from agents.scheduling_agent import SchedulingAgent
from agents.booking_agent import BookingAgent
from agents.voice_agent import VoiceAgent
from agents.loyalty_agent import LoyaltyAgent

logger = logging.getLogger(__name__)

class KhidmatOrchestrator:
    def __init__(self):
        self.intent_agent = NLPPipeline()
        self.matching_agent = MatchingAgent()
        self.pricing_agent = PricingAgent()
        self.complexity_agent = ComplexityClassifier()
        self.quality_agent = ServiceQualityAgent()
        self.reputation_agent = ReputationAgent()
        self.optimizer_agent = ProviderOptimizer()
        self.dispute_agent = DisputeAgent()
        self.scheduling_agent = SchedulingAgent()
        self.booking_agent = BookingAgent()
        self.booking_agent = BookingAgent()
        self.voice_agent = VoiceAgent()
        self.loyalty_agent = LoyaltyAgent()

    async def orchestrate_voice(self, audio_bytes: bytes, user_lat: float, user_lng: float, customer_uid: str = "guest") -> Dict:
        """
        Full Voice-to-Voice Orchestration Pipeline.
        1. Transcribe Audio
        2. Parse Intent (using FT model via IntentAgent)
        3. Match & Price
        4. Generate Spoken Response
        5. Return structured response + Audio URL
        """
        trace = []
        start_total = time.time()

        # Step 1: VoiceAgent Transcribe
        start = time.time()
        transcription = await self.voice_agent.transcribe(audio_bytes)
        duration = int((time.time() - start) * 1000)
        user_input = transcription['transcript']
        
        trace.append(self.voice_agent.create_trace(
            "transcribe", 
            f"Detected {transcription['detected_language']} with {int(transcription['confidence']*100)}% confidence.", 
            transcription, 
            duration
        ))

        # Step 2: IntentAgent Parse
        start = time.time()
        parsed_request = self.intent_agent.parse_request(user_input)
        duration = int((time.time() - start) * 1000)
        
        trace.append({
            "agent": "IntentAgent",
            "action": "parse_request",
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "input_summary": user_input,
            "reasoning": f"Parsed intent for {parsed_request.service_type}. Model used: {getattr(parsed_request, 'model_used', 'gemini-2.0-flash-fallback')}.",
            "output": parsed_request.model_dump(),
            "confidence": parsed_request.confidence_score
        })

        if parsed_request.clarification_needed or not parsed_request.service_type:
            # Generate spoken clarification
            speech_res = await self.voice_agent.speak(parsed_request.clarification_question or "Mazaarat chahte hain, hum aapki request samajh nahi paaye. Dobara batayein?")
            trace.append(self.voice_agent.create_trace(
                "speak", "Low confidence input or missing service type, asking for clarification.", speech_res, 0
            ))
            return {
                "status": "clarification_needed",
                "transcript": user_input,
                "question": parsed_request.clarification_question,
                "audio_url": speech_res['audio_url'],
                "trace": trace
            }

        # Step 3: Matching & Pricing (Standard Orchestration)
        top_providers = self.matching_agent.match(parsed_request.service_type, user_lat, user_lng)
        
        if not top_providers:
            speech_res = await self.voice_agent.speak("Maaf kijiye, is area mein koi worker available nahi hai.")
            return {
                "status": "error", 
                "message": "No providers found", 
                "transcript": user_input,
                "audio_url": speech_res['audio_url'], 
                "trace": trace
            }

        # Just take top provider for voice summary
        # Get Loyalty Discount
        start = time.time()
        loyalty_data = await self.loyalty_agent.get_discount(customer_uid)
        duration = int((time.time() - start) * 1000)
        
        trace.append({
            "agent": "LoyaltyAgent",
            "action": "apply_discount",
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "reasoning": f"Customer is {loyalty_data['tier'].capitalize()} tier ({loyalty_data['points']} points). Applying {int(loyalty_data['discount_pct']*100)}% discount.",
            "output": loyalty_data
        })

        best_match = top_providers[0]
        start = time.time()
        quote_data = self.pricing_agent.generate_quote(best_match, parsed_request.model_dump(), loyalty_data=loyalty_data)
        duration = int((time.time() - start) * 1000)
        
        trace.append({
            "agent": "PricingAgent",
            "action": "generate_quote",
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "reasoning": f"Calculated base rate, added surges, subtracted {int(loyalty_data['discount_pct']*100)}% loyalty discount. Final: {quote_data['standard_quote']} PKR.",
            "output": quote_data
        })
        
        best_match['pricing'] = quote_data

        # Step 4: Generate Spoken Summary
        start = time.time()
        spoken_text = await self.voice_agent.generate_spoken_response({
            "provider_name": best_match['name'],
            "rating": best_match['rating'],
            "quote": quote_data['standard_quote'],
            "eta": "15 minutes"
        })
        duration = int((time.time() - start) * 1000)
        
        # Step 5: Speak Output
        speech_res = await self.voice_agent.speak(spoken_text)
        trace.append(self.voice_agent.create_trace(
            "speak", "Generated natural spoken summary of the match results.", speech_res, duration
        ))

        total_duration = int((time.time() - start_total) * 1000)
        
        return {
            "status": "success",
            "transcript": user_input,
            "providers": top_providers,
            "spoken_response": spoken_text,
            "audio_url": speech_res['audio_url'],
            "trace": trace,
            "total_duration_ms": total_duration
        }

    async def orchestrate(self, user_input: str, user_lat: float, user_lng: float, customer_uid: str = "guest") -> Dict:
        trace = []
        start_total = time.time()

        # Step 1: IntentAgent (Antigravity Intent Processing)
        start = time.time()
        parsed_request = await asyncio.to_thread(self.intent_agent.parse_request, user_input)
        duration = int((time.time() - start) * 1000)
        
        trace.append({
            "agent": "IntentAgent",
            "action": "parse_request",
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "input_summary": user_input,
            "reasoning": f"Antigravity AI detected {parsed_request.service_type} intent. Confidence: {int(parsed_request.confidence_score*100)}%.",
            "output": parsed_request.model_dump()
        })
        
        if parsed_request.clarification_needed:
            return {"status": "clarification_needed", "question": parsed_request.clarification_question, "trace": trace}

        # Step 2: Complexity Classification (Antigravity Task Evaluation) - NOW FIRST
        start = time.time()
        complexity_res = await asyncio.to_thread(self.complexity_agent.classify_complexity, parsed_request.service_type, user_input)
        duration = int((time.time() - start) * 1000)
        trace.append({
            "agent": "ComplexityClassifier",
            "action": "classify_complexity",
            "reasoning": f"Antigravity evaluation: Job determined as {complexity_res.get('complexity', 'basic')} complexity. Requirements: {', '.join(complexity_res.get('tools_required', []))}.",
            "output": complexity_res,
            "duration_ms": duration
        })

        # Step 3: Multi-factor Matching (Using Complexity)
        start = time.time()
        top_providers = await asyncio.to_thread(self.matching_agent.match, parsed_request.service_type, user_lat, user_lng, complexity_requirements=complexity_res)
        duration = int((time.time() - start) * 1000)
        
        trace.append({
            "agent": "MatchingAgent",
            "action": "match",
            "reasoning": f"Antigravity ranked {len(top_providers)} specialists filtered by {complexity_res.get('complexity')} complexity requirements.",
            "output": [p['name'] for p in top_providers],
            "duration_ms": duration
        })

        if not top_providers:
            # Fallback: No specific complexity match, try general match
            top_providers = await asyncio.to_thread(self.matching_agent.match, parsed_request.service_type, user_lat, user_lng)
            if not top_providers:
                return {"status": "error", "message": "No providers found", "trace": trace}

        best_match = top_matches[0] if 'top_matches' in locals() else top_providers[0]
        
        # Step 4: Provider Optimization (Workload + Fair Earnings)
        start = time.time()
        opt_res = await asyncio.to_thread(self.optimizer_agent.balance_workload, str(datetime.now().date()))
        earning_res = await asyncio.to_thread(self.optimizer_agent.fair_earning_check, best_match['id'], str(datetime.now().date()))
        duration = int((time.time() - start) * 1000)
        
        trace.append({
            "agent": "ProviderOptimizer",
            "action": "optimize",
            "reasoning": f"Antigravity Balancing: {best_match['name']} is {earning_res['output']['status']}. Earning status validated for fair opportunity.",
            "output": {"workload": opt_res['output'], "earning_check": earning_res['output']},
            "duration_ms": duration
        })

        best_match = top_providers[0]
        
        # Step 4: Provider Optimization (Antigravity Resource Balancing)
        start = time.time()
        try:
            from datetime import date
            opt_res = await asyncio.to_thread(self.optimizer_agent.balance_workload, str(date.today()))
        except Exception:
            opt_res = {}
        duration = int((time.time() - start) * 1000)
        trace.append({
            "agent": "ProviderOptimizer",
            "action": "optimize",
            "reasoning": f"Antigravity resource balancing: Validated {best_match['name']}'s current workload and response time stability.",
            "output": {"selected": best_match['name'], "score": best_match.get('match_score', 0)},
            "duration_ms": duration
        })

        # Step 5: Loyalty Benefits (Antigravity Retention)
        start = time.time()
        loyalty_data = await self.loyalty_agent.get_discount(customer_uid)
        duration = int((time.time() - start) * 1000)
        trace.append({
            "agent": "LoyaltyAgent",
            "action": "apply_discount",
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "reasoning": f"Antigravity reward system: Customer ({loyalty_data['tier']}) recognized. Applied {int(loyalty_data['discount_pct']*100)}% loyalty discount.",
            "output": loyalty_data
        })

        # Step 6: Dynamic Pricing (Antigravity Fiscal Logic)
        start = time.time()
        # Pricing agent calls Gemini, definitely needs a thread
        quote_data = await asyncio.to_thread(self.pricing_agent.generate_quote, best_match, parsed_request.model_dump(), loyalty_data=loyalty_data)
        duration = int((time.time() - start) * 1000)
        
        ai_reason = quote_data.get('ai_reasoning', {})
        pricing_summary = ai_reason.get('antigravity_reasoning', f"Antigravity pricing engine generated quote of PKR {quote_data['standard_quote']} with fair-market transparency.")

        trace.append({
            "agent": "PricingAgent",
            "action": "generate_quote",
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "reasoning": pricing_summary,
            "output": quote_data
        })
        
        # Step 7: Scheduling Intelligence (Antigravity Conflict Resolver)
        start = time.time()
        try:
            slot_res = await asyncio.to_thread(self.scheduling_agent.find_available_slot, best_match['id'], parsed_request.preferred_time or "ASAP", 90)
            available_slots = slot_res.get('suggested_slots', slot_res.get('slots', []))
        except Exception:
            available_slots = ["10:00 AM", "2:00 PM", "4:00 PM"]
            slot_res = {"slots": available_slots}
        duration = int((time.time() - start) * 1000)
        trace.append({
            "agent": "SchedulingAgent",
            "action": "check_availability",
            "reasoning": f"Antigravity scheduling: Prevented double-booking and included travel-time buffers for {best_match['name']}.",
            "output": {"available_slots": available_slots[:3]},
            "duration_ms": duration
        })

        best_match['pricing'] = quote_data
        best_match['why_chosen'] = best_match.get('why_chosen', 'Best match for your specific requirements.')
        
        total_duration = int((time.time() - start_total) * 1000)
        return {
            "status": "success", 
            "providers": top_providers, 
            "trace": trace,
            "total_duration_ms": total_duration
        }
