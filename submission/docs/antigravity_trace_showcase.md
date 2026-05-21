# Antigravity Agentic Reasoning Traces

This document showcases the AI Agentic reasoning capabilities of KhidmatAI across 5 key scenarios. These traces demonstrate how the system moves beyond simple heuristic rules to dynamic, contextual decision-making.

---

## 1. Contextual Intent Extraction & Fallback
**Scenario:** A user sends an ambiguous, low-context message.
**Input:** `"0300 G13 AC"`

### Agent Trace (IntentAgent)
```json
{
  "agent": "IntentAgent",
  "action": "parse_multilingual_request",
  "timestamp": "2026-05-12T19:22:10.123",
  "input_summary": "0300 G13 AC",
  "reasoning": "Detected partial service elements but missing core intent and action. Confidence is low.",
  "confidence": 0.55,
  "output": {
    "service_type": "ac_technician",
    "location": "G-13",
    "urgency": "medium",
    "clarification_needed": true,
    "clarification_question": "Kya aap G-13 mein AC technician chahte hain?"
  },
  "fallback_triggered": true,
  "fallback_reason": "Low confidence score (< 0.70) due to ambiguous numerical input."
}
```
**Why it matters:** A standard keyword matcher would just book an AC technician without confirming. The agent realizes the input is borderline and halts execution to ask for user clarification, preventing an erroneous booking.

---

## 2. Multi-Factor Provider Matching
**Scenario:** The user needs an AC technician. A highly rated provider is available, but they have a high risk score from recent disputes.
**Input:** Mapped Service Request -> `ac_technician` in `G-13`

### Agent Trace (MatchingAgent)
```json
{
  "agent": "MatchingAgent",
  "action": "score_providers",
  "timestamp": "2026-05-12T19:22:15.456",
  "reasoning": "Provider P-001 has 4.9 rating but a Risk Score of 0.85 due to 2 recent disputes. Provider P-005 has 4.5 rating but Risk Score 0.10. Prioritizing P-005 to ensure platform safety.",
  "selected_provider_id": "P-005",
  "rejected_providers": [
    {
      "id": "P-001",
      "reason": "Risk score threshold exceeded (0.85 > 0.60)"
    }
  ]
}
```
**Why it matters:** Non-agentic systems sort by rating or distance. This agent weighs the platform's internal risk metrics dynamically, sacrificing a slight rating advantage to protect the user from a potentially problematic provider.

---

## 3. Dynamic Complexity Pricing
**Scenario:** A user requests plumbing work, but specifies a severe leak spanning multiple rooms.
**Input:** `"Ghar mein paani ka masla hai, pipe leak ho rahi hai, kitchen aur bathroom dono band hain"`

### Agent Trace (ComplexityClassifier & PricingAgent)
```json
{
  "agent": "PricingAgent",
  "action": "calculate_dynamic_price",
  "timestamp": "2026-05-12T19:22:20.789",
  "reasoning": "Base rate for plumbing is Rs 1000. ComplexityAgent flagged request as 'High' complexity due to multiple locations (kitchen, bathroom). Applying 1.5x complexity multiplier.",
  "base_price": 1000,
  "complexity_multiplier": 1.5,
  "surge_multiplier": 1.0,
  "final_price": 1500,
  "currency": "PKR"
}
```
**Why it matters:** Static price books fail when scope changes. The agent reads the natural language, understands the scope is larger than a single tap fix, and adjusts the quote upfront, reducing on-site haggling between the user and provider.

---

## 4. Post-Service Reputation Cascade
**Scenario:** A job is completed successfully and the user rates it 5 stars.
**Input:** `{ "booking_id": "B-991", "rating": 5, "feedback": "Bohat acha kaam kiya" }`

### Agent Trace (ReputationAgent)
```json
{
  "agent": "ReputationAgent",
  "action": "update_provider_metrics",
  "timestamp": "2026-05-12T19:22:25.101",
  "reasoning": "Provider P-005 received a 5-star rating. Updating moving average. Zero disputes recorded. Lowering risk score by 5%.",
  "provider_id": "P-005",
  "previous_rating": 4.5,
  "new_rating": 4.55,
  "risk_score_delta": -0.05
}
```
**Why it matters:** The system is a continuous feedback loop. A successful job not only bumps the rating but actively lowers the invisible risk score, meaning this provider will rank higher in future `MatchingAgent` runs.

---

## 5. Intelligent Dispute Escalation
**Scenario:** A user is angry that the technician didn't show up and messages support in ALL CAPS.
**Input:** `"AC WALA ABHI TAK NAHI AAYA 2 GHANTE HO GAYE MERA PAISA WAPIS KARO"`

### Agent Trace (DisputeAgent)
```json
{
  "agent": "DisputeAgent",
  "action": "evaluate_dispute",
  "timestamp": "2026-05-12T19:22:30.222",
  "reasoning": "Detected high urgency and frustration. Complaint type: No-show. Refund requested. Escalating immediately to human review. Flagging provider P-005 for temporary suspension pending review.",
  "dispute_category": "provider_no_show",
  "urgency": "critical",
  "auto_resolution_possible": false,
  "action_taken": "human_escalation",
  "provider_penalty": "temporary_hold"
}
```
**Why it matters:** Instead of sending an automated "We will reply in 48 hours" email, the agent immediately halts the provider's ability to take new jobs and bumps the ticket to the top of the human queue, mitigating further damage to the platform's reputation.
