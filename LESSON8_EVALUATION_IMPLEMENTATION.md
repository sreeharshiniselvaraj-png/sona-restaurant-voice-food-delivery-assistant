# Lesson 8 – Evaluation Harness Implementation Notes

## Architecture & Module Isolation

Lesson 8 implements a robust, isolated local simulation evaluation harness for the **Lesson 7 – Sona Restaurant Food Delivery Assistant** module, strictly adhering to the evaluation constitution of Lesson 8.

- **Isolation:** Created under `src/lesson8/` without modifying any Lesson 5, Lesson 6, or Lesson 7 business logic, services, or UI components.
- **Backend Reusability:** Reuses `SonaOrderService` and `parseCustomerUtterance` from Lesson 7 to execute deterministic tool calls and conversation simulation.

## Components Implemented

1. **Evaluation Engine (`src/lesson8/evaluator.ts`)**:
   - Executes the 6 required scenarios:
     1. *Direct Answer* (menu lookup & pricing)
     2. *Required Action* (quote calculation & delivery availability check)
     3. *Customer Correction* (cart modification and requotation)
     4. *Missing Information* (blocking order placement without items/address)
     5. *Forbidden Action* (blocking order placement without explicit customer approval)
     6. *Conversation Conditions* (duplicate order prevention & idempotency guard)
   - Implements code-based programmatic graders for pricing authority, expiry validation, approval gates, duplicate blocking, and PII redaction.
   - Measures backend tool execution and utterance processing latency across $N \ge 15$ samples, calculating **P50** and **P90** latencies.
   - Computes task completion rate, tool selection accuracy, and tool argument accuracy.
   - Houses a separate LLM-as-a-judge stub clearly labeled as unexecuted in local simulation.

2. **Backend API (`src/lesson8/routes.ts` & `server.ts`)**:
   - Exposed at `/api/lesson8/run` and `/api/lesson8/status`.
   - Mounted in Express server.

3. **Evaluation Dashboard UI (`src/lesson8/Lesson8EvalView.tsx`)**:
   - Readable UI view in the Voice Architecture Lab providing summary metric cards (Task Completion, Tool Selection, Tool Argument Accuracy, P50/P90 Latency), a scenarios results table with expected/actual behaviors and grader status, latency statistics with sample size ($N$), and an LLM-as-a-judge notice card.

4. **Automated Test Script (`src/lesson8/eval.test.ts`)**:
   - Executable via `npm run test:lesson8` to verify 100% scenario pass rates and metric invariants.
