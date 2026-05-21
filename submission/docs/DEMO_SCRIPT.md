# KhidmatAI — Demo Video Script
**Duration**: 3:30–4:00 minutes  
**Format**: Screen recording + phone recording + narration (Urdu/English mix)

---

## [0:00–0:30] THE PROBLEM

**Screen**: Animated text on dark background  
**Visual**: Split screen — chaotic WhatsApp messages on left, clean KhidmatAI UI on right

**Narration** (English):
> "Pakistan has 50 million informal service workers. AC technicians, plumbers, electricians. But finding the right one still means texting 10 people on WhatsApp, waiting hours, getting ghosted."

**Show**: WhatsApp mock with "Bhai kya available ho?" × 6 unanswered messages  

**Narration**:
> "KhidmatAI changes that — one message, in any language, and our AI agents handle the rest."

**Transition**: KhidmatAI logo fades in with tagline: *"Agentic. Transparent. Fair."*

---

## [0:30–1:30] CORE FLOW — THE AI MAGIC

**Screen**: Web dashboard at `localhost:3000`

**Action**: Type in the search box:  
`"AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, budget zyada nahi hai"`

**Narration**:
> "Watch — Roman Urdu, mixed language, typed just like a WhatsApp message."

**Pause** on language badge appearing: `🇵🇰 Roman Urdu Detected | Confidence: 0.91`

**Visual**: Trace Viewer on the right — agents stream in one by one with 700ms delays:
1. `IntentAgent` → "ac_technician detected in G-13. Urgency: medium"  
2. `MatchingAgent` → "Evaluated 120 providers. Selected top 3 by composite score."  
3. `PricingAgent` → "Dynamic quote generated: PKR 1,530 (standard), PKR 900 (budget)"

**Narration** (point at trace viewer):
> "Every agent's reasoning is fully visible. This is what we call Antigravity Transparency — no black boxes."

**Visual**: Map — 3 provider pins appear with pulse animation. Pin #1 (green) pulses.

**Narration**:
> "Notice Provider A is ranked #1 even though Provider B has a slightly higher rating. Why? Provider B has a 38% cancellation rate. Our MatchingAgent caught that."

**Point at**: Score breakdown sidebar for Provider #1 — all 7 factor bars visible

---

## [1:30–2:30] BOOKING + PRICING TRANSPARENCY

**Screen**: Click on Provider #1 — sidebar slides open

**Visual**: 7-factor score breakdown bars animate in for:
- Rating: 4.8 ★
- Reliability: 96% (highlighted green)
- On-time: 94%
- Distance: 2.3 km (highlighted)
- Review Recency: 3 days
- Experience: 10 years
- Risk Score: Low

**Narration**:
> "Every ranking factor is visible. Providers can't game the system — it's 7 signals, not 1."

**Action**: Click "Book This Provider" → Booking modal opens

**Visual**: Price breakdown card shows:
- Base Rate: 1,200 PKR
- Distance: 115 PKR  
- Urgency Surcharge: 120 PKR (10% for medium urgency)
- **Total: 1,435 PKR**

**Action**: Toggle "Budget Alternative" switch  
**Visual**: Price drops to 1,076 PKR. Note: "Basic diagnostic only, no parts replacement"

**Action**: Select "10:00 AM" slot → Click "Confirm Booking"

**Visual**: Booking confirmation:
- Booking ID: `KHI-20260512-6213`
- Toast notification: "SMS sent to Muhammad Ali"
- SMS preview: *"Muhammad Ali kal 10:00 AM par aayega ✓"*

---

## [2:30–3:30] STRESS TESTS — WHAT NON-AGENTIC SYSTEMS CAN'T DO

**Screen**: Click **"Demo Mode (5 Scenarios)"** button in the sidebar

**Narration**:
> "This is where KhidmatAI separates itself. Let's run 5 edge cases that would crash a basic system."

**Visual**: Progress bar advances through 5 scenarios automatically. For each:

**Scenario 1 — No Providers**:
- Trace: `fallback_triggered: true` — "Searching adjacent sectors G-13, G-11"
- Map: Adjacent sector providers appear
- **Caption**: *"Never shows a dead end"*

**Scenario 2 — Provider Cancels**:
- Trace: `SchedulingAgent → auto-reschedule` fires
- New provider found instantly
- **Caption**: *"Zero downtime recovery"*

**Scenario 3 — Ambiguous Input**:  
- Input: "kuch theek karna hai ghar mein"
- Trace: `confidence: 0.31` — pipeline halts
- Returns: "Could you specify — AC, plumber, electrician?"
- **Caption**: *"Safe-fail: never guesses wrong"*

**Scenario 4 — Double Booking**:
- Trace: `SchedulingAgent` detects ±120 min buffer conflict
- 3 alternative slots suggested
- **Caption**: *"Conflict detection built-in"*

**Scenario 5 — Dispute + Auto Refund**:
- Trace: `BookingAgent → no_show → DisputeAgent → full_refund`
- **Caption**: *"Automated justice, not forms"*

---

## [3:30–4:00] MOBILE + CLOSE

**Screen**: Phone recording (Expo app)

**Narration**:
> "The same intelligence on mobile — same Urdu, same agents, same transparency."

**Show** (30 seconds):
1. `HomeScreen` — same Urdu query typed
2. `ProvidersScreen` — ranked list appears  
3. `TrackingScreen` — status timeline animates: Confirmed → En Route → Arrived
4. `FeedbackScreen` — 5-star tap, stars animate → Score update: `4.8 → 4.9 ⬆`

**Narration**:
> "Every decision is transparent. Every agent's reasoning is logged. Every outcome is fair."

**End Card** (5 seconds):
```
KhidmatAI
Team Name: [Team Name]
GitHub: github.com/[username]/khidmat-ai
Powered by Google Gemini + Antigravity
```

---

## NARRATION NOTES

- Speak at a natural, conversational pace — not too fast
- Urdu phrases should be spoken authentically, not translated
- Pause 0.5s before each trace appears in the viewer — let the judges read it
- When showing Demo Mode, **do not** click anything — let it run automatically
- The final 10 seconds: just let the trace JSON scroll in the viewer silently

## TECHNICAL CHECKLIST BEFORE RECORDING

- [ ] Backend `python backend/main.py` running from `/khidmat-ai`
- [ ] Frontend `npm run dev` running at `localhost:3000`
- [ ] Browser zoom at 100%, fullscreen
- [ ] Phone connected and Expo running (if including mobile segment)
- [ ] Screen recording software active before starting Demo Mode
- [ ] Dark mode off (light background looks better on video)
