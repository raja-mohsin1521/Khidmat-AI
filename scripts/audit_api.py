import requests
import json
import time
import sys

# Ensure UTF-8 output if possible, otherwise skip emojis
BASE_URL = "http://localhost:8000"

def audit_endpoint(method, path, data=None):
    url = f"{BASE_URL}{path}"
    start = time.time()
    try:
        if method == "GET":
            res = requests.get(url)
        else:
            res = requests.post(url, json=data)
        duration = (time.time() - start) * 1000
        status = "SUCCESS" if res.status_code == 200 else "FAILED"
        print(f"{method} {path} | Status: {status} ({res.status_code}) | Latency: {duration:.1f}ms")
        if res.status_code != 200:
            print(f"  Error: {res.text}")
        return res.json() if res.status_code == 200 else None
    except Exception as e:
        print(f"{method} {path} | Status: FAILED (Exception) | Error: {str(e)}")
        return None

print("--- KHIDMATAI API AUDIT ---")
audit_endpoint("GET", "/health")
audit_endpoint("POST", "/parse", {"query": "AC theek karwana hai tomorrow morning"})
orchestrate_res = audit_endpoint("POST", "/orchestrate", {
  "user_input": "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, budget zyada nahi hai",
  "user_lat": 33.6844,
  "user_lng": 73.0479
})

if orchestrate_res:
    print("\nVerifying /orchestrate response fields:")
    missing = []
    # Check top-level
    for f in ["service_type", "location", "urgency", "confidence_score", "providers", "trace", "pricing", "booking"]:
        if f not in orchestrate_res: missing.append(f)
    
    if "providers" in orchestrate_res and len(orchestrate_res["providers"]) > 0:
        p = orchestrate_res["providers"][0]
        for f in ["composite_score", "score_breakdown", "why_chosen"]:
            if f not in p: missing.append(f"provider.{f}")
            
    if "pricing" in orchestrate_res and orchestrate_res["pricing"]:
        pr = orchestrate_res["pricing"]
        for f in ["standard_quote", "budget_alternative", "breakdown"]:
            if f not in pr: missing.append(f"pricing.{f}")
            
    if "booking" in orchestrate_res and orchestrate_res["booking"]:
        if "booking_id" not in orchestrate_res["booking"]: missing.append("booking.booking_id")

    if not missing:
        print("  SUCCESS: All required fields present.")
    else:
        print(f"  FAILED: Missing fields: {', '.join(missing)}")

audit_endpoint("POST", "/book", {
    "provider_id": "p1",
    "provider_name": "Muhammad Ali",
    "user_id": "test_user",
    "slot": "10:00 AM",
    "service_type": "ac_technician",
    "quote": 1500
})
audit_endpoint("POST", "/feedback", {
    "booking_id": "KHI-20260512-TEST",
    "provider_id": "p1",
    "rating": 5,
    "comment": "Excellent work!"
})
audit_endpoint("POST", "/dispute", {
    "booking_id": "KHI-20260512-TEST",
    "dispute_type": "no_show",
    "details": "Provider did not arrive"
})
# Fixed /providers call
audit_endpoint("GET", "/providers?service_type=ac_technician&lat=33.6844&lng=73.0479")
