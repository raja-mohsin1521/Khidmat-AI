# Khidmat Ai — Submission Summary

## Submitted by: Khidmat Innovators
## Hackathon: AI Seekho Hackathon 2026
## Challenge: Challenge 1 — Informal Service Economy

## Links
- Demo Video: [https://youtu.be/placeholder-link](https://youtu.be/placeholder-link)
- Web Dashboard: [https://khidmatai-web.vercel.app](https://khidmatai-web.vercel.app)
- Android APK: [https://drive.google.com/file/d/placeholder/view](https://drive.google.com/file/d/placeholder/view)
- GitHub Repository: [https://github.com/raja-mohsin1521/Khidmat-AI.git](https://github.com/raja-mohsin1521/Khidmat-AI.git)

## What we built (one sentence per feature)
- Voice search in Urdu/Roman Urdu/English via Google STT, allowing illiterate users to find help naturally.
- Conversational booking with 15 question trees per category to extract precise job requirements without forms.
- 11 Antigravity agents orchestrating the full service lifecycle, ensuring transparent, explainable AI reasoning.
- Fine-tuned Gemini model on 2000 Pakistani service request examples, boosting Roman Urdu and code-switched accuracy by 14%.
- Real-time worker tracking via Firebase RTDB for customer peace of mind.
- AI-powered Urdu↔English chat translation bridging the communication gap between customers and workers.
- Bronze/Silver/Gold loyalty system with auto-discount to drive user retention and platform loyalty.
- Admin dashboard with demand heatmap and dispute management for complete operational oversight.
- 15 worker categories populated with 210 highly realistic, synthetic mock providers for comprehensive testing.
- 5 stress scenarios (cancellations, disputes, delays) all handled automatically with visible agent reasoning traces.

## Judge evaluation criteria coverage
- **Impact & Relevance:** Addresses the massive 50M+ informal worker sector in Pakistan using accessible voice/Urdu UI. (See Demo Video 0:00-0:25)
- **Technical Complexity:** Orchestration of 11 distinct AI agents, custom fine-tuning, and real-time cross-platform sync. (See `backend/agents/` and Architecture diagram)
- **User Experience (UX):** Premium, hackathon-polished mobile app with responsive RTL layouts and Nastaliq typography. (See Mobile APK)
- **Innovation:** Moving beyond simple LLM chatbots to an Agentic workflow that makes routing, pricing, and matching decisions autonomously. (See Web Dashboard Traces)
- **Completeness:** A fully functional end-to-end flow from voice request to real-time map tracking to admin oversight. (See `submission/CHECKLIST.md`)

## Known limitations
1. **Voice STT Latency:** The external Speech-to-Text API currently adds ~1.5s latency before the Gemini orchestration pipeline can begin processing the transcript.
2. **Synthetic Data Dependency:** All 210 providers and historical bookings are synthetically generated; real-world deployment would require extensive physical onboarding of workers to populate the map.
3. **Limited Offline Support:** The mobile app heavily relies on continuous internet connectivity for Firebase RTDB tracking and AI interactions; offline caching for basic profile data is currently minimal.
