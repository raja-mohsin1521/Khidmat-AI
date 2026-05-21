# KhidmatAI Web UI/UX Overhaul (Day 6)

Building a premium, magazine-quality dashboard with voice orchestration, category-intelligent filtering, and a full-screen conversational booking experience.

## User Review Required

> [!IMPORTANT]
> The `BookingModal` will be replaced/upgraded to a `ConversationalBookingModal`. This will change the booking flow from a static form to a multi-step AI-guided conversation.

## Proposed Changes

### Core Dashboard Overhaul

#### [MODIFY] [page.tsx](file:///e:/Compitition/khidmat-ai/web/src/app/page.tsx)
- Implement a voice-enhanced search bar with Web Speech API integration.
- Add horizontal category chips for 15 categories with animation on selection.
- Update the layout to handle filtered map markers and provider lists.
- Integrate the new `ConversationalBookingModal`.

### New & Upgraded Components

#### [NEW] [ConversationalBookingModal.tsx](file:///e:/Compitition/khidmat-ai/web/src/components/ConversationalBookingModal.tsx)
- Full-screen overlay with a dual-pane layout.
- Left pane: Service info, live price card with count-up animation, and progress bar.
- Right pane: Chat-like interface with AI robot avatar, user bubbles, typing indicators, and answer chips.
- Integrated voice input for conversational replies.

#### [MODIFY] [TraceViewer.tsx](file:///e:/Compitition/khidmat-ai/web/src/components/TraceViewer.tsx)
- Add a "Voice" tab.
- Implement waveform visualization (static/animated).
- Add transcript with confidence-based highlighting.
- Show detected language and STT -> Intent mapping.

### Styling & Assets

#### [MODIFY] [design-system.css](file:///e:/Compitition/khidmat-ai/web/styles/design-system.css)
- Add animations for pulse, waveform bars, and confetti.
- Define category colors for all 15 types.

#### [MODIFY] [components.css](file:///e:/Compitition/khidmat-ai/web/styles/components.css)
- Add styles for conversational bubbles, live price cards, and voice search elements.

## Verification Plan

### Automated Tests
- No automated tests requested, but I will perform manual verification of the UI flows.

### Manual Verification
- **Voice Search**: Test the mic button, verify "listening" states, transcript appearance, and auto-submit.
- **Category Filtering**: Click category chips, verify marker filtering on the map and provider list updates.
- **Conversational Booking**: Open modal, verify price count-up, chat bubbles, and final confetti animation.
- **Trace Viewer**: Verify the "Voice" tab content.
- **Screenshots**: Capture the 6 requested states and save to `docs/web_day6_screenshots/`.
