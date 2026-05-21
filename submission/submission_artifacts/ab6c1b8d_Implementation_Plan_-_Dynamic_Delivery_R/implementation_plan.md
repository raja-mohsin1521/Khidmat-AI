# Implementation Plan - Dynamic Delivery Radius Validation

The goal is to ensure the delivery radius validation in the backend correctly reflects the settings configured in the admin panel (Global Settings) and stays in sync with the frontend validation logic.

## Proposed Changes

### [server](file:///d:/RMS/server)

#### [MODIFY] [public.controller.js](file:///d:/RMS/server/controllers/public.controller.js)
- Fetch the `Restaurant` settings within `placeOrderPublic` to access the global `deliveryRadius`.
- Update the geofencing validation to use `Math.max(branch.deliveryRadius || 0, globalRadius || 6)`, matching the frontend's logic in `CheckoutPage.jsx`.
- Ensure the error message correctly reports the dynamic radius being used.

## Verification Plan

### Manual Verification
1. Change the "DELIVERY RADIUS (KM)" in the Admin panel (Online Ordering Hub) to a new value (e.g., 10).
2. Attempt to place an order from a location that is further than the old radius but within the new radius.
3. Verify that the order is accepted.
4. Attempt to place an order from a location further than the new radius and verify that the error message shows the correct dynamic radius (e.g., "...this branch only delivers within 10km.").
