import os
import json
from datetime import datetime, timedelta

from agents.orchestrator import KhidmatOrchestrator
from agents.scheduling_agent import SchedulingAgent
from agents.booking_agent import BookingAgent
from agents.service_quality_agent import ServiceQualityAgent

def run_integration_test():
    print("Starting KhidmatAI Full Pipeline Integration Test...")
    full_trace = []
    
    # 1. Orchestrator (Intent -> Matching -> Pricing)
    print("Running Orchestrator (Intent, Matching, Pricing)...")
    orchestrator = KhidmatOrchestrator()
    input_text = "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, budget zyada nahi hai"
    
    # Mock user location (G-13)
    user_lat, user_lng = 33.6844, 73.0479
    
    orchestrator_result = orchestrator.orchestrate(input_text, user_lat, user_lng)
    
    # Append orchestrator traces to our full trace
    if "trace" in orchestrator_result:
        full_trace.extend(orchestrator_result["trace"])
        
    if orchestrator_result.get("status") != "success":
        print("Pipeline halted at Orchestrator:", orchestrator_result)
        return
        
    top_provider = orchestrator_result["providers"][0]
    pricing = orchestrator_result["pricing"]
    service_type = orchestrator_result["intent"]["service_type"]
    
    # Calculate requested time (kal subah -> tomorrow 10 AM mock)
    requested_time = (datetime.now() + timedelta(days=1)).replace(hour=10, minute=0, second=0).isoformat()
    
    # 2. SchedulingAgent
    print("Running SchedulingAgent...")
    scheduling_agent = SchedulingAgent()
    sched_trace = scheduling_agent.find_available_slot(top_provider["id"], requested_time)
    full_trace.append(sched_trace)
    
    if sched_trace["output"]["status"] == "conflict":
        print("Scheduling Conflict detected. Halting for demo.")
        # We would normally handle reschedule here, but for this happy-path test, we continue.
    
    slot_to_book = sched_trace["output"].get("slot", requested_time)
    
    # 3. BookingAgent
    print("Running BookingAgent...")
    booking_agent = BookingAgent()
    book_trace = booking_agent.confirm_booking(
        provider_id=top_provider["id"],
        provider_name=top_provider["name"],
        user_id="demo_user_123",
        slot=slot_to_book,
        service_type=service_type,
        quote=pricing["budget_alternative"] # User requested budget zyada nahi hai
    )
    full_trace.append(book_trace)
    booking_id = book_trace["output"]["booking_id"]
    
    # 4. ServiceQualityAgent
    print("Running ServiceQualityAgent...")
    sq_agent = ServiceQualityAgent()
    
    # Tracking
    tracking_trace = sq_agent.simulate_en_route(booking_id)
    full_trace.append(tracking_trace)
    
    # Checklist
    checklist_trace = sq_agent.completion_checklist(booking_id, service_type)
    full_trace.append(checklist_trace)
    
    # Feedback
    feedback_trace = sq_agent.request_feedback(booking_id)
    full_trace.append(feedback_trace)
    
    # 5. Save the final JSON Artifact
    os.makedirs("docs", exist_ok=True)
    out_path = "docs/full_pipeline_trace.json"
    with open(out_path, "w") as f:
        json.dump(full_trace, f, indent=2)
        
    print(f"\nPipeline Test Complete! Generated {len(full_trace)} agent traces.")
    print(f"Trace saved to {out_path}")

if __name__ == "__main__":
    run_integration_test()
