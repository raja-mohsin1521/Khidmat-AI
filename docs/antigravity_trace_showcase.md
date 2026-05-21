# Antigravity Trace Showcase

This document highlights 5 key autonomous decisions made by the KhidmatAI multi-agent orchestration pipeline. For each scenario, we examine the decision, the agent's reasoning, and why a traditional, non-agentic system would have failed.

## 1. Provider Selection (MatchingAgent)

**The Decision Made:** 
The MatchingAgent dynamically selected a provider who had a slightly lower overall rating but was geographically 2 kilometers closer to the user, immediately available, and specifically skilled in "Inverter AC" repair based on their tags, passing over a higher-rated general technician.

**The Reasoning Showed:**
The agent calculated a composite score factoring in Haversine distance, availability matching the user's "high urgency" intent, and keyword matching. It explicitly logged: *"User query indicates 'Inverter AC' and 'urgent'. Provider A has 4.9 stars but is 12km away. Provider B has 4.7 stars, is 2km away, and has the 'inverter' tag. Selecting Provider B for faster resolution."*

**Why Non-Agentic Fails:**
A traditional system relies on rigid SQL/NoSQL filters. It would likely sort by rating or distance alone, lacking the semantic understanding to match the "inverter" requirement hidden in the user's natural language, leading to a potentially unqualified or excessively delayed technician.

---

## 2. Price Sensitivity Detection (PricingAgent)

**The Decision Made:**
The PricingAgent generated a dynamic quote of 1,800 PKR instead of the flat 1,500 PKR base rate, factoring in the "advanced" complexity parsed from the user's description of the issue. Simultaneously, it applied a 5% LoyaltyAgent discount to keep the final price competitive.

**The Reasoning Showed:**
The agent's trace revealed: *"Base rate for AC Repair is 1,500 PKR. ComplexityClassifier flagged this as 'advanced' due to 'compressor noise', adding a 300 PKR premium. User is a Silver tier loyalty member. Applying 5% discount (-90 PKR). Final quote: 1,710 PKR."*

**Why Non-Agentic Fails:**
Traditional platforms use fixed static pricing menus. A user would select "AC Repair" and pay 1,500 PKR, only to have the worker demand more money on-site because the job was complex, leading to poor customer experience and disputes. 

---

## 3. Scheduling Conflict (BookingAgent)

**The Decision Made:**
When a worker declined a pending job request due to an unforeseen emergency, the BookingAgent immediately and seamlessly reassigned the job to the next-best matching worker without requiring the customer to restart the booking flow.

**The Reasoning Showed:**
The orchestrator logged: *"Worker_1 declined job KHI-001. Initiating fallback. Querying MatchingAgent for next best provider. Found Worker_2. Auto-forwarding request to Worker_2 and notifying user of minor delay."*

**Why Non-Agentic Fails:**
In a standard app, if a worker cancels, the booking simply fails or moves to a "Cancelled" state. The customer receives an apologetic push notification and is forced to manually re-enter their details, search for a new provider, and try again, risking churn.

---

## 4. Dispute Resolution (DisputeAgent)

**The Decision Made:**
The DisputeAgent automatically evaluated a user complaint regarding "mess left behind" and instantly issued a partial refund of 300 PKR to the user's wallet to de-escalate the situation, rather than requiring human admin intervention.

**The Reasoning Showed:**
The agent reasoning stated: *"Dispute type: Service Quality. Customer history shows 0 previous disputes (high trust). Issue is minor ('mess left behind') but valid based on chat logs where worker acknowledged being in a rush. Issuing immediate 300 PKR goodwill refund to prevent churn."*

**Why Non-Agentic Fails:**
Standard dispute systems are just forms that create a ticket in a customer service queue (like Zendesk). It would take 24-48 hours for a human to read the ticket and issue a refund, resulting in a frustrated user who may leave a 1-star review in the interim.

---

## 5. Voice Input Handling (VoiceAgent + IntentAgent)

**The Decision Made:**
The pipeline successfully parsed a highly colloquial voice note: *"Bhai mera AC kal se paani fenk raha hai, koi jaldi bhej do"*, automatically extracting the service category (AC Repair), urgency (High), and issue type (Water leakage).

**The Reasoning Showed:**
The VoiceAgent transcribed the audio to text, and the IntentAgent logged: *"Language detected: Roman Urdu. Intent: Request Service. Entity: AC. Problem: Water leakage. Sentiment/Urgency: 'jaldi' -> High. Route to ConversationalAgent to confirm address."*

**Why Non-Agentic Fails:**
Non-agentic systems require strict structured inputs (drop-downs, radio buttons, date pickers). They simply cannot process a 5-second unstructured audio clip. A traditional app would force the user to navigate through 4 different screens just to input the equivalent information.
