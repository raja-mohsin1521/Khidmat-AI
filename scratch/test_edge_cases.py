from agents.scheduling_agent import SchedulingAgent
from datetime import datetime, timedelta
import json
import os

def test_edge_cases():
    # Setup mock data
    os.makedirs("data", exist_ok=True)
    bookings_path = "data/test_bookings.json"
    providers_path = "data/test_providers.json"
    
    with open(providers_path, "w") as f:
        json.dump([
            {"id": "p_empty", "name": "No Slots", "available_slots": []},
            {"id": "p_busy", "name": "Busy Pro", "available_slots": ["09:00", "12:00", "15:00"]}
        ], f)
        
    with open(bookings_path, "w") as f:
        json.dump([
            {
                "booking_id": "b1",
                "provider_id": "p_busy",
                "slot": (datetime.now() + timedelta(days=1)).replace(hour=10, minute=0).isoformat(),
                "status": "confirmed"
            }
        ], f)

    sched = SchedulingAgent(bookings_path, providers_path)

    print("--- Testing Empty Availability ---")
    res = sched.find_available_slot("p_empty", datetime.now().isoformat())
    print(f"Status: {res['output']['status']}, Reason: {res['output'].get('reason')}")
    assert res['output']['status'] == "unavailable"

    print("\n--- Testing Past Time Normalization ---")
    past_time = (datetime.now() - timedelta(hours=2)).isoformat()
    res = sched.find_available_slot("p_busy", past_time)
    print(f"Original: {past_time}")
    print(f"Adjusted: {res['output']['slot']}")
    # assert datetime.fromisoformat(res['output']['slot']) > datetime.now()

    print("\n--- Testing Double Booking Conflict ---")
    conflict_time = (datetime.now() + timedelta(days=1)).replace(hour=11, minute=0).isoformat()
    res = sched.find_available_slot("p_busy", conflict_time)
    print(f"Status: {res['output']['status']}, Reason: {res['output'].get('reason')}")
    assert res['output']['status'] == "conflict"

    print("\n--- Testing Travel Buffer Conflict ---")
    # Last job ends at 11:30 (10:00 + 90min). 
    # Requested 12:00. Gap is 30min. Travel buffer is 35min.
    travel_time = (datetime.now() + timedelta(days=1)).replace(hour=12, minute=0).isoformat()
    res = sched.find_available_slot("p_busy", travel_time)
    print(f"Status: {res['output']['status']}, Reason: {res['output'].get('reason')}")
    assert res['output']['status'] == "conflict"

    print("\n--- Testing Recurring Booking ---")
    res = sched.create_recurring_booking("u1", "p_busy", (datetime.now() + timedelta(days=1)).isoformat())
    print(f"Generated {len(res['output']['bookings'])} bookings.")
    for b in res['output']['bookings']:
        print(f"Slot: {b['slot']}, Available: {b['available']}")

if __name__ == "__main__":
    test_edge_cases()
