# Khidmat Ai Submission Checklist

| criterion | weight | status | evidence location |
|-----------|--------|--------|-------------------|
| **Novelty & Creativity** | 20% | ✅ | `docs/antigravity_trace_showcase.md` (Agentic conversational matching) |
| **Agentic Reasoning** | 25% | ✅ | `docs/antigravity_traces/complete_11_agent_trace.json` |
| **Conversational Voice** | 15% | ✅ | `backend/services/speech_service.py` & `docs/nlp_confidence_report.md` |
| **UX & Design Aesthetics**| 10% | ✅ | `mobile/src/screens/` (TrackingScreen, ProfileScreen, etc.) |
| **Reliability & Tests** | 15% | ✅ | `tests/test_integration.py` (30/30 Pass Rate) |
| **Completeness & Polish**| 15% | ✅ | `docs/baseline_comparison.md` & `README.md` |

## Remaining Items (Day 8 - Deployment & Submission)
- [ ] ❌ **Final video recording on physical device**
  - **Owner**: QA Team
  - **Day 8 Fix Plan**: Record screen capture navigating through the Voice flow and Tracking flow on an iOS device.
- [ ] ❌ **Deployment to production (Vertex AI Endpoints + Cloud Run)**
  - **Owner**: DevOps Team
  - **Day 8 Fix Plan**: Push container to Artifact Registry and deploy FastAPI service to Cloud Run; configure `.env` with live Firebase keys.
- [ ] ❌ **Submission form cleanup**
  - **Owner**: Product Lead
  - **Day 8 Fix Plan**: Review all links, verify APK download link, and finalize Devpost submission fields.
