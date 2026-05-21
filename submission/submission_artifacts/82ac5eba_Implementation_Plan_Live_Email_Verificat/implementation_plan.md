# Implementation Plan: Live Email Verification on Signup

This plan implements a robust, end-to-end email code (OTP) delivery and verification workflow for the online ordering portal. When a customer registers, they will receive a real email containing their 6-digit OTP code.

---

## User Review Required

> [!NOTE]
> We will configure two highly convenient and premium features:
> 1. **Dynamic Ethereal Test SMTP integration:** If you do not configure your own `EMAIL_USER`/`EMAIL_PASS` in your `.env` file, the backend will dynamically generate a test Ethereal SMTP account. This sends a **real email** to Ethereal servers and prints a **direct clickable preview link** to the console logs to inspect the real HTML email.
> 2. **Development Mode Auto-Fill:** To make signup testing extremely easy and fast, if the application is running locally, the OTP code will be returned in the JSON payload of the `/customer/send-otp` response, allowing the signup modal to **auto-fill** the field automatically!

---

## Proposed Changes

### [MODIFY] [email.js](file:///d:/RMS/server/utils/email.js)
- Upgrade `sendEmail` to dynamically initialize a test SMTP account via `nodemailer.createTestAccount()` when no custom credentials are provided.
- Log a clickable Ethereal preview link (`nodemailer.getTestMessageUrl()`) in the Node.js console logs.

### [MODIFY] [public.controller.js](file:///d:/RMS/server/controllers/public.controller.js)
- Update `sendOtp` to include the `otp` inside the JSON response payload if running in development mode without configured credentials, enabling instant testing.

### [MODIFY] [AuthModal.jsx](file:///d:/RMS/online-ordering/src/components/AuthModal.jsx)
- In the signup flow, check if the `/customer/send-otp` API returns an auto-fill `otp` code in the payload.
- If present, auto-populate the OTP input field and toast a helpful development notification, saving developers from manually copying the code.

---

## Verification Plan

### Automated & Manual Verification
1. Click **Sign up** on the online-ordering website.
2. Enter your email and click **SEND OTP**.
3. Verify that:
   - In local development, the code auto-fills itself instantly with a toast.
   - The backend terminal prints a real Ethereal email transmission log along with a clickable `https://ethereal.email/message/...` URL to view the rendered HTML email in your browser!
