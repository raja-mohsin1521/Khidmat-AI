# Premium Online Ordering Features - Implementation Plan

This plan outlines the architecture and execution steps for integrating the 8 requested premium features (excluding Live Map Tracking) into the white-label online ordering platform.

## User Review Required

> [!WARNING]
> This is a massive update that touches the entire stack. To maintain stability, I propose breaking this into **3 distinct phases** and implementing them sequentially. Please review the phases below.
> 
> **Are you comfortable with me executing Phase 1 (UI & Menu) first, or would you prefer I start with Phase 2 (Checkout & Payments)?**

## Proposed Changes

---

### Phase 1: Menu & Customer Experience (Upsells, Filters, Loyalty UI)

#### [MODIFY] [server/models/Menu.js](file:///d:/RMS/server/models/Menu.js)
- Add `dietaryTags: [{ type: String }]` (e.g., Vegan, Spicy, Halal).

#### [MODIFY] [App.jsx](file:///d:/RMS/online-ordering/src/App.jsx)
- **Dietary Filters**: Add a horizontal filter bar above the menu categories to instantly filter products by tags.

#### [MODIFY] [ProductDrawer.jsx](file:///d:/RMS/online-ordering/src/components/ProductDrawer.jsx)
- **Smart Upsells**: Implement a "Frequently Bought Together" section that intelligently suggests sides or drinks based on the primary item.

#### [MODIFY] [CartDrawer.jsx](file:///d:/RMS/online-ordering/src/components/CartDrawer.jsx)
- **Loyalty Preview**: Display a "Points you will earn: X" banner based on the cart subtotal and the restaurant's loyalty settings.

---

### Phase 2: Advanced Checkout Flow (Scheduling, Promos, Fees, Payments)

#### [NEW] [server/models/PromoCode.js](file:///d:/RMS/server/models/PromoCode.js)
- Create a schema for discount codes (`code`, `discountType`, `value`, `expiry`, `restaurantId`).

#### [MODIFY] [CheckoutPage.jsx](file:///d:/RMS/online-ordering/src/pages/CheckoutPage.jsx)
- **Scheduled Orders**: Add a toggle for "Order Now" vs "Schedule for Later" with a DateTime picker.
- **Promo Codes**: Add an input field that calls a new backend validation endpoint to apply discounts.
- **Dynamic Delivery Fee**: Implement the Haversine formula to calculate the straight-line distance between the selected branch coordinates and the user's selected area, adjusting the delivery fee accordingly.
- **Local Payments**: Integrate UI options for **JazzCash** and **EasyPaisa** alongside Cash on Delivery, including a simulated payment processing screen.

---

### Phase 3: Accounts & Live Kitchen Tracking

#### [NEW] [AuthModal.jsx](file:///d:/RMS/online-ordering/src/components/AuthModal.jsx)
- Implement a Customer Login/Signup modal to allow saving order history and redeeming loyalty points.

#### [MODIFY] [OrderSuccessPage.jsx](file:///d:/RMS/online-ordering/src/pages/OrderSuccessPage.jsx)
- **WebSockets (Live Tracking)**: Install `socket.io-client` and connect to the existing backend socket server.
- Listen for the `ticket_status_changed` event from the KDS. When the chef updates the ticket, the customer's timeline will automatically pulse and advance to the next stage without refreshing the page.

## Verification Plan

### Automated Tests
- Test WebSocket connectivity between the frontend and backend.
- Validate the Haversine distance calculation logic for fees.

### Manual Verification
- Place a scheduled order with a promo code and verify the final price.
- Create a mock kitchen ticket and update its status via socket to ensure the customer screen animates correctly.
