# Lesson 7 – Implementation Notes

## Workspace Context

This workspace began as a fresh React + TypeScript + Vite + Express starter template containing only `package.json`, `index.html`, `metadata.json`, `tsconfig.json`, `vite.config.ts`, `src/App.tsx`, `src/index.css`, and `src/main.tsx`.

No pre-existing Lesson 5 or Lesson 6 source files, WebRTC transport helpers, or regression test scripts were present in the repository snapshot. Navigation slots for those four modules are preserved in `src/components/PreservedLessonView.tsx` and labeled transparently without fabricating historical behavior or test results.

## Isolated File Structure

### Lesson 7 Backend & Shared Modules
- `src/lesson7/types.ts` — Shared TypeScript interfaces for menu items, quotations, delivery zones/slots, orders, traces, and API responses.
- `src/lesson7/menuData.ts` — Deterministic South Indian sample dataset for Sona Restaurant (11 dishes in INR, 5 serviceable delivery zones, 5 initial delivery slots including `slot_peak_full`). Kept strictly separate from business logic.
- `src/lesson7/service.ts` — `SonaOrderService` implementing `calculateOrderTotal`, `checkDeliveryAvailability`, and `placeOrder`, plus `redactForLog`, `maskPhoneNumber`, and injectable `now` clock for deterministic expiry testing.
- `src/lesson7/routes.ts` — Isolated Express router mounted at `/api/lesson7` with strict request-body field picking and safe error handling.
- `server.ts` — Express server serving `/api/lesson7/*`, `/api/health`, and Vite dev middleware (or static `dist/` assets in production) on port 3000.

### Lesson 7 Frontend Modules
- `src/lesson7/api.ts` — Typed frontend fetch wrappers for Lesson 7 backend routes.
- `src/lesson7/conversationSimulator.ts` — Deterministic offline utterance parser for natural practice messages (does not call external LLM APIs).
- `src/lesson7/Lesson7View.tsx` — Main Lesson 7 workspace combining hero banner, 11-step progress indicator, workspace tabs, and backend orchestration.
- `src/lesson7/components/MenuSection.tsx` — Filterable South Indian menu with generated photography for featured dishes and tabular INR pricing.
- `src/lesson7/components/ConversationPractice.tsx` — Simulated dialogue practice area with quick prompts and tool-call feed.
- `src/lesson7/components/OrderRail.tsx` — Customer details form, current order summary, quotation breakdown with live 15-minute countdown, delivery slot selector, explicit customer approval checkbox, order confirmation receipt, and duplicate-order verification trigger.
- `src/lesson7/components/ToolTracePanel.tsx` — Redacted tool execution trace inspector, confirmed local orders table, and simulation reset button.
- `src/lesson7/components/ArchitectureGuide.tsx` — Inline SVG client-delegation sequence diagram, comparison table (Client vs Responses vs Decisions), 11-step workflow, and live-schema blocker list.

### Testing & Docs
- `src/lesson7/lesson7.test.ts` — Automated test suite executed via `tsx`.
- `LESSON7_README.md`, `LESSON7_IMPLEMENTATION.md`, `LESSON7_TEST_PLAN.md`, `LESSON7_TEST_RESULTS.md`.

### Existing Files Modified
- `metadata.json` — Updated app name and description.
- `index.html` — Updated `<title>`, meta description, OpenGraph tags, and Google Fonts (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`).
- `src/index.css` — Added Tailwind v4 theme font variables, neutral stone canvas styling, and reduced-motion rule.
- `package.json` — Updated `dev` script to `tsx server.ts`, added `start` and `test:lesson7`.
- `src/App.tsx` — Added Voice Architecture Lab shell with preserved navigation slots and default Lesson 7 view.

## Key Business Invariants

1. **Authoritative Server Pricing:** `calculate_order_total` reads prices only from `MENU_ITEMS` on the server; client prices/totals are ignored by both the router and the service.
2. **15-Minute Quote Expiry:** Quotations include `createdAt` and `expiresAt` (`+15 min`). `place_order` rejects expired quotes with HTTP `409 QUOTE_EXPIRED`.
3. **Read-Only Availability Check:** `check_delivery_availability` returns matching slots with `slotReserved: false` and never increments `reservedCount`.
4. **Explicit Approval Gate:** `place_order` requires `explicitApproval === true` before validating or reserving any slot; otherwise it returns `400 APPROVAL_REQUIRED`.
5. **Duplicate Order Prevention:** Orders are indexed by both `quoteId` and `idempotencyKey`. Repeated placement returns `409 DUPLICATE_ORDER` without changing slot counts.
6. **Secret & PII Redaction:** `redactForLog` scrubs API key patterns, bearer tokens, and sensitive object keys; confirmed orders and traces mask phone numbers and summarize street addresses.
