# Batch-Based Inventory System Walkthrough

The restaurant inventory system has been transitioned to a strict **Batch Management Model**. Direct editing of ingredient quantities is now disabled, ensuring high data integrity and a clear audit trail for every gram of stock.

## 1. Core Architecture Changes

### Ingredient & Batch Models
- **`Ingredient.js`**: Removed the legacy `stockQty` field. Stock is now calculated dynamically from active batches.
- **`Batch.js`**: New model to track specific stock lots. Each batch includes:
    - `batchId` (User-defined or system-generated)
    - `purchaseDate` & `expiryDate`
    - `initialQty` & `currentQty`
    - `costPrice` & `supplierId`

### Audit Trail (`InventoryLog`)
Every stock movement is recorded in the `InventoryLog` with:
- **Type**: `IN`, `OUT`, `ADJUSTMENT`, `TRANSFER`, `WASTE`
- **Mandatory Reason**: Every manual change requires a reason code.
- **User Context**: Records who performed the action.

## 2. Smart Consumption Strategies

Branches can now choose their inventory valuation/consumption method in the **Branch Settings**:
- **FIFO (First In First Out)**: Oldest batches are used first (default).
- **LIFO (Last In First Out)**: Newest batches are used first.
- **RANDOM**: Random selection for specific use cases.

The `InventoryService` automatically handles this deduction during POS and online orders.

## 3. Real-time Availability Sync

The system now performs a deep check of recipes before allowing sales:
- If a product's recipe requires `2x Buns` and only `1x Bun` is available across all active batches, the product is automatically marked as **OUT OF STOCK**.
- This status is updated in real-time on both the POS and the public ordering menu.

## 4. Enhanced Inventory Dashboard

The **Inventory Hub** has been completely refactored:
- **Ingredients Tab**: Direct restock is replaced by an **Add Batch** flow.
- **Batches Tab**: Shows detailed lot information, including cost pricing and expiry countdowns.
- **Adjustments**: Batches can be adjusted (e.g., for spills or count corrections) only by providing a mandatory reason.

## 5. Integrated Workflows

- **Purchases**: When a Purchase Order is marked as `RECEIVED`, the system automatically creates new batches for all items.
- **Transfers**: Inter-branch transfers now deduct from source batches and recreate them in the destination branch, maintaining cost consistency.

## 6. Verification & Safety

- **Negative Stock Prevention**: Orders are validated against batch totals before creation.
- **Immutable Logs**: Historical logs cannot be edited or deleted, ensuring compliance and accountability.
