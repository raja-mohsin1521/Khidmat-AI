# POS Workflow & Shift Management Tasks

- [x] **Phase 6: Advanced POS Workflow**
    - [x] Implement "Pay Now" vs "Pay Later" logic.
    - [x] Add Cash Received/Change Return calculation.
    - [x] Integrate `isPaid` flag into Order model and schema.
    - [x] Update Manager Dashboard (Orders Page) with payment status badges and toggles.
    - [x] Redesign POS Bill Receipt for premium aesthetics.

- [x] **Phase 7: Shift Management & Accountability**
    - [x] Create `Shift` model for tracking staff hours, sales, and breaks.
    - [x] Implement `ShiftController` with clock-in/out and break logic.
    - [x] Add `waiterId` to `Table` and `Order` models.
    - [x] Create Table assignment API and UI in POS.
    - [x] Implement real-time Shift Management Modal in POS header.

- [ ] **Phase 8: Future Enhancements**
    - [ ] **Redis Integration**: Transition sessions and socket presence to Redis.
    - [ ] **Waiter Performance Reports**: Analytics for sales generated per waiter.
    - [ ] **Shift Discrepancy Alerts**: Auto-notify managers if closing cash doesn't match system expected.
