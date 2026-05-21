# Phase 3: Customer Accounts & Live WebSockets Tracking

- [x] WebSockets Setup (Live Kitchen Tracking)
  - [x] Research backend `socket` events for Kitchen Display System.
  - [x] Update `OrderSuccessPage.jsx` to connect to `socket.io-client` and animate progress dynamically based on `ticket_status_changed`.
- [x] Customer Authentication
  - [x] Create `AuthModal.jsx` component for login/signup.
  - [x] Update `Navigation.jsx` to show Login / Profile dropdown.
  - [x] Connect frontend to existing backend `/api/auth` endpoints.
  - [x] Auto-fill `CheckoutPage` if the user is authenticated.
