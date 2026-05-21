# KhidmatAI — Full Agentic Enhancement Plan

## Goal
Upgrade KhidmatAI to meet all 10 hackathon requirements with Gemini-powered:
1. Dynamic cost prediction with natural language breakdown
2. Gemini-driven conversational booking (fixing the broken `/conversation/start` & `/conversation/reply`)
3. Full Antigravity reasoning traces visible in the UI for every agent step
4. All 10 system requirements covered end-to-end

---

## What's Already Working ✅
- NLP pipeline: keyword matcher → Gemini cascade
- `/orchestrate` → 8-agent trace (Intent, Match, Complexity, Optimizer, Loyalty, Pricing, Scheduling)
- Frontend showing live API providers
- Conversational modal with local 5-step fallback flow

## What Needs Fixing / Adding

### 1. Gemini-Powered Dynamic Pricing (PricingAgent)
**Problem:** `PricingAgent.generate_quote()` uses a static formula. No Gemini reasoning.  
**Fix:** After computing the static quote, call `gemini-1.5-flash` to:
- Generate a natural language price justification in Urdu/English
- Predict a confidence range (min/max estimate)
- Identify potential cost-savers
- Add this as `ai_reasoning` field in the quote response

**Files:** `agents/pricing_agent.py`

---

### 2. Fix Conversational Agent (Gemini-Powered)
**Problem:** `ConversationalBookingAgent` uses `gemini-2.0-flash-001` (quota exhausted) and `CONVERSATION_TREES` which only supports specific categories — any mapped API provider category like `electrician` fails with "Category not supported".  
**Fix:**
- Switch model to `gemini-1.5-flash`  
- Replace rigid `CONVERSATION_TREES` lookup with a **Gemini-generated dynamic conversation** — Gemini creates the questions based on `service_category` and `language`
- Make `start_session` and `process_reply` work without Firestore (use `_mock_store` only)
- Return proper `next_message`, `options`, `current_step`, `is_complete` fields

**Files:** `agents/conversational_agent.py`

---

### 3. Enhanced Orchestrator Traces (Antigravity Reasoning)
**Problem:** Trace entries are missing `timestamp` on some agents, and the reasoning strings are generic ("Checked workload").  
**Fix:** Add rich Gemini-generated reasoning to the `IntentAgent` trace entry showing:
- Why a service type was chosen
- Language detection result
- Confidence justification

**Files:** `agents/orchestrator.py`

---

### 4. Frontend: Show AI Reasoning in Booking Modal
**Problem:** The booking modal shows a static price (PKR 1,380) not the live API quote.  
**Fix (already partially done):** The `targetPrice` now reads `provider.pricing.standard_quote`. Ensure the conversational modal also shows the `ai_reasoning` breakdown from the pricing API.

---

## Proposed Changes

### Component: PricingAgent

#### [MODIFY] [pricing_agent.py](file:///e:/Compitition/khidmat-ai/agents/pricing_agent.py)
- Add `get_ai_reasoning(quote_data, language)` method using `gemini-1.5-flash`
- Generates: Urdu/English explanation, confidence range, cost-saving tips
- Graceful fallback if Gemini fails

---

### Component: ConversationalBookingAgent

#### [MODIFY] [conversational_agent.py](file:///e:/Compitition/khidmat-ai/agents/conversational_agent.py)
- Switch model to `gemini-1.5-flash`
- Replace `CONVERSATION_TREES` lookup with dynamic Gemini prompt:
  - `start_session` → Gemini generates first question + quick-reply options
  - `process_reply` → Gemini generates next question, tracks step, returns `is_complete: True` at step 5
- Pure in-memory session store (no Firestore dependency)
- Returns `next_message`, `options`, `current_step`, `total_steps`, `is_complete`

---

## Verification Plan

### Automated Tests
```bash
# Test 1: Pricing with AI reasoning
curl -X POST http://127.0.0.1:8000/orchestrate \
  -H "Content-Type: application/json" \
  -d '{"user_input":"pankha kharab h","user_lat":33.68,"user_lng":73.04}'
# Expected: providers[0].pricing has ai_reasoning field

# Test 2: Conversation start
curl -X POST http://127.0.0.1:8000/conversation/start \
  -H "Content-Type: application/json" \
  -d '{"customer_uid":"u1","service_category":"electrician","initial_text":"pankha kharab h","language":"ur"}'
# Expected: session_id, next_message in Urdu, options array

# Test 3: Conversation reply
# (use session_id from above)
```

### Manual Verification
- Open booking modal → send message → AI responds with next question
- Price breakdown shows Gemini reasoning text
