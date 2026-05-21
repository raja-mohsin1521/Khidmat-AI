# Implementation Plan: Centralized Coupon & Discount System

Implement a robust coupon management system that allows administrators to create discount codes in the RMS dashboard and have them instantly functional across both the POS and Online Ordering platforms.

## User Review Required

> [!IMPORTANT]
> - **Discount Types**: Coupons will support both `FIXED` (e.g., PKR 100 off) and `PERCENTAGE` (e.g., 20% off) types.
> - **Validation Rules**: We will implement Minimum Order Amount and Expiry Date checks.
> - **Usage Limits**: Each coupon can have a total usage limit (e.g., first 100 customers).

## Proposed Changes

### 1. Backend (API & Database)

#### [NEW] [Coupon.js](file:///d:/RMS/server/models/Coupon.js)
- Define `Coupon` schema:
    - `code` (Unique, Uppercase)
    - `discountType` (enum: ['PERCENTAGE', 'FIXED'])
    - `discountValue` (Number)
    - `minOrderAmount` (Number, default: 0)
    - `maxDiscountAmount` (Number, for percentage types)
    - `expiryDate` (Date)
    - `usageLimit` (Number)
    - `usedCount` (Number)
    - `isActive` (Boolean)
    - `restaurantId` (Reference)

#### [NEW] [coupon.controller.js](file:///d:/RMS/server/controllers/coupon.controller.js)
- CRUD operations for Coupons (Admin only).
- `validateCoupon` endpoint: Accepts code and cart total, returns discount amount if valid.

#### [MODIFY] [public.routes.js](file:///d:/RMS/server/routes/public.routes.js) & [admin.routes.js](file:///d:/RMS/server/routes/admin.routes.js)
- Register new coupon routes.

### 2. Dashboard (RMS Admin)

#### [NEW] [CouponsPage.jsx](file:///d:/RMS/client/src/pages/dashboard/CouponsPage.jsx)
- Management interface for coupons.
- List view with status badges (Active/Expired).
- Create/Edit modal with all configuration fields.

### 3. Online Ordering Integration

#### [MODIFY] [CheckoutPage.jsx](file:///d:/RMS/online-ordering/src/pages/CheckoutPage.jsx)
- Replace hardcoded "DOPE20" logic with an API call to `/public/validate-coupon`.
- Update grand total calculation based on API response.

### 4. POS Integration

#### [MODIFY] [POSPage.jsx](file:///d:/RMS/client/src/pages/dashboard/POSPage.jsx)
- Add a "Coupon" button in the payment/checkout sidebar.
- Allow entering a code and applying the discount to the current order.

## Verification Plan

### Automated Tests
- Test coupon validation with various edge cases:
    - Expired coupon.
    - Below minimum order amount.
    - Usage limit reached.
    - Inactive coupon.

### Manual Verification
- Create a coupon in RMS Dashboard.
- Try applying it on the Online Ordering site.
- Try applying it on the POS terminal.
- Verify that `usedCount` increments correctly in the DB.
