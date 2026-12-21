import type { Lesson7StatusResponse } from '../types';

interface ArchitectureGuideProps {
  status: Lesson7StatusResponse | null;
}

const WORKFLOW_STEPS = [
  { step: 1, title: 'Start conversation', detail: 'Customer opens Lesson 7 and initiates a Sona Restaurant food-ordering session.' },
  { step: 2, title: 'Collect customer details', detail: 'Name, 10-digit Indian phone, street address, area, and 6-digit PIN code.' },
  { step: 3, title: 'Collect items and quantities', detail: 'Customer selects South Indian dishes from the local menu or types them naturally.' },
  { step: 4, title: 'Check completeness', detail: 'Assistant checks that items and delivery details are ready before quoting.' },
  { step: 5, title: 'Calculate order total', detail: 'Backend tool calculate_order_total computes authoritative INR subtotal, 5% GST, fee, and 15-minute expiry.' },
  { step: 6, title: 'Check delivery availability', detail: 'Backend tool check_delivery_availability inspects local slots without reserving one.' },
  { step: 7, title: 'Present quotation & slots', detail: 'Assistant shares the itemized quote, expiry countdown, and open delivery windows.' },
  { step: 8, title: 'Explicit customer approval', detail: 'Customer must explicitly check approval for the quoted total and chosen delivery slot.' },
  { step: 9, title: 'Backend validation', detail: 'place_order verifies approval, customer input, quote validity/expiry, slot capacity, and duplicate key.' },
  { step: 10, title: 'Reserve slot & save order', detail: 'Only now is the delivery slot reserved and the simulated order saved in local memory.' },
  { step: 11, title: 'Confirm order reference', detail: 'Assistant reads back the generated order ID and simulated confirmation receipt.' },
];

export function ArchitectureGuide({ status }: ArchitectureGuideProps) {
  return (
    <div className="space-y-8">
      {/* Beginner-friendly overview */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-stone-900">
            How Client Delegation Works
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
            In <strong>client delegation</strong>, the live voice assistant focuses on talking
            naturally with the customer and deciding <em>when</em> a backend action is needed.
            When it needs reliable facts—like calculating an INR total, checking open delivery
            windows, or saving an approved order—it sends a tool-call request to your client
            application. Your client app invokes the Express backend, which enforces all pricing,
            validation, expiry, and approval rules before returning the result.
          </p>
        </div>

        {/* Clean inline SVG architecture diagram */}
        <div className="overflow-x-auto pt-2">
          <svg
            viewBox="0 0 820 190"
            className="w-full min-w-[680px] h-auto"
            role="img"
            aria-label="Client delegation sequence diagram showing Customer, Voice Assistant, Browser Client App, and Express Backend Tools"
          >
            <defs>
              <marker id="arrow-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#14532d" />
              </marker>
              <marker id="arrow-stone" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#57534e" />
              </marker>
            </defs>

            {/* Nodes */}
            <rect x="16" y="42" width="146" height="96" rx="10" fill="#ffffff" stroke="#d6d3d1" strokeWidth="1.5" />
            <text x="89" y="80" textAnchor="middle" fill="#1c1917" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Customer</text>
            <text x="89" y="100" textAnchor="middle" fill="#57534e" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">Speaks order &amp;</text>
            <text x="89" y="116" textAnchor="middle" fill="#57534e" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">explicit approval</text>

            <rect x="220" y="42" width="160" height="96" rx="10" fill="#fafaf9" stroke="#d6d3d1" strokeWidth="1.5" strokeDasharray="5 4" />
            <text x="300" y="76" textAnchor="middle" fill="#1c1917" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Voice Assistant</text>
            <text x="300" y="96" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Simulated locally</text>
            <text x="300" y="114" textAnchor="middle" fill="#57534e" fontSize="10.5" fontFamily="Plus Jakarta Sans, sans-serif">(Live GPT-Live off)</text>

            <rect x="438" y="42" width="154" height="96" rx="10" fill="#ecfdf5" stroke="#14532d" strokeWidth="1.5" />
            <text x="515" y="76" textAnchor="middle" fill="#14532d" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Client App</text>
            <text x="515" y="96" textAnchor="middle" fill="#166534" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">Handles delegated</text>
            <text x="515" y="112" textAnchor="middle" fill="#166534" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">tool calls safely</text>

            <rect x="650" y="28" width="154" height="124" rx="10" fill="#14532d" />
            <text x="727" y="58" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Express Backend</text>
            <text x="727" y="80" textAnchor="middle" fill="#d1fae5" fontSize="10.5" fontFamily="JetBrains Mono, monospace">calculate_order_total</text>
            <text x="727" y="100" textAnchor="middle" fill="#d1fae5" fontSize="10.5" fontFamily="JetBrains Mono, monospace">check_delivery_slot</text>
            <text x="727" y="120" textAnchor="middle" fill="#d1fae5" fontSize="10.5" fontFamily="JetBrains Mono, monospace">place_order</text>
            <text x="727" y="139" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">Authoritative local data</text>

            {/* Forward Arrows */}
            <line x1="162" y1="76" x2="218" y2="76" stroke="#57534e" strokeWidth="1.5" markerEnd="url(#arrow-stone)" />
            <text x="190" y="68" textAnchor="middle" fill="#57534e" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">order</text>

            <line x1="380" y1="76" x2="436" y2="76" stroke="#14532d" strokeWidth="1.5" markerEnd="url(#arrow-green)" />
            <text x="408" y="68" textAnchor="middle" fill="#14532d" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">delegate</text>

            <line x1="592" y1="76" x2="648" y2="76" stroke="#14532d" strokeWidth="1.5" markerEnd="url(#arrow-green)" />
            <text x="620" y="68" textAnchor="middle" fill="#14532d" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">POST /api</text>

            {/* Return Arrows */}
            <line x1="648" y1="112" x2="594" y2="112" stroke="#57534e" strokeWidth="1.5" markerEnd="url(#arrow-stone)" />
            <text x="621" y="128" textAnchor="middle" fill="#57534e" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">JSON result</text>

            <line x1="436" y1="112" x2="382" y2="112" stroke="#57534e" strokeWidth="1.5" markerEnd="url(#arrow-stone)" />
            <text x="409" y="128" textAnchor="middle" fill="#57534e" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">tool output</text>

            <line x1="218" y1="112" x2="164" y2="112" stroke="#57534e" strokeWidth="1.5" markerEnd="url(#arrow-stone)" />
            <text x="191" y="128" textAnchor="middle" fill="#57534e" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">spoken reply</text>

            {/* Footer note */}
            <text x="410" y="176" textAnchor="middle" fill="#57534e" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
              No OPENAI_API_KEY is exposed to the browser. Client-provided prices and totals are always ignored by the Express backend.
            </text>
          </svg>
        </div>
      </section>

      {/* Pattern Comparison */}
      <section className="space-y-3">
        <h3 className="font-display text-xl font-semibold text-stone-900">
          Delegation Pattern Comparison
        </h3>
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
              <tr>
                <th className="px-4 py-3">Pattern</th>
                <th className="px-4 py-3">Who executes tools</th>
                <th className="px-4 py-3">Role in this lab</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-xs">
              <tr className="bg-emerald-50/40">
                <td className="px-4 py-3 font-semibold text-emerald-950">Client Delegation</td>
                <td className="px-4 py-3 text-stone-700">Client app intercepts tool calls and calls your Express backend</td>
                <td className="px-4 py-3 font-medium text-emerald-900">Lesson 7 — Implemented here (Local Simulation)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-stone-900">Responses Delegation</td>
                <td className="px-4 py-3 text-stone-600">Upstream Responses API orchestrates structured reasoning/tools</td>
                <td className="px-4 py-3 text-stone-500">Lesson 6 — Preserved module slot (not present in snapshot)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-stone-900">Decisions Delegation</td>
                <td className="px-4 py-3 text-stone-600">Dedicated policy/guardrail decision layer validates transitions</td>
                <td className="px-4 py-3 text-stone-500">Lesson 6 — Preserved module slot (not present in snapshot)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 11-step workflow */}
      <section className="space-y-4">
        <h3 className="font-display text-xl font-semibold text-stone-900">
          11-Step Sona Restaurant Ordering Workflow
        </h3>
        <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => (
            <li
              key={item.step}
              className="rounded-xl border border-stone-200 bg-white p-4 space-y-1"
            >
              <p className="font-mono text-xs font-semibold text-emerald-900 tabular-nums">
                Step {String(item.step).padStart(2, '0')}
              </p>
              <h4 className="text-sm font-semibold text-stone-900">{item.title}</h4>
              <p className="text-xs leading-relaxed text-stone-600">{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Missing Live Schemas */}
      <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-6 space-y-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-amber-950">
            Why Live GPT-Live Integration Is Disabled
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-amber-900">
            In keeping with strict schema verification rules, no OpenAI event names, request
            properties, or tool payloads have been invented. The following items must be supplied
            and verified against official documentation before enabling live client delegation:
          </p>
        </div>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-amber-950">
          {(status?.missingLiveRequirements ?? [
            'Official GPT-Live session configuration schema for client-delegation tool registration.',
            'Verified OpenAI function-call tool definition schema.',
            'Verified inbound function-call event name and JSON argument envelope.',
            'Verified outbound function-call result event name and correlation ID format.',
            'Existing Voice Architecture Lab WebRTC/auth transport modules (absent in this fresh template).',
          ]).map((requirement) => (
            <li key={requirement}>{requirement}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
