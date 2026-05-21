# Batch-Based Inventory Management System

Implement a comprehensive inventory system that tracks ingredients through batches, enforces strict adjustment rules, and automates product availability based on real-time stock.

## User Review Required

> [!IMPORTANT]
> - **Direct Stock Editing Disabled**: Admins will no longer be able to edit the total stock of an ingredient. All stock changes must occur via batch addition or quantity adjustment with a mandatory reason.
> - **Consumption Strategy**: The system will support FIFO (default), LIFO, and Random. We will add a setting at the Branch level to control this.
> - **Automated Out-of-Stock**: Products will automatically be marked unavailable if any of their recipe ingredients are insufficient.

## Proposed Changes

### Database Models

#### [MODIFY] [Inventory.js](file:///d:/RMS/server/models/Inventory.js)
- Update `Ingredient` schema to remove manual `stockQty` (it will be calculated from active batches).
- Enhance `Batch` schema with:
    - `supplierId` (ref to Supplier)
    - `purchaseDate`
    - `costPrice`
    - `adjustmentReason` (for logs)
- Create `InventoryLog` schema for non-deletable audit trails.

#### [MODIFY] [Tenant.js](file:///d:/RMS/server/models/Tenant.js)
- Add `inventoryMethod` to `branchSchema` (enum: `FIFO`, `LIFO`, `RANDOM`, default: `FIFO`).

---

### Backend Logic

#### [NEW] [inventory.service.js](file:///d:/RMS/server/services/inventory.service.js)
- `addStockBatch`: Logic to create a new batch.
- `adjustBatchQuantity`: Logic to increase/decrease batch qty with mandatory reason.
- `deductIngredients`: Core logic to consume stock from batches based on the branch's selected method (FIFO/LIFO/Random).
- `updateProductAvailability`: Logic to scan products and mark them as `isAvailable: false` if ingredients are missing.

#### [MODIFY] [inventory.controller.js](file:///d:/RMS/server/controllers/inventory.controller.js)
- Update controllers to use the new service.
- Implement strictly controlled adjustment endpoints.

#### [MODIFY] [order.controller.js](file:///d:/RMS/server/controllers/order.controller.js)
- Integrate `inventoryService.deductIngredients` into the `createOrder` flow.
- Add pre-order stock validation to block orders if stock is insufficient.

---

### Frontend

#### [MODIFY] [IngredientsPage.jsx](file:///d:/RMS/client/src/pages/dashboard/IngredientsPage.jsx)
- Update UI to show batch-wise breakdown.
- Add modals for "New Batch" and "Adjust Quantity" (with reason dropdown).

#### [MODIFY] [POSPage.jsx](file:///d:/RMS/client/src/pages/dashboard/POSPage.jsx) & [Ordering Web](file:///d:/RMS/online-ordering/src/pages/MenuPage.jsx)
- Ensure "Out of Stock" items are visually disabled and blocked from cart.

## Verification Plan

### Automated Tests
- Script to create batches and simulate orders using FIFO, LIFO, and Random methods.
- Verify that manual stock updates are blocked.
- Verify that `InventoryLog` entries are created for every change.

### Manual Verification
1. Add multiple batches of "Bun" with different dates.
2. Place an order for "Burger" and verify which batch is deducted (FIFO/LIFO).
3. Exhaust a batch and verify the product becomes "Out of Stock" on the POS.
4. Try to adjust a batch without a reason and verify it is rejected.
