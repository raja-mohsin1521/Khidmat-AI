import json
import os
import random
import time
from datetime import datetime
from typing import Dict, List

class BookingAgent:
    def __init__(self, bookings_path: str = "data/bookings.json", receipts_dir: str = "data/receipts"):
        self.bookings_path = bookings_path
        self.receipts_dir = receipts_dir
        self._ensure_data_exists()

    def _ensure_data_exists(self):
        os.makedirs(self.receipts_dir, exist_ok=True)
        if not os.path.exists(self.bookings_path):
            with open(self.bookings_path, "w") as f:
                json.dump([], f)

    def confirm_booking(self, provider_id: str, provider_name: str, user_id: str, slot: str, service_type: str, quote: float) -> Dict:
        start = time.time()
        booking_id = f"KHI-{datetime.now().strftime('%Y%m%d')}-{random.randint(1000, 9999)}"
        
        booking = {
            "booking_id": booking_id,
            "provider_id": provider_id,
            "provider_name": provider_name,
            "user_id": user_id,
            "slot": slot,
            "service_type": service_type,
            "quote": quote,
            "status": "confirmed",
            "timestamp": datetime.now().isoformat()
        }
        
        # Persist Booking
        with open(self.bookings_path, "r") as f:
            bookings = json.load(f)
        bookings.append(booking)
        with open(self.bookings_path, "w") as f:
            json.dump(bookings, f, indent=2)
            
        # Simulate Notifications
        print(f"[SMS] To User {user_id}: Booking {booking_id} confirmed for {service_type} on {slot}.")
        print(f"[WhatsApp] To Provider {provider_name}: New job {booking_id} assigned for {slot}.")
        
        # Generate Receipt
        receipt = {
            "booking_id": booking_id,
            "date": datetime.now().isoformat(),
            "customer": user_id,
            "service": service_type,
            "provider": provider_name,
            "amount_pkr": quote,
            "tax": round(quote * 0.05, 2),
            "total": round(quote * 1.05, 2)
        }
        receipt_path = os.path.join(self.receipts_dir, f"{booking_id}.json")
        with open(receipt_path, "w") as f:
            json.dump(receipt, f, indent=2)
            
        duration = int((time.time() - start) * 1000)
        
        return {
            "agent": "BookingAgent",
            "action": "confirm_booking",
            "timestamp": datetime.now().isoformat(),
            "duration_ms": duration,
            "input_summary": f"Booking {service_type} with {provider_name} at {slot}",
            "reasoning": f"Persisted booking {booking_id} and generated receipt for PKR {quote}.",
            "confidence": 1.0,
            "output": booking,
            "fallback_triggered": False,
            "fallback_reason": None
        }

    def update_status(self, booking_id: str, status: str) -> Dict:
        with open(self.bookings_path, "r") as f:
            bookings = json.load(f)
            
        for b in bookings:
            if b["booking_id"] == booking_id:
                b["status"] = status
                if status == 'en_route':
                    from backend.services.simulation_service import start_simulation
                    # Default Islamabad coordinates for demo
                    start_simulation(booking_id, 33.6844, 73.0479)
                break
        
        with open(self.bookings_path, "w") as f:
            json.dump(bookings, f, indent=2)
            
        return {"booking_id": booking_id, "new_status": status}

    def handle_no_show(self, booking_id: str) -> Dict:
        # Trigger dispute and penalize
        res = self.update_status(booking_id, "no_show")
        print(f"[ALERT] No-show reported for {booking_id}. Deducting provider reliability score.")
        return res
