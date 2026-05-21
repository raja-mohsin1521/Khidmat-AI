import os
import json
from agents.pricing_agent import PricingAgent

def run_tests():
    agent = PricingAgent()
    
    # 10 Test Cases:
    # provider mock
    provider = {
        "hourly_rate_pkr": 1000.0,
        "distance_km": 5.0  # 250 PKR distance cost
    }
    
    cases = [
        # 1. Basic, No Surge, No Loyalty
        {"req": {"urgency": "low", "job_complexity": "basic", "demand_level": "low"}, "hour": 14, "weekend": False, "util": 0.5, "loyalty": 0},
        # 2. High Urgency, No Surge
        {"req": {"urgency": "high", "job_complexity": "basic", "demand_level": "low"}, "hour": 14, "weekend": False, "util": 0.5, "loyalty": 0},
        # 3. Complex Job, Medium Urgency
        {"req": {"urgency": "medium", "job_complexity": "complex", "demand_level": "low"}, "hour": 14, "weekend": False, "util": 0.5, "loyalty": 0},
        # 4. Peak Hour Surge
        {"req": {"urgency": "low", "job_complexity": "basic", "demand_level": "low"}, "hour": 10, "weekend": False, "util": 0.5, "loyalty": 0},
        # 5. Weekend Surge
        {"req": {"urgency": "low", "job_complexity": "basic", "demand_level": "low"}, "hour": 14, "weekend": True, "util": 0.5, "loyalty": 0},
        # 6. High Utilization Surge
        {"req": {"urgency": "low", "job_complexity": "basic", "demand_level": "low"}, "hour": 14, "weekend": False, "util": 0.9, "loyalty": 0},
        # 7. Max Surge (Peak + Weekend + Util) -> should take max (0.20 from util)
        {"req": {"urgency": "low", "job_complexity": "basic", "demand_level": "low"}, "hour": 18, "weekend": True, "util": 0.9, "loyalty": 0},
        # 8. High Demand Adjustment
        {"req": {"urgency": "low", "job_complexity": "basic", "demand_level": "high"}, "hour": 14, "weekend": False, "util": 0.5, "loyalty": 0},
        # 9. Loyalty Discount
        {"req": {"urgency": "low", "job_complexity": "basic", "demand_level": "low"}, "hour": 14, "weekend": False, "util": 0.5, "loyalty": 5},
        # 10. The "Everything Everywhere All At Once" Job
        {"req": {"urgency": "high", "job_complexity": "complex", "demand_level": "high"}, "hour": 18, "weekend": True, "util": 0.9, "loyalty": 3},
    ]
    
    results = []
    
    for i, case in enumerate(cases):
        quote = agent.generate_quote(
            provider=provider,
            request=case["req"],
            user_prior_bookings=case["loyalty"],
            current_hour=case["hour"],
            is_weekend=case["weekend"],
            sector_utilization=case["util"]
        )
        
        bd = quote["breakdown"]
        
        # Calculate sum of all additive components
        calc_subtotal = bd["base_rate"] + bd["distance_cost"] + bd["urgency_surcharge"] + bd["complexity_charge"] + bd["surge_charge"] + bd["demand_adjustment"]
        
        # Calculate final total
        calc_total = calc_subtotal - bd["loyalty_discount"]
        
        # Asserts
        assert bd["subtotal"] == calc_subtotal, f"Case {i+1} Failed: Subtotal {bd['subtotal']} != {calc_subtotal}"
        assert bd["total"] == calc_total, f"Case {i+1} Failed: Breakdown Total {bd['total']} != {calc_total}"
        assert quote["standard_quote"] == calc_total, f"Case {i+1} Failed: Standard Quote {quote['standard_quote']} != {calc_total}"
        
        results.append({
            "test_case_id": i + 1,
            "inputs": case,
            "output": quote,
            "passed": True
        })
        
    os.makedirs("docs", exist_ok=True)
    out_path = "docs/pricing_test_results.json"
    with open(out_path, "w") as f:
        json.dump(results, f, indent=2)
        
    print(f"All 10 Pricing Engine tests PASSED! Results saved to {out_path}")

if __name__ == "__main__":
    run_tests()
