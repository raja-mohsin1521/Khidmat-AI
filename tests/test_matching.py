import sys
import os

# Ensure project root is in path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from agents.matching_agent import MatchingAgent

def test_matching():
    agent = MatchingAgent()
    
    # Test case: AC Technician at G-13 coordinates
    user_lat, user_lng = 33.6638, 73.0135
    service = "ac_technician"
    
    print(f"Testing MatchingAgent for {service} at ({user_lat}, {user_lng})...")
    results = agent.match(service, user_lat, user_lng)
    
    print(f"Found {len(results)} matches.")
    if results:
        top = results[0]
        print(f"\nTop Match: {top['name']}")
        print(f"- Match Score: {top['match_score']}")
        print(f"- Distance: {top['distance_km']} km")
        print(f"- Rating: {top['rating']}")
        print(f"- On-Time Score: {top['on_time_score']}")
        
        # Verify if score is higher for closer/better providers
        for i, res in enumerate(results[:3]):
            print(f"#{i+1}: {res['name']} | Score: {res['match_score']} | Dist: {res['distance_km']}km")

if __name__ == "__main__":
    test_matching()
