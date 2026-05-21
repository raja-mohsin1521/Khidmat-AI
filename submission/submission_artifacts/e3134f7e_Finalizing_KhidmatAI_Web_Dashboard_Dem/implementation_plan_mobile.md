# Mobile Reliability and Polish Implementation Plan

This plan focuses on hardening the mobile application against edge cases, implementing a multilingual UI system, adding an onboarding flow, and polishing the UI/UX for demo quality.

## User Review Required

> [!IMPORTANT]
> The implementation requires `react-native-reanimated`, `expo-localization` (optional but recommended), and `AsyncStorage`. I will assume these are available or install them if necessary.
> The "demo-video quality" polish includes smooth transitions and custom skeleton loaders.

## Proposed Changes

### [Mobile] Navigation & Global State
- **Language Context**: Implement a `LanguageContext` to handle switching between Urdu/English across all screens.
- **Navigation Update**: Include `OnboardingScreen` as the initial route.

### [Mobile] Onboarding Flow
#### [NEW] [OnboardingScreen.tsx](file:///e:/Compitition/khidmat-ai/mobile/src/screens/OnboardingScreen.tsx)
- 3 swipeable slides using `react-native-reanimated` or `ScrollView` with paging.
- Skip and Get Started logic with `AsyncStorage`.

### [Mobile] Edge Case Handling
#### [NEW] [EdgeCaseScreens.tsx](file:///e:/Compitition/khidmat-ai/mobile/src/screens/EdgeCaseScreens.tsx)
- Components for: No Providers, API Timeout, Booking Conflict.
- Integrated into `ProvidersScreen`, `BookingScreen`, and others.

#### [MODIFY] [HomeScreen.tsx](file:///e:/Compitition/khidmat-ai/mobile/src/screens/HomeScreen.tsx)
- Add Low Confidence modal.
- Keyboard avoiding view.

#### [MODIFY] [ProvidersScreen.tsx](file:///e:/Compitition/khidmat-ai/mobile/src/screens/ProvidersScreen.tsx)
- Empty state with auto-fallback to adjacent sectors.
- Pull-to-refresh.

#### [MODIFY] [BookingScreen.tsx](file:///e:/Compitition/khidmat-ai/mobile/src/screens/BookingScreen.tsx)
- Quote validity countdown timer (10 mins).
- Booking conflict handling.

#### [MODIFY] [TrackingScreen.tsx](file:///e:/Compitition/khidmat-ai/mobile/src/screens/TrackingScreen.tsx)
- Detection of `rescheduled` status and auto-reassignment animation.

#### [MODIFY] [FeedbackScreen.tsx](file:///e:/Compitition/khidmat-ai/mobile/src/screens/FeedbackScreen.tsx)
- Auto-redirect to `DisputeScreen` for low ratings.

### [Mobile] Multilingual System
#### [NEW] [strings.ts](file:///e:/Compitition/khidmat-ai/mobile/src/utils/strings.ts)
- Centralized dictionary for Urdu/English strings.

### [Mobile] UI/UX Polish
- **Branded Skeleton Loaders**: Pulse effect with KhidmatAI logo.
- **Reanimated Transitions**: Custom slide/fade transitions for screen navigation.
- **Keyboard Handling**: `KeyboardAvoidingView` across all input-heavy screens.

## Verification Plan

### Manual Verification (using Browser/Screenshots)
- Step-by-step walkthrough of the onboarding flow.
- Triggering "Low Confidence" with vague inputs (e.g., "koi bhejo").
- Simulating "No Provider" and observing the auto-fallback.
- Checking language toggle consistency.
- Capturing 8 mandatory demo screenshots.

### Automated Tests
- N/A for UI polish, will focus on manual visual verification.
