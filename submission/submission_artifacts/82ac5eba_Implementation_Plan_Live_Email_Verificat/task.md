# Task List: Live Email Signup OTP

- `[x]` Backend support
  - `[x]` Update `sendEmail` in [email.js](file:///d:/RMS/server/utils/email.js) to support dynamic Ethereal dynamic SMTP test accounts when custom credentials are not defined
  - `[x]` Update `sendOtp` in [public.controller.js](file:///d:/RMS/server/controllers/public.controller.js) to return `otp` in response payload in development mode
- `[x]` Frontend support
  - `[x]` Update `AuthModal.jsx` in [AuthModal.jsx](file:///d:/RMS/online-ordering/src/components/AuthModal.jsx) to automatically check for development OTP and auto-fill it
- `[x]` Verification
  - `[x]` Verify frontend and backend build/run status
