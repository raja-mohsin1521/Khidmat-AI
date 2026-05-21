import sys
import os
import json

# Ensure project root is in path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from agents.orchestrator import KhidmatOrchestrator
from agents.dispute_agent import DisputeAgent
from agents.reputation_agent import ReputationAgent
from agents.matching_agent import MatchingAgent

def run_final_stress_tests():
    orchestrator = KhidmatOrchestrator()
    disputer = DisputeAgent()
    reputation = ReputationAgent()
    
    results = []

    print("\n=== SCENARIO 3: NLP Ambiguity & Low Confidence ===")
    noisy_inputs = [
        "What is the weather?", # Out of domain
        "need help", # Ambiguous
        "my thing is broken" # Ambiguous
    ]
    
    for text in noisy_inputs:
        res = orchestrator.orchestrate(text, 33.6844, 73.0479)
        status = "PASS" if res["status"] == "clarification_needed" or res.get("intent", {}).get("confidence_score", 1.0) < 0.70 else "FAIL"
        results.append({
            "scenario": "3: NLP Ambiguity",
            "input": text,
            "expected": "Clarification or Low Confidence",
            "actual": res["status"],
            "pass_fail": status
        })
        print(f"Input: {text} | Result: {res['status']} | {status}")

    print("\n=== SCENARIO 4: Recency vs Rating Ranking ===")
    # Find two providers to compare
    matcher = MatchingAgent()
    # Mocking a "Rusty" high-rated provider in the pool
    providers = matcher._load_providers()
    
    # Provider A: 4.8 Rating, 30% Cancel, 85 days old
    p_rusty = providers[0].copy()
    p_rusty["name"] = "Rusty Pro"
    p_rusty["rating"] = 4.8
    p_rusty["cancellation_rate"] = 0.30
    p_rusty["review_recency_days"] = 85
    p_rusty["on_time_score"] = 0.50
    
    # Provider B: 4.2 Rating, 5% Cancel, 3 days old
    p_fresh = providers[1].copy()
    p_fresh["name"] = "Fresh Pro"
    p_fresh["service_type"] = p_rusty["service_type"] # FORCE SAME TYPE
    p_fresh["rating"] = 4.2
    p_fresh["cancellation_rate"] = 0.05
    p_fresh["review_recency_days"] = 3
    p_fresh["on_time_score"] = 0.95
    
    # Temporarily inject them into matcher
    matcher.providers = [p_rusty, p_fresh]
    matches = matcher.match(p_rusty["service_type"], 33.6844, 73.0479)
    
    for m in matches:
        print(f"Provider: {m['name']} | Score: {m['composite_score']}")
    
    top_name = matches[0]["name"]
    status = "PASS" if top_name == "Fresh Pro" else "FAIL"
    results.append({
        "scenario": "4: Recency vs Rating",
        "input": "High Rating (Risky) vs Med Rating (Reliable)",
        "expected": "Fresh Pro (Reliable) ranked #1",
        "actual": f"Top: {top_name}",
        "pass_fail": status
    })
    print(f"Top Provider: {top_name} | {status}")

    print("\n=== SCENARIO 5: Trust Chain (Dispute -> Reputation -> Matching) ===")
    # 1. Start with a clean slate
    matcher.providers = matcher._load_providers()
    target_p = matcher.providers[0]
    print(f"Initial State: {target_p['name']} | Rating: {target_p['rating']} | Risk: {target_p['risk_score']}")
    
    # 2. Raise a dispute
    print("Raising quality complaint dispute...")
    dispute_res = disputer.raise_dispute("MOCK-BOK-123", "quality_complaint", "Very bad service")
    
    # 3. Update Reputation
    print("Updating reputation with penalty...")
    rep_res = reputation.update_after_service(target_p["id"], 1.0, dispute_penalty=0.20)
    print(f"Updated State: New Rating: {rep_res['new_score']} | New Risk: {rep_res['new_risk_score']}")
    
    # 4. Verify Matching Deprioritization
    matches_after = matcher.match(target_p["service_type"], 33.6844, 73.0479)
    # Check if target_p is still #1 (unlikely with a 1.0 rating and 0.20 penalty)
    top_after = matches_after[0]["id"]
    status = "PASS" if top_after != target_p["id"] else "FAIL"
    
    results.append({
        "scenario": "5: Trust Chain",
        "input": "Quality Dispute for Top Provider",
        "expected": "Provider deprioritized in next match",
        "actual": f"Provider rank dropped: {top_after != target_p['id']}",
        "pass_fail": status
    })
    print(f"Provider Deprioritized: {top_after != target_p['id']} | {status}")

    # Write artifact
    with open("docs/stress_test_results.md", "w") as f:
        f.write("# KhidmatAI Stress Test Results\n\n")
        f.write("| Scenario | Input | Expected Behavior | Actual Behavior | Pass/Fail |\n")
        f.write("|----------|-------|-------------------|-----------------|-----------|\n")
        for r in results:
            f.write(f"| {r['scenario']} | {r['input']} | {r['expected']} | {r['actual']} | {r['pass_fail']} |\n")

    print("\nFinal results saved to docs/stress_test_results.md")

if __name__ == "__main__":
    run_final_stress_tests()
