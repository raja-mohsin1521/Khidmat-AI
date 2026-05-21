from agents.provider_optimizer import ProviderOptimizer
import json
import os

def test_optimizer():
    os.makedirs("data", exist_ok=True)
    providers_path = "data/test_providers_opt.json"
    bookings_path = "data/test_bookings_opt.json"
    
    with open(providers_path, "w") as f:
        json.dump([
            {"id": "p_over", "name": "Overloaded Ali", "location": "G-13", "service_type": "ac_technician"},
            {"id": "p_under", "name": "Underutilized Usman", "location": "G-13", "service_type": "ac_technician"}
        ], f)
        
    with open(bookings_path, "w") as f:
        json.dump([
            {"provider_id": "p_over", "slot": "2026-05-13T10:00", "status": "completed", "quote": 2000, "service_type": "ac_technician"},
            {"provider_id": "p_over", "slot": "2026-05-13T12:00", "status": "completed", "quote": 2000, "service_type": "ac_technician"},
            {"provider_id": "p_over", "slot": "2026-05-13T14:00", "status": "completed", "quote": 2000, "service_type": "ac_technician"},
            {"provider_id": "p_over", "slot": "2026-05-13T16:00", "status": "completed", "quote": 2000, "service_type": "ac_technician"}
        ], f)

    opt = ProviderOptimizer(providers_path, bookings_path)

    print("--- Testing Workload Balance ---")
    res = opt.balance_workload("2026-05-13")
    print(f"Overloaded: {len(res['output']['overloaded'])}")
    print(f"Suggestions: {len(res['output']['reallocation_suggestions'])}")
    assert len(res['output']['reallocation_suggestions']) > 0

    print("\n--- Testing Fair Earning Check ---")
    res = opt.fair_earning_check("p_under", "2026-W19")
    print(f"Status: {res['output']['status']}")
    print(f"Earnings: {res['output']['provider_earnings']}, Avg: {res['output']['avg_service_earning']}")
    assert res['output']['status'] == "underutilized"

if __name__ == "__main__":
    test_optimizer()
