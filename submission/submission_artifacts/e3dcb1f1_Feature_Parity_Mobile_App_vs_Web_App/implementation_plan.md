# Feature Parity: Mobile App vs Web App

This plan outlines the steps to bring the mobile app's functionality in line with the online ordering web app.

## Proposed Changes

### [Mobile App]

#### [MODIFY] [OrderTypeModal.js](file:///d:/RMS/mobile-app/src/components/OrderTypeModal.js)
- Implement `isBranchOpen` check using `operatingHours` (if available in branch data).
- Enforce delivery zone restriction: Prevent selecting "DELIVERY" if the user's distance to the branch exceeds `branch.deliveryRadius`.
- Add visual feedback for out-of-zone branches (disabled state or warning text).
- Add "Branch Closed" indicator in the branch list.

#### [MODIFY] [HomeScreen.js](file:///d:/RMS/mobile-app/src/screens/HomeScreen.js)
- Add a dietary filter bar (e.g., Veg, Spicy, Gluten-Free) derived from product tags.
- Update product filtering logic to include dietary tags.

#### [MODIFY] [CheckoutScreen.js](file:///d:/RMS/mobile-app/src/screens/CheckoutScreen.js)
- Implement surge pricing fetching from `/p/surge-status`.
- Add loyalty points redemption UI and logic.
- Add delivery fee calculation based on distance and surge multipliers.
- Implement order scheduling ("Now" vs "Later").

#### [MODIFY] [useCartStore.js](file:///d:/RMS/mobile-app/src/store/useCartStore.js)
- Add state for `surge` data and `loyaltyPoints`.
- Update `addItem` or add a new action to handle re-ordering from history with customization.

## Verification Plan

### Automated Tests
- Since this is a mobile app, I will use the browser tool to check if the server is returning the correct surge/loyalty data.
- I will verify the logic by simulating different user locations.

### Manual Verification
- Test selecting a branch far away in "DELIVERY" mode.
- Test filtering by dietary tags on the home screen.
- Verify checkout total calculations (Tax + Delivery Fee + Surge - Loyalty).
