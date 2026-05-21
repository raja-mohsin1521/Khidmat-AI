import sys
import os
import asyncio

# Ensure project root is in path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from agents.conversational_agent import ConversationalBookingAgent
from agents.conversation_trees import CONVERSATION_TREES

agent = ConversationalBookingAgent()

async def test_all_15_conversation_trees():
    categories = list(CONVERSATION_TREES.keys())
    print(f"Validating {len(categories)} conversation trees...")
    
    results = []
    
    for category in categories:
        try:
            print(f"\nTesting Category: {category}")
            tree = CONVERSATION_TREES[category]
            
            # 1. Structural Validation
            for q in tree:
                assert 'text_ur' in q, f"Missing Urdu text in {q['id']}"
                assert 'text_en' in q, f"Missing English text in {q['id']}"
                assert 'input_type' in q, f"Missing input_type in {q['id']}"
                assert q['input_type'] in ['choice', 'text', 'number', 'time', 'yesno'], f"Invalid input_type: {q['input_type']}"
                assert 'impacts' in q, f"Missing impacts in {q['id']}"

            # 2. Simulation
            session = agent.start_session('test_user', category, f'{category} chahiye')
            session_id = session['session_id']
            assert session['first_question'] is not None
            assert session['total_steps'] == len(tree)
            
            print(f"  Session started. Steps: {session['total_steps']}")

            for i in range(session['total_steps']):
                # Simple mock reply
                reply = await agent.process_reply(session_id, "option_1")
                assert reply is not None
                
                if i < session['total_steps'] - 1:
                    assert 'next_question' in reply, f"Failed at step {i+1}"
                    print(f"  Step {i+1} OK. Live Quote: {reply['live_quote_pkr']}")
                else:
                    assert reply.get('ready_to_confirm') == True, f"Failed completion at step {i+1}"
                    assert 'summary_en' in reply
                    print(f"  Final Step OK. Ready to confirm. Summary length: {len(reply['summary_en'])}")

            results.append({"category": category, "status": "PASS"})
            
        except Exception as e:
            print(f"  [FAIL] {category}: {e}")
            results.append({"category": category, "status": "FAIL", "error": str(e)})

    passed = len([r for r in results if r['status'] == "PASS"])
    print(f"\n{'='*60}")
    print(f"Conversational Validation: {passed}/{len(categories)} PASSED")
    print(f"{'='*60}")
    
    return results

if __name__ == "__main__":
    asyncio.run(test_all_15_conversation_trees())
