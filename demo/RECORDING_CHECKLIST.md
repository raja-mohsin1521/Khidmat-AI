# KhidmatAI - Day 5 Recording Checklist

This checklist ensures that the raw footage for the final submission video is flawless, perfectly framed, and captures all required judge criteria without technical hiccups.

## 1. Pre-Recording Environment Setup

### Servers & Apps
- [ ] Backend FastAPI running (`uvicorn main:app --reload --port 8000`)
- [ ] Frontend Next.js running (`npm run dev` on port 3000)
- [ ] Expo Mobile App open and refreshed in Expo Go (physical phone or simulator)

### Browser Configuration
- [ ] Browser window resized exactly to **1440 × 900** (for consistent 16:10 framing).
- [ ] Browser zoom level set to **100%**.
- [ ] OS Dark Mode turned **OFF** (Light mode colors render better on video compression).
- [ ] All desktop notifications (Slack, Discord, OS) muted / **Do Not Disturb** ON.

### Tabs to Pre-load
1. `http://localhost:3000` (Main Dashboard)
2. `http://localhost:3000/provider` (Provider View)
3. `http://localhost:8000/docs` (FastAPI Swagger for backend proof)

### Hardware & Software
- [ ] Screen recorder (OBS / QuickTime) set to capture the exact browser window (not full screen, to hide bookmarks/OS bar).
- [ ] Microphone tested and levels checked.
- [ ] `DEMO_SCRIPT.md` open on a secondary monitor or printed out.

## 2. Dry-Run Validation
- [ ] Click "Demo Mode" and watch it run end-to-end (26 seconds) at least twice.
- [ ] Verify the Trace Viewer "Full JSON" tab populates correctly.
- [ ] Verify mobile app navigation works and edge case screens load.

## 3. Recording Order (Shot List)

Record these as continuous takes. You can edit them together later.

1. **Shot 1 (60s):** The Automated Demo Flow
   - Hit Record. Click "Demo Mode". Let the 26-second script run. Let it sit for 5 seconds at the end. Stop recording.
2. **Shot 2 (90s):** Manual Walkthrough
   - Refresh page. Type a query manually. Click through the Trace Viewer tabs. Show the "Decision Summary". Click "Share Trace". 
3. **Shot 3 (60s):** Mobile App Flow
   - Record the phone screen. Speak a query. Show the empty state placeholder, then the provider list, then the dispute screen.
4. **Shot 4 (30s):** Architecture & Code Proof
   - Briefly switch to the FastAPI Swagger docs tab. Scroll through the endpoints to prove the backend is real. Show the VS Code folder structure briefly.
5. **Shot 5 (15s):** Closing
   - Static shot of the final `seed_state.json` dashboard with the "6/6 Agents Operational" badge visible.

## 4. Post-Recording
- Check video files for audio clipping or dropped frames.
- Assemble into the final 3-minute pitch.
