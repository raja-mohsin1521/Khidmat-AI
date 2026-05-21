# Finalizing KhidmatAI Web Dashboard & Demo Prep (Day 4)

## User Review Required
Please review this implementation plan. It outlines the massive structural and UI changes requested for the final demo prep. 

## Proposed Changes

### Task 1: Demo Mode (Auto-Pilot)
#### [MODIFY] `web/src/app/page.tsx`
- Replace the existing `runDemo` stub with a state-machine based sequence:
  - **0s:** Typewriter animation of `"AC bilkul kaam nahi kar raha..."` (40ms per char).
  - **3s:** Auto-submit, `IntentAgent` trace appears, language badge shown.
  - **5s:** `MatchingAgent` trace, Map updates with 3 animated markers.
  - **7s:** `PricingAgent` trace, provider cards animate in.
  - **9s:** Auto-click Provider 1, open sidebar.
  - **11s:** Auto-open `BookingModal`, highlight slot, animate price.
  - **13s:** Auto-confirm, show success & SMS toast.
  - **16s-26s:** Transition to Stress Scenario 2, then Scenario 5.
- Add "Demo Mode" button in the header.

#### [NEW] `docs/demo_mode_timeline.md`
- Document the 11-step timeline.

### Task 2: Trace Viewer Overhaul
#### [MODIFY] `web/src/components/TraceViewer.tsx`
- Implement a 3-tab layout: `Live Trace`, `Full JSON`, `Decision Summary`.
- **Full JSON Tab:** Syntax-highlighted raw JSON with Copy and Download (Blob) functionality.
- **Decision Summary Tab:** Map over traces to generate simple English sentences.
- Add "Share Trace" button: encodes trace array to base64, pushes to URL hash/query, and copies to clipboard.
- Add "Pipeline Health: 6/6 agents operational" indicator in header.

### Task 3: Responsive Layout
#### [MODIFY] `web/src/app/page.tsx`
- Implement Tailwind breakpoints:
  - `<768px` (Mobile): Column layout (Input -> Map -> Providers). TraceViewer becomes a fixed bottom sheet or full-screen modal.
  - `768px-1024px` (Tablet): 2-panel layout (Left: Input+Providers, Right: Map). TraceViewer acts as a bottom drawer.
  - `>1024px` (Desktop): Existing 3-panel layout (Left: Input+Providers, Mid: Map, Right: TraceViewer).

### Task 4: Final UI Quality Pass
#### [MODIFY] `web/src/app/page.tsx`
- Update Header: Add KhidmatAI logo (Urdu 'خدمت' + 'AI').
- Update Footer: Add `"Built for AI Seekho Hackathon 2026 | Powered by Google Antigravity + Gemini"`.
- Update Map Markers: Change numbered pins to dynamic SVG letters (`A` for AC, `P` for Plumber, `E` for Electrician).
- Update Input: Add `onKeyDown` for Enter-to-submit.
- Add example query chips below the input box.

### Task 5: Demo Video Prep
#### [NEW] `demo/seed_state.json`
- Create a hardcoded JSON representation of the final, successful booking state to allow instant loading of the dashboard mid-flow.

#### [NEW] `demo/RECORDING_CHECKLIST.md`
- Document the pre-recording checklist, window size (1440x900), and the 6-step recording order.

## Verification Plan
1. Start `npm run dev` and test responsiveness using Chrome DevTools (iPhone 14 width - 375px).
2. Click "Demo Mode" and verify all timings (0s to 26s) execute automatically without user interaction.
3. Verify the Trace Viewer tabs work and JSON downloads correctly.
4. Verify `seed_state.json` structure matches the dashboard's expected state.
