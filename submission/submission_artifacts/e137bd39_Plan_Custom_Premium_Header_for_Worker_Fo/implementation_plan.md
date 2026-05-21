# Plan: Custom Premium Header for Worker Form/Signup Screen

We will add a beautiful, animated custom header inside the **Worker Signup/Form Screen** (`WorkerSignupScreen.tsx`). This resolves the issue where unverified workers are stuck on the "Pending Approval" screen with no header or logout button, and gives registering workers a clean back/logout and language-switching experience.

## User Review Required

> [!IMPORTANT]
> - **Multi-State Header**: The header automatically adapts based on the user's status:
>   - **During Registration (Step 1-4)**: Shows a Back button (navigates to previous step if `step > 1`, or goes back to the Welcome screen if `step == 1`), the title "Worker Registration" (ماہر رجسٹریشن), and a Language switcher.
>   - **After Submission (Pending Approval)**: Shows a red Logout button (safely logs out and resets session back to the Welcome screen), the title "Application Review" (درخواست کا جائزہ), and a Language switcher.
> - **Unified Header Experience**: We will disable the standard navigation stack header (`headerShown: false`) for `WorkerSignup` in `App.tsx` so that our customized premium header renders flawlessly in all states.

## Proposed Changes

---

### Navigation & Routing

#### [MODIFY] [App.tsx](file:///E:/Compitition/khidmat-ai/mobile/App.tsx)
- Change the `WorkerSignup` stack screen config to hide the default navigation header (`headerShown: false`), aligning it with `PendingApproval`.

---

### Worker Signup & Onboarding

#### [MODIFY] [WorkerSignupScreen.tsx](file:///E:/Compitition/khidmat-ai/mobile/src/screens/auth/WorkerSignupScreen.tsx)
- **Imports**: Add `useNavigation` and `useSafeAreaInsets` to safely handle device top notches (Dynamic Island, punch holes).
- **State Initialization**: Initialize `isSubmitted` as `!!token` so that returning unverified workers boot directly into the pending review screen with full functional header controls.
- **Custom Header**:
  - Implement a highly polished header with `useSafeAreaInsets` padding.
  - Add smooth transitions, back/logout logic, language-switching toggles, and premium themed styling.
- **Styles**: Modify `progressContainer` to remove redundant top padding, and add matching styles for the new header buttons, text, and toggles.

---

## Verification Plan

### Automated Checks
- Verify that `npx expo-doctor` continues to return 100% clean check-up.
- Ensure Metro bundler registers changes cleanly without bundling errors.

### Manual Verification
1. **Signup Flow**: Open the Welcome screen, choose "Worker", and tap "Aage Barho". Verify that the custom "Worker Registration" header displays correctly, and pressing the back button goes back to the Welcome screen.
2. **Step Navigation**: Progress to Step 2/3 and press the back button in the header. Verify it goes back step-by-step.
3. **Pending State & Session Reset**: Finish the registration flow to land on the "Application Review" screen. Verify that the header switches to "Application Review" with a red logout button. Tapping the red logout button must return you to the Welcome screen immediately.
