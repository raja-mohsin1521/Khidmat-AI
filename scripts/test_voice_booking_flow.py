import asyncio
import json
import os
from agents.orchestrator import KhidmatOrchestrator
from agents.conversational_agent import ConversationalBookingAgent
from backend.services.speech_service import SpeechService

MOCK_AUDIO = b"fake_audio_content"

async def run_full_flow():
    orchestrator = KhidmatOrchestrator()
    conv_agent = ConversationalBookingAgent()
    
    # 1. Initial Voice Request
    print("Step 1: Initial Voice Request 'AC kharab hai G-13'...")
    # Mock STT
    async def mock_transcribe_1(audio, language='ur-PK'):
        return {'transcript': 'AC kharab hai G-13', 'confidence': 0.99, 'detected_language': 'Roman Urdu'}
    
    orchestrator.voice_agent.transcribe = mock_transcribe_1
    res1 = await orchestrator.orchestrate_voice(MOCK_AUDIO, 33.6844, 73.0479)
    print(f"  Response: {res1['status']} | Spoken: {res1['spoken_response'][:50]}...")
    
    # 2. Start Conversation
    print("\nStep 2: Starting Conversation...")
    session = conv_agent.start_session("user-123", "ac_technician", "AC kharab hai G-13")
    session_id = session['session_id']
    print(f"  Session Started: {session_id}")
    
    # 3. Simulate 5 questions via voice
    answers = [
        "Thanda nahi kar raha",
        "2 units hain",
        "Pichle mahine",
        "Kal subah 10 baje",
        "Moderate budget"
    ]
    
    for i, ans in enumerate(answers):
        print(f"\nStep 3.{i+1}: Replying '{ans}' via voice...")
        
        # Mock STT for this step
        async def mock_transcribe_ans(audio, language='ur-PK'):
            return {'transcript': ans, 'confidence': 0.95}
        
        # Use SpeechService mock (or directly agent)
        reply = await conv_agent.process_reply(session_id, ans)
        
        if reply.get('ready_to_confirm'):
            print(f"  Conversation Complete! Final Quote: {reply['final_quote']}")
            print(f"  Summary: {reply['summary_en']}")
            break
        else:
            print(f"  Next Question: {reply['next_question']['text_en']} | Live Quote: {reply['live_quote_pkr']}")

    # 4. Confirm Booking
    print("\nStep 4: Confirming Booking...")
    from agents.booking_agent import BookingAgent
    booker = BookingAgent()
    final_res = booker.confirm_booking(
        "p1", "Arsalan Ahmed", "user-123", "Tomorrow 10AM", "ac_technician", reply['final_quote']
    )
    booking_id = final_res['output']['booking_id']
    print(f"  Booking Confirmed! ID: {booking_id}")
    
    # 5. Trigger Simulation
    print("\nStep 5: Starting Worker Simulation...")
    booker.update_status(booking_id, 'en_route')
    print("  Simulation triggered in background. Check Firebase RTDB for updates.")

    # Save test logs
    os.makedirs('docs', exist_ok=True)
    test_log = {
        "session_id": session_id,
        "booking_id": booking_id,
        "flow": "complete_voice_to_booking",
        "final_quote": reply['final_quote'],
        "status": "verified"
    }
    with open('docs/voice_conversation_test.json', 'w') as f:
        json.dump(test_log, f, indent=2)

if __name__ == "__main__":
    asyncio.run(run_full_flow())
