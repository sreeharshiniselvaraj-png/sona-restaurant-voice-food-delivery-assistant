# Lesson 7 – Test Results

Date: 2026-12-21  
Execution Mode: `LOCAL_SIMULATION` (Live GPT-Live integration disabled)

## Executed Checks

| Check | Command | Result |
| --- | --- | --- |
| TypeScript type check | `npm run lint` (`tsc --noEmit`) | **Passed** (0 errors) |
| Production build | `npm run build` (`vite build`) | **Passed** (`Build succeeded - the applet is compiled`) |
| Lesson 7 automated tests | `npx tsx src/lesson7/lesson7.test.ts` | **Passed** (`13 passed, 0 failed, 13 total`) |

## Lesson 7 Individual Test Cases

1. **PASS** — 1. Menu retrieval returns deterministic South Indian dishes in INR
2. **PASS** — 2. Valid order total calculation ignores client prices and sets 15-min expiry
3. **PASS** — 2b. Free delivery threshold waives delivery fee at or above INR 500
4. **PASS** — 3. Invalid food item is rejected with `INVALID_MENU_ITEM`
5. **PASS** — 4. Invalid quantity (zero, negative, decimal, over limit) is rejected
6. **PASS** — 5. Delivery availability returns open slots without reserving them
7. **PASS** — 6. Unavailable delivery slot (full) cannot be booked
8. **PASS** — 7. Expired quotation (>15 minutes) is rejected
9. **PASS** — 8. Order placement without explicit approval is blocked and reserves no slot
10. **PASS** — 9. Successful approved order placement reserves slot and masks sensitive details
11. **PASS** — 10. Duplicate order prevention rejects repeated `quoteId` or `idempotencyKey`
12. **PASS** — 11. Invalid customer details are rejected cleanly
13. **PASS** — 12. End-to-end ordering workflow from menu to confirmation & redaction check
14. **PASS** — 13. Browser-verified duplicate-order prevention test:
   - First placement successfully created order `SONA_42F91E4F`.
   - Repeating the same order request was rejected by the backend (`409 DUPLICATE_ORDER`).
   - The backend returned a duplicate-order prevention message.
   - The existing order remained confirmed and its delivery slot remained reserved.

## Regression Test Suites (Lessons 5 & 6)

This workspace began as a fresh starter template without the pre-existing Lesson 5 or Lesson 6 files or test scripts. None of the following were fabricated or executed:

- Lesson 5 – Built-in Delegation Playground regression tests: **Not Executed — Not Present in Workspace**
- Lesson 6 – Responses Delegation regression tests: **Not Executed — Not Present in Workspace**
- Lesson 6 – Decisions Local Simulation regression tests: **Not Executed — Not Present in Workspace**
- Lesson 6 – Decisions Guardrail-Transport Readiness Scaffold tests: **Not Executed — Not Present in Workspace**

## Live GPT-Live Client Delegation Status

- **Not Tested / Disabled.** Live GPT-Live session negotiation and live tool-call events were not executed because the official OpenAI GPT-Live client-delegation event and request schemas are not available in this workspace.
