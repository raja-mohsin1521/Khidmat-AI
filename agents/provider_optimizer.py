import os
import json
import time
import random
from datetime import datetime
from typing import Dict, List

class ProviderOptimizer:
    def __init__(self, providers_path: str = "data/providers.json", bookings_path: str = "data/bookings.json"):
        self.providers_path = providers_path
        self.bookings_path = bookings_path

    def _load_providers(self) -> List[Dict]:
        if os.path.exists(self.providers_path):
            with open(self.providers_path, "r") as f:
                return json.load(f)
        return []

    def _load_bookings(self) -> List[Dict]:
        if os.path.exists(self.bookings_path):
            with open(self.bookings_path, "r") as f:
                return json.load(f)
        return []

    def balance_workload(self, date: str) -> Dict:
        start = time.time()
        providers = self._load_providers()
        bookings = self._load_bookings()
        
        # Calculate real workload for the date
        workload = {} # provider_id -> count
        for b in bookings:
            if b.get("slot", "").startswith(date) and b.get("status") != "cancelled":
                p_id = b["provider_id"]
                workload[p_id] = workload.get(p_id, 0) + 1
        
        overloaded = []
        underutilized = []
        
        for p in providers:
            count = workload.get(p["id"], 0)
            if count > 3:
                overloaded.append({"id": p["id"], "name": p["name"], "bookings": count, "sector": p["location"]})
            elif count == 0:
                underutilized.append({"id": p["id"], "name": p["name"], "bookings": count, "sector": p["location"]})
                
        reallocation = []
        for o in overloaded:
            # Suggest routing next requests to top underutilized provider in same sector
            target = next((u for u in underutilized if u["sector"] == o["sector"]), None)
            if target:
                reallocation.append({
                    "from_provider": o["name"],
                    "to_provider": target["name"],
                    "sector": o["sector"],
                    "reason": "Workload balancing (Threshold > 3 bookings exceeded)"
                })
        
        duration = int((time.time() - start) * 1000)
        
        return {
            "agent": "ProviderOptimizer",
            "action": "balance_workload",
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "output": {
                "overloaded": overloaded,
                "underutilized": underutilized,
                "reallocation_suggestions": reallocation
            }
        }

    def demand_forecast(self, sector: str, service_type: str, hour: int) -> Dict:
        start = time.time()
        bookings = self._load_bookings()
        
        # Calculate historical average for this hour/sector/service
        matches = [b for b in bookings if b.get("service_type") == service_type]
        # In a real app, we'd parse the hour from ISO format
        # For now, let's look at demand level
        
        is_surge = (9 <= hour <= 11) or (17 <= hour <= 19)
        demand_level = "surge" if is_surge else "medium"
        
        peak_hours = [9, 10, 11, 17, 18, 19]
        slots = [f"{hour}:00", f"{hour+1}:00"] if demand_level == "surge" else [f"{hour}:00", f"{hour+2}:00"]
            
        duration = int((time.time() - start) * 1000)
        
        return {
            "agent": "ProviderOptimizer",
            "action": "demand_forecast",
            "timestamp": datetime.now().isoformat(),
            "output": {
                "demand_level": demand_level,
                "peak_hours": peak_hours,
                "recommended_provider_slots": slots
            }
        }

    def fair_earning_check(self, provider_id: str, week_start_date: str) -> Dict:
        start = time.time()
        bookings = self._load_bookings()
        providers = self._load_providers()
        
        provider = next((p for p in providers if p["id"] == provider_id), None)
        if not provider:
            return {"status": "error", "message": "Provider not found"}
            
        service_type = provider["service_type"]
        
        # Calculate total earnings for the week
        provider_earnings = sum(b.get("quote", 0) for b in bookings if b["provider_id"] == provider_id and b.get("status") == "completed")
        
        # Calculate average for same service type
        all_service_providers = [p["id"] for p in providers if p["service_type"] == service_type]
        total_service_earnings = sum(b.get("quote", 0) for b in bookings if b["provider_id"] in all_service_providers and b.get("status") == "completed")
        avg_earning = total_service_earnings / len(all_service_providers) if all_service_providers else 0
        
        status = "optimal"
        recommendation = None
        
        if provider_earnings < (avg_earning * 0.70):
            status = "underutilized"
            recommendation = "Suggest 3 time slots with high demand (Priority Boost)"
        elif provider_earnings > (avg_earning * 1.50):
            status = "overloaded"
            recommendation = "Suggest declining next 2 requests (Throttling)"
            
        return {
            "agent": "ProviderOptimizer",
            "action": "fair_earning_check",
            "timestamp": datetime.now().isoformat(),
            "output": {
                "provider_earnings": round(provider_earnings, 2),
                "avg_service_earning": round(avg_earning, 2),
                "status": status,
                "recommendation": recommendation
            }
        }
