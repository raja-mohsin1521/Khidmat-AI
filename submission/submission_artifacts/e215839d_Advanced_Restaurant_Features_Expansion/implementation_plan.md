# Advanced Restaurant Features Expansion

Implementing 10 new high-impact features to elevate the platform to an enterprise-grade Restaurant Management System.

## User Review Required

> [!IMPORTANT]
> This is a massive expansion. I will implement these in logical phases to ensure stability.
> Please review the order of operations below.

## Proposed Changes

### Phase 1: Operational Efficiency (KDS & Real-time Flow)
- **[NEW] [KDSPage.jsx](file:///d:/RMS/client/src/pages/dashboard/KDSPage.jsx)**: A dedicated kitchen view with real-time order timers and "Fire" alerts.
- **[MODIFY] [server.js](file:///d:/RMS/server/server.js)**: Enhanced Socket.io events for KDS status synchronization.

### Phase 2: Inventory Intelligence (Batches & Forecasting)
- **[MODIFY] [Inventory.js](file:///d:/RMS/server/models/Inventory.js)**: Add `Batch` and `Expiry` schema.
- **[MODIFY] [InventoryPage.jsx](file:///d:/RMS/client/src/pages/dashboard/InventoryPage.jsx)**: Add "Forecasting" tab with visual charts (using Recharts).

### Phase 3: Customer Experience (Loyalty & Feedback)
- **[NEW] [Feedback.js](file:///d:/RMS/server/models/Feedback.js)**: Rating and review collection model.
- **[MODIFY] [online-ordering/src/App.jsx](file:///d:/RMS/online-ordering/src/App.jsx)**: Add post-order feedback popup.

### Phase 4: Revenue & Staff (Surge Pricing & Payroll)
- **[NEW] [PricingRule.js](file:///d:/RMS/server/models/PricingRule.js)**: Logic for surge/happy-hour pricing.
- **[MODIFY] [Shift.js](file:///d:/RMS/server/models/Shift.js)**: Enhanced performance metrics tracking.

## Verification Plan

### Automated Tests
- Unit tests for the "Demand Forecasting" algorithm (ensuring it predicts correctly based on mock historical data).
- Socket.io latency tests for KDS.

### Manual Verification
- Testing the QR Code flow in the mobile emulator.
- Simulating "Surge Hours" to verify menu price updates.
