# KhidmatAI Web Dashboard - Demo Mode Timeline

This document outlines the exact chronological flow of the automated `Demo Mode` in the web dashboard. This script is hardcoded to run seamlessly, allowing judges to observe the "Antigravity Orchestrator" in action without relying on live API calls that might trigger rate limits.

| Step | Time | Action | Visuals & Traces |
|------|------|--------|------------------|
| **1** | 0s - 3s | **Typewriter Input** | `"AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye"` types out at 40ms per character to simulate a real user. |
| **2** | 3s | **Auto-Submit** | Search fires. TraceViewer activates `IntentAgent`. Reasoning: *Detected AC repair request in G-13 with high urgency.* |
| **3** | 5s | **Matching** | `MatchingAgent` trace streams. The central map populates with 3 animated SVG markers (`A`) in the G-13 sector. Provider 1 receives a pulsing green ring. |
| **4** | 7s | **Pricing & Ranking** | `PricingAgent` trace streams. Generated quote: PKR 1,530. The left panel populates with 3 provider cards showing their rating, reliability, and distance. |
| **5** | 9s | **Provider Selection** | The system automatically clicks Provider 1 (Ali Raza). The `ProviderSidebar` slides open, detailing the 7-factor score breakdown. |
| **6** | 11s | **Booking Modal** | `BookingModal` auto-opens. The 10:00 AM slot is selected. The price breakdown UI appears, displaying the base price and the urgency multiplier. |
| **7** | 13s | **Confirmation** | Confirm button is clicked. Success animation fires. A green SMS toast appears: `"Booking KHI-1234 confirmed. SMS sent to user."` |
| **8** | 16s | **Transition** | An alert toast appears: `"Now watch what happens when things go wrong..."` |
| **9** | 18s | **Stress Scenario 2** | The dashboard instantly resets and runs the *Provider Cancellation* scenario. `SchedulingAgent` reschedules, `MatchingAgent` finds a replacement, map updates. |
| **10** | 22s | **Stress Scenario 5** | The dashboard runs the *Dispute Raised* scenario. `BookingAgent` marks a no-show, `DisputeAgent` auto-resolves with a full refund and provider penalty. |
| **11** | 26s | **Demo End** | Final message toast: `"Every decision transparent. Every action traceable. Powered by Antigravity."` Demo state rests. |
