import json
import math
import os
import google.generativeai as genai
from typing import List, Dict
from backend.config import settings

class MatchingAgent:
    def __init__(self, data_path: str = "data/providers.json"):
        self.data_path = data_path
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel("gemini-1.5-flash")
        self.providers = self._load_providers()

    def _load_providers(self) -> List[Dict]:
        if not os.path.exists(self.data_path):
            return []
        with open(self.data_path, "r") as f:
            return json.load(f)

    def _haversine_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        R = 6371.0
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return R * c

    def match(self, service_type: str, user_lat: float, user_lng: float, complexity_requirements: Dict = None) -> List[Dict]:
        matches = []
        if not service_type:
            return []
            
        req_complexity = complexity_requirements.get('complexity', 'basic') if complexity_requirements else 'basic'
        req_certs = complexity_requirements.get('certifications_required', False) if complexity_requirements else False
        req_tools = complexity_requirements.get('tools_required', []) if complexity_requirements else []

        for p in self.providers:
            if not p.get("service_type") or p["service_type"].lower() != service_type.lower():
                continue
            
            # Blacklist check
            if p.get("risk_score", 0) > 0.8:
                continue

            # COMPLEXITY MATCHING
            # 1. Hard filter: Certifications if required
            if req_certs and not p.get('certifications'):
                continue
            
            # 2. Hard filter: Complexity level support
            if req_complexity not in p.get('job_complexity', ['basic']):
                # If job is complex but provider only does basic, skip
                if req_complexity == 'complex' and 'complex' not in p.get('job_complexity', []):
                    continue
            
            dist = self._haversine_distance(user_lat, user_lng, p["lat"], p["lng"])
            
            # 10 weighted factors
            rating_score = (p["rating"] / 5.0) * 0.20
            on_time_score = (p.get("on_time_score", 0.5)) * 0.15
            # Distance score: Max 50km
            distance_score = (max(0, (50 - dist) / 50)) * 0.15
            # Availability score: 1.0 if slots available
            availability_score = (1.0 if p.get("available_slots") else 0.5) * 0.10
            # Specialization score: Length of specializations matching request
            spec_score = (min(1.0, len(p.get("specializations", [])) / 5.0)) * 0.10
            # Cancellation score: (1 - rate)
            cancellation_score = (1.0 - p.get("cancellation_rate", 0.1)) * 0.10
            # Price score: Inverse of hourly rate (normalized 0-3000)
            price_score = (max(0, (3000 - p.get("hourly_rate_pkr", 1000)) / 3000)) * 0.05
            # Experience score: years / 20 (max 20)
            exp_score = (min(1.0, p.get("years_experience", 0) / 20.0)) * 0.10
            # Capacity score: 1.0 if > 0
            capacity_score = (1.0 if p.get("capacity", 1) > 0 else 0.5) * 0.05
            
            # PENALTIES
            # Recency Penalty: -0.2 if older than 60 days
            recency_penalty = 0.2 if p.get("review_recency_days", 0) > 60 else 0
            # Risk Penalty: -0.5 if high risk
            risk_penalty = p.get("risk_score", 0) * 0.5
            
            composite_score = (
                rating_score + on_time_score + distance_score + availability_score + 
                spec_score + cancellation_score + price_score + exp_score + capacity_score
                - recency_penalty - risk_penalty
            )
            
            match_data = p.copy()
            match_data["composite_score"] = round(composite_score, 4)
            match_data["distance_km"] = round(dist, 2)
            match_data["score_breakdown"] = {
                "rating": round(rating_score, 4),
                "on_time": round(on_time_score, 4),
                "distance": round(distance_score, 4),
                "availability": round(availability_score, 4),
                "specialization": round(spec_score, 4),
                "experience": round(exp_score, 4),
                "cancellation": round(cancellation_score, 4),
                "price": round(price_score, 4)
            }
            matches.append(match_data)
        
        # Sort and take top 3
        top_matches = sorted(matches, key=lambda x: x["composite_score"], reverse=True)[:3]
        
        # Generate reasoning for top 3
        for i, match in enumerate(top_matches):
            match["rank"] = i + 1
            match["why_chosen"] = self._generate_reasoning(match)
            
        return top_matches

    def _generate_reasoning(self, provider: Dict) -> str:
        prompt = f"""
        You are the MatchingAgent for Khidmat Ai. Explain why this provider was chosen.
        Provider: {provider['name']}
        Service: {provider['service_type']}
        Rating: {provider['rating']}
        Distance: {provider['distance_km']} km
        On-time: {provider['on_time_score'] * 100}%
        Score: {provider['composite_score']}
        
        Write a 1-sentence reasoning in a helpful tone.
        """
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except:
            return f"{provider['name']} is a top-rated {provider['service_type']} nearby with a high reliability score."
