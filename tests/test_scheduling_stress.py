import sys
import os
import json
import time
from datetime import datetime, timedelta

# Ensure project root is in path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from agents.orchestrator import KhidmatOrchestrator
from agents.scheduling_agent import SchedulingAgent
from agents.booking_agent import BookingAgent

def run_stress_tests():
    # Cleanup data before initialization
    if os.path.exists("data/bookings.json"):
        os.remove("data/bookings.json")
    if not os.path.exists("data"):
        os.makedirs("data")
    with open("data/bookings.json", "w") as f:
        json.dump([], f)

    orchestrator = KhidmatOrchestrator()
    scheduler = SchedulingAgent()
    booker = BookingAgent()
    
    results = {"scenarios": []}

    print("\n=== SCENARIO 1: Double-Booking & Auto-Redirect ===")
    user1_input = "AC theek karwana hai G-13 mein kal subah 10 baje"
    user2_input = "Need AC repair in G-13 at 10:30 AM tomorrow"
    
    # Mocking tomorrow's date
    tomorrow = (datetime.now() + timedelta(days=1)).replace(hour=10, minute=0, second=0, microsecond=0)
    slot1 = tomorrow.isoformat()
    slot2 = (tomorrow + timedelta(minutes=30)).isoformat()
    
    # 1. User 1 Books Mohammad Haris (Top provider)
    print("User 1 requesting top provider at 10:00 AM...")
    res1 = orchestrator.orchestrate(user1_input, 33.6844, 73.0479)
    top_p = res1["providers"][0]
    
    booking1 = booker.confirm_booking(
        top_p["id"], top_p["name"], "user_123", slot1, "ac_technician", res1["pricing"]["standard_quote"]
    )
    print(f"Booking 1 Confirmed: {booking1['booking_id']}")
    
    # 2. User 2 Requests same provider at 10:30 AM (Overlap)
    print("\nUser 2 requesting same provider at 10:30 AM...")
    # Check availability first
    avail = scheduler.find_available_slot(top_p["id"], slot2)
    
    scenario1_data = {
        "name": "Double-Booking Prevention",
        "booking1": booking1,
        "booking2_attempt": avail
    }
    
    if avail["status"] == "conflict":
        print(f"CONFLICT DETECTED: {avail['reason']}")
        print(f"Redirecting User 2 to next best provider...")
        # Auto-redirect to 2nd provider from orchestrator results
        next_p = res1["providers"][1]
        booking2 = booker.confirm_booking(
            next_p["id"], next_p["name"], "user_456", slot2, "ac_technician", res1["pricing"]["standard_quote"]
        )
        print(f"Booking 2 Auto-Redirected & Confirmed: {booking2['booking_id']} (Provider: {next_p['name']})")
        scenario1_data["booking2_redirect"] = booking2
    
    results["scenarios"].append(scenario1_data)

    print("\n=== SCENARIO 2: Provider Cancellation & Auto-Reassignment ===")
    # 1. Provider of Booking 1 cancels
    print(f"Provider {booking1['provider_name']} cancels booking {booking1['booking_id']}...")
    cancel_res = scheduler.reschedule(booking1["booking_id"], "Family emergency")
    
    # 2. System auto-finds next provider for User 1
    print("System searching for replacement...")
    # Get providers for the original request
    res_alt = orchestrator.orchestrate(user1_input, 33.6844, 73.0479)
    # Skip the original provider (Mohammad Haris)
    alt_p = next(p for p in res_alt["providers"] if p["id"] != booking1["provider_id"])
    
    booking1_v2 = booker.confirm_booking(
        alt_p["id"], alt_p["name"], booking1["user_id"], booking1["slot"], booking1["service_type"], res_alt["pricing"]["standard_quote"]
    )
    print(f"User 1 Re-assigned to {alt_p['name']}. New Booking: {booking1_v2['booking_id']}")
    
    results["scenarios"].append({
        "name": "Auto-Reassignment on Cancellation",
        "cancellation": cancel_res,
        "new_booking": booking1_v2
    })

    # Save results
    os.makedirs("docs", exist_ok=True)
    with open("docs/scheduling_stress_test_results.json", "w") as f:
        json.dump(results, f, indent=2)
    print(f"\nResults saved to docs/scheduling_stress_test_results.json")

if __name__ == "__main__":
    run_stress_tests()
