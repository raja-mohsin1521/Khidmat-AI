# Khidmat Ai — Judge Reading Guide

Welcome to Khidmat Ai! We built a complex multi-agent orchestration platform that moves beyond simple LLM chatbots to deliver autonomous, intelligent home service matching in Pakistan. 

Use this guide to navigate the repository and evaluate the project efficiently.

## Start here (5 minutes)
1. Watch demo video: [link]
2. Open web dashboard: [deployed URL]
3. Install APK: [download link]

---

## Evaluate Antigravity Integration (20%)
To see how our 11-agent pipeline makes complex autonomous decisions without human intervention:
→ **Read**: `docs/antigravity_traces/complete_11_agent_trace.json`
→ **Read**: `docs/antigravity_trace_showcase.md`

## Evaluate Matching Quality (25%)
To understand the advantage of our NLP-driven matching over standard SQL-based distance queries:
→ **Read**: `docs/baseline_comparison.md`
→ **Run**: `POST /orchestrate` with the AC repair scenario

## Evaluate Multilingual Robustness (15%)
To test the system's ability to handle Roman Urdu and highly colloquial Pakistani syntax:
→ **Read**: `docs/nlp_confidence_report.md`
→ **Run**: `tests/test_nlp.py` (50 test cases)

## Evaluate Scheduling/Pricing/Workflow (15%)
To observe dynamic pricing multipliers and conflict resolution handling:
→ **Read**: `docs/stress_traces/scenario_1-5_trace.json`
→ **Run**: `POST /lifecycle` with each event type

## Evaluate Dispute/Reliability/Scale (15%)
To review how the system handles autonomous complaints, provider blacklisting, and system scaling:
→ **Read**: `docs/robustness_evidence.md`
→ **Watch**: Dispute Simulation in the demo video.
→ **Check**: `agents/dispute_agent.py` for automated resolution logic.

## Evaluate Innovation & Provider Fairness (10%)
To see how Antigravity ensures a healthy ecosystem for workers:
→ **Read**: `agents/provider_optimizer.py` for workload balancing and fair earnings.
→ **View**: Provider dashboard stats on mobile.

## Evaluate Innovation/UX (10%)
To experience the frictionless user interface we built on top of the agentic layer:
→ **Try** voice search in web dashboard
→ **Complete** a conversational booking on mobile
→ **Check** loyalty card on profile screen
