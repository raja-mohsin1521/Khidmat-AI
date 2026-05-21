# Expense Due-Date Notifications + Dynamic Smart Roles

## Overview
1. **Expense Due Dates**: Monthly recurring expenses with `dueDate`. Login notifications for MANAGER/ADMIN/OWNER when due within 5 days.
2. **Dynamic Roles & Permissions**: Every single sidebar menu item will correspond to a permission. Admins can toggle access for each menu via checkboxes.

---

## Feature 1 — Expense Due Dates & Login Notifications

### Proposed Changes

#### [MODIFY] [Accounting.js](file:///d:/RMS/server/models/Accounting.js)
Add recurrence fields:
```js
recurrenceType: { type: String, enum: ['ONE_TIME', 'DAILY', 'WEEKLY', 'MONTHLY'], default: 'ONE_TIME' },
dueDayOfMonth: { type: Number },
nextDueDate: { type: Date },
notifiedAt: { type: Date }
```

#### [MODIFY] [accounting.controller.js](file:///d:/RMS/server/controllers/accounting.controller.js)
- Update `createExpense` to calculate `nextDueDate`.
- Add `GET /accounting/expenses/due-soon` endpoint.

#### [NEW] `server/jobs/expenseCron.js`
- Daily job to create `Notification` records for upcoming expenses.

#### [MODIFY] [ExpensesPage.jsx](file:///d:/RMS/client/src/pages/dashboard/ExpensesPage.jsx)
- Update form to handle recurrence.
- Add "Due Soon" visual alerts.

---

## Feature 2 — Dynamic Role Management

### How it works
- **Unified Permission Mapping**: Every item in `NAV_SECTIONS` (Sidebar) will have a unique `permission` key.
- **Dynamic Checkboxes**: `UsersPage` will loop through `NAV_SECTIONS` and generate a checkbox for *every* menu item.
- **Granular Access**: Sidebar filtering logic will strictly check `user.permissions.includes(item.permission)`.

### Proposed Changes

#### [MODIFY] [Sidebar.jsx](file:///d:/RMS/client/src/components/Sidebar.jsx)
- Ensure every item in `NAV_SECTIONS` has a unique `permission` string (e.g., `insights`, `pos`, `kitchen`, `analytics`, etc.).
- Update filter logic to check `user.permissions` for *all* roles except `SYSTEM_ADMIN` (who sees everything).

#### [MODIFY] [UsersPage.jsx](file:///d:/RMS/client/src/pages/dashboard/UsersPage.jsx)
- Overhaul the "Assigned Features" section.
- Instead of the hardcoded `FEATURES` array, import or derive the list of features from `NAV_SECTIONS`.
- Display them grouped by section (Main, Execution, Core Management, etc.).
- Add role-based defaults: Selecting "CASHIER" auto-checks `pos` and `orders`.

#### [MODIFY] [user.controller.js](file:///d:/RMS/server/controllers/user.controller.js)
- Ensure `updateUser` correctly saves the `permissions` array.
- Add validation to ensure managers can't give themselves or others higher permissions than they own.

---

## Verification Plan
1. Create a user, check only "Point of Sale" and "Order History".
2. Login as that user → Sidebar should *only* show those two menus.
3. Test monthly expense logic by setting a due date 3 days from now → banner should appear on dashboard.


---

## Verification Plan

### Automated
- Start dev server, create a MONTHLY expense with `dueDayOfMonth = today+3`.
- Call `GET /accounting/expenses/due-alerts` — should return the expense.
- Login as MANAGER — dashboard should show the banner.

### Manual UI
- Record expense → set Recurrence = Monthly, due day = 15 → confirm `nextDueDate` shows in table.
- Open Staff Management → Edit a Cashier → change role to WAITER → confirm permissions auto-update.
- Toggle individual permission off → save → confirm badge updates in table row.

---

## Open Questions

> [!IMPORTANT]
> **node-cron**: Is `node-cron` already installed? If not, I'll add it with `npm install node-cron`. Confirm if you want the cron job to run server-side or prefer a simpler "check on login" approach only.

> [!NOTE]
> For the notifications, should the login-time banner use **toast popups** (visible for a few seconds) or a **persistent banner card** in the dashboard that stays until dismissed?
