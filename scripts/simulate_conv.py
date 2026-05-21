import requests
import json
import time

BASE_URL = "http://localhost:8000"

def simulate_conversation():
    print("--- Starting AC Technician Conversation Simulation ---")
    
    # 1. Start Session
    start_payload = {
        "customer_uid": "cust_123",
        "service_category": "ac_technician",
        "initial_text": "AC kharab hai, thanda nahi kar raha",
        "language": "ur"
    }
    r = requests.post(f"{BASE_URL}/conversation/start", json=start_payload)
    session = r.json()
    session_id = session['session_id']
    print(f"Session Started: {session_id}")
    print(f"Question 1: {session['first_question']['text_ur']}")

    answers = [
        "Thanda nahi kar raha", # q1
        "2",                   # q2
        "Pichle saal",          # q3
        "Kal subah 10 baje",    # q4
        "2000"                  # q5
    ]

    transcript = []
    
    for i, answer in enumerate(answers):
        print(f"\nUser Answer: {answer}")
        reply_payload = {
            "session_id": session_id,
            "answer": answer
        }
        r = requests.post(f"{BASE_URL}/conversation/reply", json=reply_payload)
        result = r.json()
        
        if 'ready_to_confirm' in result:
            print(f"Conversation Complete!")
            print(f"Summary: {result['summary_ur']}")
            print(f"Final Quote: {result['final_quote']} PKR")
            transcript.append({"step": i+1, "answer": answer, "result": result})
            break
        else:
            print(f"Next Question ({result['step_number']}): {result['next_question']['text_ur']}")
            print(f"Live Quote: {result['current_price_estimate']} PKR")
            transcript.append({"step": i+1, "answer": answer, "result": result})
            
            # Test 'back' navigation after q3
            if i == 2:
                print("\n--- Testing Navigation: BACK ---")
                nav_payload = {"session_id": session_id, "command": "back"}
                r_nav = requests.post(f"{BASE_URL}/conversation/navigate", json=nav_payload)
                print(f"Nav Response: {r_nav.json()['message']}")
                print(f"Back to Question: {r_nav.json()['question']['text_ur']}")
                
                # Re-answer q3
                print(f"Re-answering Question 3: {answer}")
                requests.post(f"{BASE_URL}/conversation/reply", json=reply_payload)

    # Save transcript
    with open("docs/sample_conversation_ac.json", "w") as f:
        json.dump(transcript, f, indent=2)
    print("\nTranscript saved to docs/sample_conversation_ac.json")

    # 2. Confirm Booking
    print("\n--- Confirming Booking ---")
    confirm_payload = {"session_id": session_id}
    r_confirm = requests.post(f"{BASE_URL}/conversation/confirm", json=confirm_payload)
    if r_confirm.status_code == 200 and 'status' in r_confirm.json():
        print(f"Booking Status: {r_confirm.json()['status']}")
    else:
        print(f"Booking Confirmation Failed or returned error: {r_confirm.json()}")

if __name__ == "__main__":
    simulate_conversation()
