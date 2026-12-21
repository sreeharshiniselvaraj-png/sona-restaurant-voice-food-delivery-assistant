import { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import type { ConfirmedOrder, ToolTraceEntry } from '../types';

interface ToolTracePanelProps {
  traces: ToolTraceEntry[];
  orders: ConfirmedOrder[];
  onResetSimulation: () => Promise<void>;
  resetting: boolean;
}

export function ToolTracePanel({
  traces,
  orders,
  onResetSimulation,
  resetting,
}: ToolTracePanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <section aria-labelledby="trace-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-stone-200 pb-4">
          <div>
            <h2 id="trace-heading" className="font-display text-2xl font-semibold text-stone-900">
              Backend Tool Execution Trace
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Every call is executed by the Express backend using local sample data · Sensitive fields and API keys are redacted
            </p>
          </div>
          <button
            type="button"
            disabled={resetting}
            onClick={onResetSimulation}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {resetting ? 'Resetting…' : 'Reset Simulation Data'}
          </button>
        </div>

        {traces.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white px-6 py-10 text-center">
            <p className="text-sm font-medium text-stone-900">No backend tool calls recorded yet</p>
            <p className="mt-1 text-xs text-stone-500">
              Add South Indian menu items and run Calculate Order Total or Check Delivery Availability in the Order Practice tab to inspect live client-delegation traces.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white divide-y divide-stone-200">
            {traces.map((entry) => {
              const isExpanded = expandedId === entry.traceId;
              const isSuccess = entry.status === 'SUCCESS';
              return (
                <div key={entry.traceId} className="px-4 py-3.5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                        <span className="font-mono font-semibold text-stone-900">
                          {entry.toolName}
                        </span>
                        <span className="text-stone-300">·</span>
                        <span
                          className={`text-xs font-semibold ${
                            isSuccess ? 'text-emerald-800' : 'text-rose-700'
                          }`}
                        >
                          {isSuccess ? 'Success' : `Rejected (${entry.errorCode ?? 'ERROR'})`}
                        </span>
                        <span className="text-stone-300">·</span>
                        <span className="text-xs text-amber-800 font-medium">
                          LOCAL SIMULATION
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500 font-mono tabular-nums">
                        {entry.traceId} · {new Date(entry.timestamp).toLocaleTimeString()} · {entry.durationMs} ms · Live delegation: false
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : entry.traceId)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 whitespace-nowrap shrink-0 self-start sm:self-center"
                    >
                      {isExpanded ? 'Hide payload' : 'Inspect payload'}
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {entry.errorMessage && (
                    <p className="mt-2 text-xs text-rose-700">{entry.errorMessage}</p>
                  )}

                  {isExpanded && (
                    <div className="mt-3 grid grid-cols-1 gap-3 border-t border-stone-100 pt-3 md:grid-cols-2">
                      <div>
                        <p className="mb-1 text-xs font-semibold text-stone-600">
                          Redacted Request Summary
                        </p>
                        <pre className="overflow-x-auto rounded-lg bg-stone-900 p-3 font-mono text-[11px] leading-relaxed text-stone-100">
                          {JSON.stringify(entry.requestSummary, null, 2)}
                        </pre>
                      </div>
                      <div>
                        <p className="mb-1 text-xs font-semibold text-stone-600">
                          Backend Response Summary
                        </p>
                        <pre className="overflow-x-auto rounded-lg bg-stone-900 p-3 font-mono text-[11px] leading-relaxed text-stone-100">
                          {JSON.stringify(entry.responseSummary, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="saved-orders-heading" className="space-y-4">
        <div className="border-b border-stone-200 pb-3">
          <h3 id="saved-orders-heading" className="font-display text-xl font-semibold text-stone-900">
            Stored Local Orders
          </h3>
          <p className="mt-0.5 text-xs text-stone-600">
            Simulated orders saved in local server memory for this session · Not transmitted to any real restaurant
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white px-6 py-8 text-center">
            <p className="text-sm text-stone-600">No simulated orders confirmed yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                <tr>
                  <th className="px-4 py-3">Order Reference</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Delivery Slot</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {orders.map((order) => (
                  <tr key={order.orderId} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-stone-900">
                      {order.orderId}
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-700">
                      {order.customer.name} · {order.customer.area} ({order.customer.postalCode})
                      <div className="font-mono text-[11px] text-stone-500">
                        {order.customer.phoneMasked}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-700">
                      {order.deliverySlot.label}
                      <div className="font-mono text-[11px] text-emerald-800">
                        {order.deliverySlot.windowStart}–{order.deliverySlot.windowEnd} · Reserved
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-700">
                      {order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-stone-900">
                      ₹{order.totalInr.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
