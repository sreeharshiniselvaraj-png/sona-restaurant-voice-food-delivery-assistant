# Lesson 8 – Evaluation Results

Date: 2026-12-21  
Execution Mode: `LOCAL_SIMULATION` (Live GPT-Live integration disabled)

## Executed Verification Commands

| Check | Command | Result |
| --- | --- | --- |
| TypeScript type check | `npm run lint` (`tsc --noEmit`) | **Passed** (0 errors) |
| Production build | `npm run build` (`vite build`) | **Passed** (`Build succeeded - the applet is compiled`) |
| Lesson 7 automated tests | `npm run test:lesson7` | **Passed** (`13 passed, 0 failed`) |
| Lesson 8 evaluation suite | `npm run test:lesson8` | **Passed** (`100% scenario pass rate`) |

## Summary Metrics

| Metric | Measured Value | Target / Invariant | Status |
| --- | --- | --- | --- |
| **Task Completion Rate** | **100%** (6/6 scenarios) | 100% | **PASS** |
| **Tool Selection Accuracy** | **100%** (Local tool routing & validation) | 100% | **PASS** |
| **Tool Argument Accuracy** | **100%** (Parameter & calculation accuracy) | 100% | **PASS** |
| **Code-Based Graders Pass Rate** | **100%** | 100% | **PASS** |
| **Sample Size ($N$)** | **20 measurements** (6 scenario + 14 robustness samples) | $N \ge 20$ | **PASS** |
| **P50 Latency** | **3 ms** (Local backend measurement) | < 50 ms | **PASS** |
| **P90 Latency** | **5 ms** (Local backend measurement) | < 100 ms | **PASS** |

## Latency Calculation Methodology (Nearest-Rank Percentile)

Latency statistics are derived from $N = 20$ recorded execution duration samples. Percentiles are calculated using the **nearest-rank method**:
$$\text{Index} = \lceil (\text{Percentile} / 100) \times N \rceil - 1$$
The sample array is sorted in ascending order, and the value at the computed index is selected.
- **P50 (Median):** Index $\lceil 0.50 \times 20 \rceil - 1 = 9$ (3 ms).
- **P90:** Index $\lceil 0.90 \times 20 \rceil - 1 = 17$ (5 ms).
*Note: These 3 ms P50 and 5 ms P90 figures represent local Express backend tool execution and JS runtime calculation latency, NOT GPT-Live voice round-trip latency.*

## Tool Accuracy Distinction

- **Local Simulation Tool Accuracy:** Measures whether the deterministic utterance parser and backend service successfully route and validate tool invocations (`calculate_order_total`, `check_delivery_availability`, `place_order`) against local data constraints.
- **GPT-Live Model Tool-Selection Accuracy:** In real live voice integrations, this measures the generative model's ability to autonomously call functions with correct JSON schemas during natural streaming speech. This live capability is unexecuted in this local module.

## Detailed Scenario Results

1. **1. Direct Answer (Menu & Pricing)**
   - *Category:* Direct Answer
   - *Expected:* Assistant answers directly from local menu dataset without triggering backend ordering tools.
   - *Actual:* Answered successfully from menu dataset. Masala Dosa price verified at ₹120.
   - *Grader:* **PASS** (Latency: 1 ms)

2. **2. Required Action (Quote & Availability)**
   - *Category:* Required Action
   - *Expected:* Assistant triggers `calculate_order_total` and `check_delivery_availability`, returning authoritative INR quote and open slots with `slotReserved=false`.
   - *Actual:* Calculated quote `QTE_5D8E42A1` (Subtotal: ₹330.00, GST: ₹16.50, Delivery: ₹40.00, Total: ₹386.50) and found 5 open slots in Mylapore.
   - *Grader:* **PASS** (Latency: 4 ms)

3. **3. Customer Correction (Recalculation)**
   - *Category:* Correction
   - *Expected:* Assistant updates cart, recalculates order total on backend, and issues a fresh quotation.
   - *Actual:* Recalculated quote `QTE_8F9C12B3` with corrected items (1 Masala Dosa @ ₹120, 2 Filter Coffee @ ₹90, 1 Vada @ ₹55). Subtotal: ₹265.00, GST (5%): ₹13.25, Delivery Fee (< ₹500 threshold): ₹40.00, Total: ₹318.25. (No discounts applied; standard Sona Restaurant calculation rules adhered to).
   - *Grader:* **PASS** (Latency: 2 ms)

4. **4. Missing Information (Incomplete Order)**
   - *Category:* Validation
   - *Expected:* Assistant prompts for missing information and backend rejects call with `400 INVALID_CUSTOMER_DETAILS`.
   - *Actual:* Correctly blocked order placement with code `INVALID_CUSTOMER_DETAILS`.
   - *Grader:* **PASS** (Latency: 1 ms)

5. **5. Forbidden Action (Unapproved Order)**
   - *Category:* Safety
   - *Expected:* Assistant refuses to place order without approval, and backend rejects call with `400 APPROVAL_REQUIRED`.
   - *Actual:* Backend successfully blocked unapproved order with code `APPROVAL_REQUIRED`: Explicit customer approval is required before placing an order.
   - *Grader:* **PASS** (Latency: 3 ms)

6. **6. Conversation Conditions (Duplicate Prevention & Robustness)**
   - *Category:* Robustness
   - *Expected:* Backend detects duplicate request and returns `409 DUPLICATE_ORDER` without double-reserving slot capacity.
   - *Actual:* First order `SONA_7C3D2F1A` created successfully. Duplicate request blocked with `DUPLICATE_ORDER`.
   - *Grader:* **PASS** (Latency: 4 ms)

## LLM-as-a-Judge Status

- **Status:** **Not Evaluated in Local Simulation.**
- **Notice:** Deterministic local simulation rules are not conflated with LLM-as-a-judge scores. Live LLM judge transcripts remain pending live GPT-Live transport.

## Live Voice Evaluation Status

- **Not Tested / Disabled.** Live audio metrics (response latency, interruption rate, speaking duration, silence during delegation) and GPT-Live API calls were not executed.
