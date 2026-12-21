# Lesson 7 – Sona Restaurant Food Delivery Assistant

## Overview

Lesson 7 is a separate, isolated module inside the **Voice Architecture Lab** that teaches how a voice assistant delegates food-ordering operations to backend tools using **client delegation**.

- **Restaurant:** Sona Restaurant (South Indian cuisine)
- **Execution Mode:** `LOCAL_SIMULATION` (live GPT-Live integration is intentionally disabled)
- **Data Source:** Deterministic local sample dataset (prices in Indian rupees, INR)
- **No Paid API Required:** Every step of the 11-step workflow can be exercised locally against the Express backend.

## Client Delegation Architecture

In **client delegation**, the voice assistant handles natural conversation with the customer and decides *when* an external action is needed. Instead of trusting the model to do math, check slot inventory, or save orders directly, the client application intercepts tool requests and calls the Express backend:

1. Customer speaks an order or approval.
2. Simulated assistant requests one of the three backend tools.
3. Client wrapper calls the Express API endpoint (`/api/lesson7/tools/*`).
4. Express backend enforces authoritative menu prices, validation, 15-minute quotation expiry, read-only availability checks, explicit approval gating, and duplicate-order prevention.
5. Backend returns structured JSON plus a redacted trace entry.
6. Assistant presents the result to the customer.

## Three Backend Tools

| Tool | Endpoint | Purpose |
| --- | --- | --- |
| `calculate_order_total` | `POST /api/lesson7/tools/calculate-order-total` | Validates menu items and quantities, ignores client-supplied prices/totals, calculates subtotal, 5% GST, delivery fee (free at ≥ ₹500), and issues a quote ID expiring in 15 minutes. |
| `check_delivery_availability` | `POST /api/lesson7/tools/check-delivery-availability` | Validates delivery area and 6-digit Indian PIN code and returns local delivery slots with `slotReserved: false`. **Never reserves a slot.** |
| `place_order` | `POST /api/lesson7/tools/place-order` | Enforces `explicitApproval === true`, validates customer details, checks quotation existence and 15-minute expiry, blocks duplicate `quoteId` / `idempotencyKey`, validates slot capacity, reserves the slot, and saves the simulated order locally. |

## Approval & Security Safeguards

- `OPENAI_API_KEY` is never exposed to browser code.
- Client-supplied prices, subtotals, tax, delivery fees, and totals are discarded by the Express router.
- No order is created without explicit customer approval (`explicitApproval === true`).
- Duplicate order attempts return `409 DUPLICATE_ORDER` without double-reserving a delivery slot.
- Tool traces redact API keys, tokens, secrets, and mask customer phone numbers.
- All local orders and menu prices are clearly labeled as simulated sample data.

## Local Simulation Limitations & Missing Live Requirements

Live GPT-Live client delegation is **not enabled** in this workspace because the following verified items are unavailable:

1. Official GPT-Live session configuration schema for client-delegation tool registration.
2. Verified OpenAI function-call tool definition schema for live voice transport.
3. Verified inbound function-call event name, correlation identifier, and argument envelope.
4. Verified outbound function-call result event name and payload format.
5. Original Lesson 5 / Lesson 6 WebRTC transport and regression test files were not present in this fresh workspace snapshot.

No OpenAI event names, payloads, or live schemas have been invented.

## Running Locally

```bash
npm run dev          # Starts Express backend + Vite middleware on port 3000
npm run test:lesson7 # Runs Lesson 7 automated tests
npm run lint         # Runs TypeScript check (tsc --noEmit)
npm run build        # Builds production bundle into dist/
```
