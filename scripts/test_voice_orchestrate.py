import asyncio
import json
import os
import sys
from agents.orchestrator import KhidmatOrchestrator

# Mock audio bytes for testing
MOCK_AUDIO = b"fake_audio_content"

TEST_CASES = [
    {"input": "AC kharab hai G-13", "note": "clean short Roman Urdu"},
    {"input": "Mujhe kal subah plumber chahiye F-7 mein pipe leak hai", "note": "complete Urdu"},
    {"input": "Electrician needed urgently in I-8", "note": "English"},
    {"input": "koi bhejo", "note": "vague (should trigger clarification)"},
    {"input": "AC bilkul kaam nahi kar raha budget kam hai G-13 kal subah", "note": "full scenario"},
    {"input": "Gaaadi start nahi ho rahi mechanic chahiye E-11", "note": "mechanic category"},
    {"input": "bache ko tutor chahiye maths ke liye F-10", "note": "tutor category"},
    {"input": "nurse chahiye ghar par burhay waalid ke liye", "note": "nurse category"},
    {"input": "safai wala chahiye office ki deep cleaning G-9", "note": "cleaner"},
    {"input": "maali chahiye lawn ke liye weekly", "note": "gardener"}
]

async def run_tests():
    orchestrator = KhidmatOrchestrator()
    all_traces = []

    print(f"Starting Voice Orchestration Accuracy Test ({len(TEST_CASES)} cases)...")
    
    for i, case in enumerate(TEST_CASES):
        print(f"Test {i+1}: {case['input']} ({case['note']})")
        
        # Override VoiceAgent.transcribe to return the test input
        # This simulates speech-to-text accuracy perfectly for the test
        async def mock_transcribe(audio_bytes, language_hint='ur-PK'):
            return {
                'transcript': case['input'],
                'confidence': 0.98,
                'detected_language': 'ur-PK',
                'duration_seconds': 3.5
            }
        
        orchestrator.voice_agent.transcribe = mock_transcribe
        
        try:
            result = await orchestrator.orchestrate_voice(MOCK_AUDIO, 33.6844, 73.0479)
            
            test_record = {
                "test_id": i + 1,
                "input_text": case['input'],
                "status": result.get('status'),
                "model_used": result['trace'][1]['output'].get('model_used'),
                "transcript": result.get('transcript'),
                "spoken_response": result.get('spoken_response'),
                "trace": result.get('trace')
            }
            all_traces.append(test_record)
            print(f"  Result: {result.get('status')} | Model: {test_record['model_used']}")
            
        except Exception as e:
            print(f"  Error: {e}")

    # Save results
    os.makedirs('docs', exist_ok=True)
    with open('docs/voice_test_traces.json', 'w') as f:
        json.dump(all_traces, f, indent=2)
    
    print("\nTests complete. Results saved to docs/voice_test_traces.json")

if __name__ == "__main__":
    asyncio.run(run_tests())
