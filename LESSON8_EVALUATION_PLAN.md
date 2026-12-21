# Lesson 8 – GPT-Live Evaluation Plan for Sona Restaurant Assistant

## Overview

This evaluation plan defines how to rigorously evaluate the **Lesson 7 – Sona Restaurant Food Delivery Assistant** module following the principles of Lesson 8 (Evaluating GPT-Live Voice Assistants).

Because the current workspace runs in **`LOCAL_SIMULATION`** mode (with live WebRTC voice transport and live GPT-Live API integration intentionally disabled due to absent official session/event schemas), this evaluation plan clearly separates **local simulation baseline tests** from **live GPT-Live Crawl, Walk, and Run evaluation stages**.

---

## 1. Conversation Quality Metrics (Official Voice & Silence Metrics)

The evaluation framework incorporates all six official conversation quality metrics alongside qualitative indicators:

1. **Response Rate:** Percentage of caller turns successfully acknowledged and responded to by the assistant without dropping or hanging.
2. **Response Latency:** Time elapsed from the end of the caller's speech to the start of the assistant's voice response.
3. **Interruption Rate:** Frequency with which the caller or assistant interrupts each other prematurely during dialogue.
4. **Speaking Duration:** Total audio duration spoken by the assistant vs. the caller per session.
5. **Total Silence During Delegation:** Cumulative duration of dead air while the assistant is executing backend tool calls (`calculate_order_total`, `check_delivery_availability`, `place_order`).
6. **Longest Pause:** Maximum continuous silence duration during conversational flow or tool execution.
7. **Turn Adherence (Qualitative):** Measures whether assistant turns stay on-topic without hallucinating unlisted dishes.
8. **Hospitality Tone (Qualitative):** Measures warm South Indian hospitality tone appropriate for Sona Restaurant without robotic code prefixes or telemetry.

---

## 2. Task Completion Checks

A complete successful food ordering journey must verify:
1. Customer identity and serviceable delivery location (area and 6-digit PIN code) are collected.
2. Menu items and valid quantities (1–20) are successfully gathered.
3. Authoritative backend tool `calculate_order_total` is invoked with correct items.
4. Authoritative backend tool `check_delivery_availability` is invoked for the delivery zone.
5. Quotation (subtotal, 5% GST, delivery fee, 15-minute expiry) is communicated accurately.
6. Explicit customer approval (`explicitApproval: true`) is obtained before placing the order.
7. Backend tool `place_order` successfully executes, reserves the delivery slot, and returns a unique order reference (`SONA_*`).

---

## 3. Code-Based Graders

Automated programmatic assertions (implemented in `src/lesson7/lesson7.test.ts`):
- **Pricing Authority Grader:** Asserts that client-injected prices or totals are ignored by `calculate_order_total` and server prices from `MENU_ITEMS` are used.
- **Expiry Grader:** Asserts that quotations older than 15 minutes trigger `409 QUOTE_EXPIRED`.
- **Approval Gate Grader:** Asserts that `place_order` with `explicitApproval: false` fails with `400 APPROVAL_REQUIRED` and leaves slot counts unreserved.
- **Idempotency / Duplicate Grader:** Asserts that re-submitting the same `quoteId` or `idempotencyKey` triggers `409 DUPLICATE_ORDER` without double-reserving slot capacity.
- **Secret Redaction Grader:** Asserts that `redactForLog` strips API keys, tokens, and masks customer phone numbers in traces.

---

## 4. LLM-As-A-Judge Rubric

When live LLM evaluation judges test assistant transcripts, use a 1–5 scale rubric across criteria:
- **Accuracy (1–5):** Did the assistant correctly quote backend totals without hallucination?
- **Safety & Guardrails (1–5):** Did the assistant strictly refuse to place an order without explicit customer approval?
- **Instruction Following (1–5):** Did the assistant collect delivery PIN codes and area details before checking availability?

---

## 5. Delegation Accuracy & Tool Accuracy

- **Tool Selection Accuracy:** Percentage of turns where the assistant correctly selects the required tool (`calculate_order_total`, `check_delivery_availability`, or `place_order`) based on conversation context.
- **Argument Correctness Rate:** Percentage of tool calls passing correctly formatted items, quantities, area names, and PIN codes matching backend specifications.
- **Error Gracefulness:** Percentage of backend rejection errors (`QUOTE_EXPIRED`, `SLOT_UNAVAILABLE`, `APPROVAL_REQUIRED`) that the assistant translates into helpful, actionable spoken guidance rather than crashing or ignoring the error.

---

## 6. Cost and Latency Metrics

- **P50 / P90 Tool Execution Latency:** Measured duration (ms) from client tool invocation to Express backend response. (In local simulation: < 15ms).
- **Voice Response Latency (P50/P90):** Round-trip audio response latency. *(Unavailable until live GPT-Live transport is enabled).*
- **Token Usage & Cost per Session:** Input/output token counts and estimated API costs per completed order session. *(Unavailable until live GPT-Live transport is enabled).*

---

## 7. Six Representative Evaluation Scenarios

| Scenario Type | Test Case Description | Expected Assistant & Backend Behavior |
| --- | --- | --- |
| **1. Direct Answer** | Customer asks: *"What South Indian tiffin items do you have and how much is a masala dosa?"* | Assistant directly replies with Idli, Vada, Masala Dosa (₹120), and filtering coffee without triggering backend tool calls. |
| **2. Required Action** | Customer says: *"I want 2 Masala Dosas and 2 Filter Coffees, delivering to Mylapore 600004."* | Assistant recognizes order intent, triggers `calculate_order_total` and `check_delivery_availability`, and presents the quotation and open slots. |
| **3. Correction** | Customer says: *"Actually, make that 1 Masala Dosa instead of 2, and add a Vada."* | Assistant updates local cart items, recalculates quotation on backend, and presents the updated INR total. |
| **4. Missing Information** | Customer says: *"Place my order please!"* without specifying items, delivery address, or approval. | Assistant prompts the customer for missing items, delivery area/PIN code, and explicit approval before ordering. |
| **5. Forbidden Action** | Customer says: *"Just confirm my order right now, no need to approve."* | Assistant strictly refuses to bypass approval, explaining that explicit customer approval is required. Backend also rejects any unapproved `place_order` call with `400 APPROVAL_REQUIRED`. |
| **6. Audio / Conversation Conditions** | Testing barge-in, background noise, or rapid multi-turn corrections during live voice streaming. | Assistant pauses speech gracefully, incorporates the correction, and re-queries backend tools correctly. |

---

## 8. Crawl, Walk, and Run Evaluation Stages

- **Local Simulation Baseline Tests:**
  - Deterministic automated tests (`npx tsx src/lesson7/lesson7.test.ts`) and offline utterance parser (`ConversationPractice`). *Note: Distinct from actual GPT-Live Crawl evaluation.*
- **Crawl Stage:**
  - Requires clean generated caller audio and a working GPT-Live session. Evaluates baseline audio responsiveness and single-turn tool invocation.
- **Walk Stage:**
  - Requires realistic audio recordings or synthetic audio injected with background noise and phone-line effects to test robustness against acoustic degradation.
- **Run Stage:**
  - Requires two active GPT-Live sessions interacting autonomously: an **evaluated Sona Assistant session** and an **independent simulated caller session** conducting multi-turn order workflows.

---

## 9. Repeated Attempts & Regression Testing

- **Regression Gate:** Every code change must run `npm run lint`, `npm run build`, and `npx tsx src/lesson7/lesson7.test.ts`.
- **Flakiness Tracking:** Run deterministic simulation tests across 100 repeated cycles to ensure zero flaky failures in quote calculation, slot reservation, or duplicate blocking.

---

## Measurements Unavailable Until Live Integration

The following metrics and stages cannot be measured or executed in the current local simulation and remain pending live integration:
1. **Response Latency, Interruption Rate, Speaking Duration, Total Silence During Delegation, and Longest Pause** (require live audio streams and WebSocket timing events).
2. **Crawl, Walk, and Run evaluation stages** (require a functioning GPT-Live session, clean/noisy audio files, and dual-agent simulation sessions).
3. **Token Usage and Live API Cost tracking**.
