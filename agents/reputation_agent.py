import json
import os
from typing import Dict, List

class ReputationAgent:
    def __init__(self, providers_path: str = "data/providers.json", bookings_path: str = "data/bookings.json"):
        self.providers_path = providers_path
        self.bookings_path = bookings_path

    def update_after_service(self, provider_id: str, rating: float, arrival_time_delta_mins: int = 0, dispute_penalty: float = 0.0) -> Dict:
        providers = self._load_providers()
        provider = next((p for p in providers if p["id"] == provider_id), None)
        
        if not provider:
            return {"status": "error", "message": "Provider not found"}
            
        old_rating = provider["rating"]
        review_count = provider.get("review_count", 0)
        
        # 1. Update Rating (Weighted Average)
        new_rating = (old_rating * review_count + rating) / (review_count + 1)
        provider["rating"] = round(new_rating, 2)
        provider["review_count"] = review_count + 1
        provider["review_recency_days"] = 0
        
        # 2. Adjust On-Time Score
        # Assume 1.0 is perfect. If delta > 0 (late), penalize
        if arrival_time_delta_mins > 15:
            penalty = (arrival_time_delta_mins - 15) * 0.01
            provider["on_time_score"] = max(0.0, provider["on_time_score"] - penalty)
            
        # 3. Adjust Risk Score based on dispute_penalty
        provider["risk_score"] = min(1.0, provider.get("risk_score", 0.1) + dispute_penalty)
        
        self._save_providers(providers)
        
        return {
            "provider_id": provider_id,
            "old_score": old_rating,
            "new_score": provider["rating"],
            "score_delta": round(provider["rating"] - old_rating, 4),
            "new_on_time": round(provider["on_time_score"], 4),
            "new_risk_score": round(provider["risk_score"], 4),
            "reason": f"Rating update (+{rating}) and dispute/lateness adjustments applied."
        }

    def forecast_demand(self, service_type: str, sector: str, day_of_week: str) -> Dict:
        # Heuristic-based forecasting
        demand_level = "medium"
        if day_of_week.lower() in ["saturday", "sunday"]:
            demand_level = "surge"
        elif sector.upper() in ["G-13", "F-7", "I-8"]:
            demand_level = "high"
            
        return {
            "service_type": service_type,
            "sector": sector,
            "demand_level": demand_level,
            "slots_recommended": ["09:00", "11:00", "14:00"]
        }

    def _load_providers(self) -> List[Dict]:
        with open(self.providers_path, "r") as f:
            return json.load(f)

    def _save_providers(self, providers: List[Dict]):
        with open(self.providers_path, "w") as f:
            json.dump(providers, f, indent=2)
