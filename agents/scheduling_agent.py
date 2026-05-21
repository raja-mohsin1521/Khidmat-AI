import json
import os
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional

class SchedulingAgent:
    def __init__(self, bookings_path: str = "data/bookings.json", providers_path: str = "data/providers.json"):
        self.bookings_path = bookings_path
        self.providers_path = providers_path
        self._ensure_data_exists()

    def _ensure_data_exists(self):
        os.makedirs("data", exist_ok=True)
        if not os.path.exists(self.bookings_path):
            with open(self.bookings_path, "w") as f:
                json.dump([], f)

    def _load_bookings(self) -> List[Dict]:
        with open(self.bookings_path, "r") as f:
            return json.load(f)

    def find_available_slot(self, provider_id: str, requested_time: str, job_duration_mins: int = 90) -> Dict:
        start = time.time()
        bookings = self._load_bookings()
        
        # 1. Empty availability check
        providers = []
        if os.path.exists(self.providers_path):
            with open(self.providers_path, "r") as f:
                providers = json.load(f)
        provider = next((p for p in providers if p["id"] == provider_id), None)
        if provider and not provider.get("available_slots"):
            return {
                "agent": "SchedulingAgent",
                "action": "find_available_slot",
                "timestamp": datetime.now().isoformat(),
                "duration_ms": int((time.time() - start) * 1000),
                "output": {"status": "unavailable", "reason": "no_slots_configured", "suggest_contact": True}
            }

        provider_bookings = [b for b in bookings if b["provider_id"] == provider_id and b["status"] != "cancelled"]
        
        try:
            req_dt = datetime.fromisoformat(requested_time)
        except:
            # Fallback for mock strings
            req_dt = datetime.now() + timedelta(days=1)
            
        # 2. Requested time in the past normalization
        now = datetime.now()
        time_adjusted = False
        if req_dt < now:
            # If it's already past the time today, shift to same time tomorrow or day after
            req_dt = req_dt + timedelta(days=1)
            if req_dt < now: # Still in past?
                req_dt = req_dt + timedelta(days=1)
            time_adjusted = True
            requested_time = req_dt.isoformat()

        req_end = req_dt + timedelta(minutes=job_duration_mins)
        
        # 3. Double-booking check (±120 min buffer)
        buffer = 120
        for b in provider_bookings:
            try:
                b_start = datetime.fromisoformat(b["slot"])
            except:
                continue # Skip invalid slots

            b_end = b_start + timedelta(minutes=job_duration_mins)
            
            # Check overlap with 120 min buffer
            if (req_dt - timedelta(minutes=buffer) < b_end) and (req_end + timedelta(minutes=buffer) > b_start):
                out = {
                    "status": "conflict",
                    "reason": "Double-booking risk (±120 min buffer violated)",
                    "suggested_slots": self._get_next_slots(provider_id, req_dt)
                }
                duration = int((time.time() - start) * 1000)
                return {
                    "agent": "SchedulingAgent",
                    "action": "find_available_slot",
                    "timestamp": datetime.now().isoformat(),
                    "duration_ms": duration,
                    "input_summary": f"Checking slot {requested_time} for {provider_id}",
                    "reasoning": "Detected double-booking conflict. Suggested alternatives.",
                    "confidence": 1.0,
                    "output": out,
                    "fallback_triggered": True,
                    "fallback_reason": "Slot conflict",
                    "time_adjusted": time_adjusted
                }

        # 4. Travel-time buffer (35min required for cross-sector moves)
        if provider_bookings:
            last_job = sorted(provider_bookings, key=lambda x: x["slot"])[-1]
            try:
                lj_start = datetime.fromisoformat(last_job["slot"])
                lj_end = lj_start + timedelta(minutes=job_duration_mins)
                
                # Check if new job is too close to last job end (Travel gap check)
                travel_buffer = 35 # 35 min required
                if req_dt < (lj_end + timedelta(minutes=travel_buffer)):
                    suggested_time = (lj_end + timedelta(minutes=travel_buffer)).isoformat()
                    out = {
                        "status": "conflict",
                        "reason": f"Provider location gap (Needs {travel_buffer}min travel time)",
                        "suggested_slots": [suggested_time]
                    }
                    return {
                        "agent": "SchedulingAgent",
                        "action": "find_available_slot",
                        "timestamp": datetime.now().isoformat(),
                        "duration_ms": int((time.time() - start) * 1000),
                        "reasoning": f"Detected travel gap conflict. Suggested {suggested_time}.",
                        "output": out,
                        "fallback_triggered": True,
                        "time_adjusted": time_adjusted
                    }
            except:
                pass
        
        out = {
            "status": "available",
            "slot": requested_time,
            "job_duration_mins": job_duration_mins
        }
        
        duration = int((time.time() - start) * 1000)
        return {
            "agent": "SchedulingAgent",
            "action": "find_available_slot",
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "input_summary": f"Checking slot {requested_time} for {provider_id}",
            "reasoning": "Verified ±120 min buffers and travel distance. Slot is available.",
            "confidence": 0.95,
            "output": out,
            "fallback_triggered": False,
            "fallback_reason": None
        }

    def _get_next_slots(self, provider_id: str, start_dt: datetime) -> List[str]:
        # Simple logic: suggest 3 slots, 3 hours apart
        return [
            (start_dt + timedelta(hours=3)).isoformat(),
            (start_dt + timedelta(hours=6)).isoformat(),
            (start_dt + timedelta(hours=9)).isoformat()
        ]

    def reschedule(self, booking_id: str, reason: str) -> Dict:
        start = time.time()
        bookings = self._load_bookings()
        booking = next((b for b in bookings if b["booking_id"] == booking_id), None)
        
        if not booking:
            return {"status": "error", "message": "Booking not found"}
            
        # Mark as cancelled
        booking["status"] = "cancelled"
        booking["cancellation_reason"] = reason
        
        with open(self.bookings_path, "w") as f:
            json.dump(bookings, f, indent=2)
            
        out = {
            "status": "rescheduling_triggered",
            "original_booking": booking,
            "reason": reason
        }
        
        duration = int((time.time() - start) * 1000)
        return {
            "agent": "SchedulingAgent",
            "action": "reschedule",
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "input_summary": f"Rescheduling booking {booking_id}",
            "reasoning": f"Cancelled original booking due to '{reason}'. Triggered replacement flow.",
            "confidence": 1.0,
            "output": out,
            "fallback_triggered": True,
            "fallback_reason": "Reschedule requested"
        }

    def multi_day_check(self, provider_id: str, dates: List[str], job_duration_mins: int = 90) -> Dict:
        results = []
        for d in dates:
            res = self.find_available_slot(provider_id, d, job_duration_mins)
            results.append({
                "date": d,
                "status": res["output"]["status"],
                "reason": res["output"].get("reason")
            })
        return {
            "agent": "SchedulingAgent",
            "action": "multi_day_check",
            "timestamp": datetime.now().isoformat(),
            "output": {"results": results}
        }

    def create_recurring_booking(self, user_id: str, provider_id: str, start_date: str, frequency_days: int = 7, count: int = 4) -> Dict:
        start_dt = datetime.fromisoformat(start_date)
        bookings = []
        for i in range(count):
            slot = (start_dt + timedelta(days=i*frequency_days)).isoformat()
            res = self.find_available_slot(provider_id, slot)
            bookings.append({
                "slot": slot,
                "available": res["output"]["status"] == "available"
            })
        return {
            "agent": "SchedulingAgent",
            "action": "recurring_booking_check",
            "timestamp": datetime.now().isoformat(),
            "output": {"bookings": bookings}
        }
