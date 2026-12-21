# Lesson 7 – Test Plan

## Objectives

Verify that the Sona Restaurant Food Delivery Assistant enforces all business, safety, and client-delegation invariants in `LOCAL_SIMULATION` mode without inventing live OpenAI schemas.

## Lesson 7 Automated Test Cases (`src/lesson7/lesson7.test.ts`)

1. **Menu retrieval** — Confirm all 11 core South Indian menu items exist with positive INR prices and returned copies cannot mutate the dataset.
2. **Valid order total calculation** — Verify subtotal, 5% GST, ₹40 delivery fee (< ₹500), 15-minute expiry window, ignored client-injected prices/totals, and `LOCAL_SIMULATION` trace metadata.
3. **Free delivery threshold** — Verify delivery fee drops to ₹0 when subtotal ≥ ₹500.
4. **Invalid food item** — Reject unknown `itemId` with `400 INVALID_MENU_ITEM`.
5. **Invalid quantity** — Reject zero, negative, decimal, non-numeric, and `> 20` quantities with `400 INVALID_QUANTITY`.
6. **Delivery availability (no reservation)** — Verify open slots return for serviceable areas/PIN codes, `slotReserved` is `false`, and slot `reservedCount` does not change.
7. **Unavailable delivery slot** — Verify `slot_peak_full` is rejected with `409 SLOT_UNAVAILABLE`.
8. **Expired quotation** — Advance injectable clock past 15 minutes and verify `409 QUOTE_EXPIRED`.
9. **Order placement without approval** — Verify `explicitApproval: false` returns `400 APPROVAL_REQUIRED` and reserves no slot.
10. **Successful approved order placement** — Verify `SONA_*` order ID, slot reserved count increments by 1, and phone number is masked in the stored confirmation.
11. **Duplicate order prevention** — Re-submit same `quoteId` / `idempotencyKey` and verify `409 DUPLICATE_ORDER` without incrementing slot count again.
12. **Invalid customer details** — Verify short name, invalid phone, short address, and malformed PIN return `400 INVALID_CUSTOMER_DETAILS` with validation details.
13. **End-to-end ordering workflow & secret redaction** — Exercise menu lookup → availability check → quote calculation → approved order placement → trace verification, plus verify `redactForLog` strips API keys and bearer tokens.
14. **Browser-verified duplicate-order prevention test** — First placement creates order `SONA_42F91E4F`; repeating the same order request is rejected by the backend with duplicate prevention message; existing order remains confirmed and its delivery slot remains reserved.

## Static & Build Verification

- TypeScript check: `npm run lint` (`tsc --noEmit`)
- Production build: `npm run build` (`vite build`)

## Regression Suites Status

The prompt requests running regression tests for:
- Lesson 5 – Built-in Delegation Playground
- Lesson 6 – Responses Delegation
- Lesson 6 – Decisions Local Simulation
- Lesson 6 – Decisions Guardrail-Transport Readiness Scaffold

Because those modules and test files are not present in this fresh workspace snapshot, they must be recorded honestly as **Not Executed — Not Present in Workspace** rather than reported as passing.
