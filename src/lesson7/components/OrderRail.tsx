import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  ConfirmedOrder,
  CustomerDetails,
  DeliveryAvailabilityResult,
  MenuItem,
  OrderQuotation,
} from '../types';

const SAMPLE_AREAS = [
  { area: 'Mylapore', postalCode: '600004' },
  { area: 'Adyar', postalCode: '600020' },
  { area: 'T. Nagar', postalCode: '600017' },
  { area: 'Indiranagar', postalCode: '560038' },
  { area: 'Jayanagar', postalCode: '560011' },
];

function formatCountdown(remainingMs: number): string {
  const safe = Math.max(0, Math.floor(remainingMs / 1000));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface OrderRailProps {
  menu: MenuItem[];
  quantities: Record<string, number>;
  customer: CustomerDetails;
  onChangeCustomer: (next: CustomerDetails) => void;
  onChangeQuantity: (itemId: string, nextQuantity: number) => void;
  onClearCart: () => void;
  quotation: OrderQuotation | null;
  availability: DeliveryAvailabilityResult | null;
  selectedSlotId: string;
  onSelectSlot: (slotId: string) => void;
  explicitApproval: boolean;
  onChangeApproval: (approved: boolean) => void;
  confirmedOrder: ConfirmedOrder | null;
  onCalculateQuote: () => Promise<void>;
  onCheckAvailability: () => Promise<void>;
  onPlaceOrder: () => Promise<void>;
  onTestDuplicateOrder: () => Promise<void>;
  onStartNewOrder: () => void;
  busyAction: 'quote' | 'availability' | 'place' | 'duplicate' | null;
  errorMessage: string | null;
  errorDetails?: string[];
  successNotice: string | null;
}

export function OrderRail({
  menu,
  quantities,
  customer,
  onChangeCustomer,
  onChangeQuantity,
  onClearCart,
  quotation,
  availability,
  selectedSlotId,
  onSelectSlot,
  explicitApproval,
  onChangeApproval,
  confirmedOrder,
  onCalculateQuote,
  onCheckAvailability,
  onPlaceOrder,
  onTestDuplicateOrder,
  onStartNewOrder,
  busyAction,
  errorMessage,
  errorDetails,
  successNotice,
}: OrderRailProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!quotation || confirmedOrder) {
      return;
    }
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quotation, confirmedOrder]);

  const menuById = new Map(menu.map((m) => [m.id, m]));
  const selectedItems = Object.entries(quantities)
    .filter(([, qty]) => qty > 0)
    .map(([itemId, qty]) => ({
      itemId,
      qty,
      item: menuById.get(itemId),
    }))
    .filter((entry) => Boolean(entry.item));

  const quoteRemainingMs = quotation
    ? Date.parse(quotation.expiresAt) - nowMs
    : 0;
  const quoteExpired = Boolean(quotation && quoteRemainingMs <= 0);

  const selectedSlot = availability?.slots.find((s) => s.slotId === selectedSlotId);
  const canPlaceOrder = Boolean(
    !confirmedOrder &&
      quotation &&
      !quoteExpired &&
      availability?.serviceable &&
      selectedSlot?.available &&
      explicitApproval &&
      busyAction === null,
  );

  return (
    <aside
      aria-label="Current order summary, quotation, and customer approval"
      className="space-y-5 xl:sticky xl:top-6"
    >
      {/* Inline feedback messages */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold">Action rejected by backend</p>
              <p>{errorMessage}</p>
              {errorDetails && errorDetails.length > 1 && (
                <ul className="list-disc pl-4 space-y-0.5">
                  {errorDetails.slice(1).map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {successNotice && !errorMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <p>{successNotice}</p>
          </div>
        </div>
      )}

      {/* Order Confirmation View */}
      {confirmedOrder ? (
        <div className="rounded-xl border border-emerald-200 bg-white overflow-hidden">
          <div className="bg-emerald-900 px-5 py-4 text-white">
            <p className="text-xs font-medium text-emerald-200">
              Confirmed · Local Simulation
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold">
              Order {confirmedOrder.orderId}
            </h2>
            <p className="mt-1 text-xs text-emerald-100">
              Delivery slot reserved on the local server dataset.
            </p>
          </div>

          <div className="p-5 space-y-4 text-xs">
            <div className="space-y-1 border-b border-stone-200 pb-3">
              <p className="font-semibold text-stone-900">{confirmedOrder.customer.name}</p>
              <p className="text-stone-600">
                {confirmedOrder.customer.area} · {confirmedOrder.customer.postalCode}
              </p>
              <p className="font-mono text-stone-500">
                Phone: {confirmedOrder.customer.phoneMasked}
              </p>
            </div>

            <div className="space-y-1.5 border-b border-stone-200 pb-3">
              <p className="font-semibold text-stone-900">Reserved Delivery Slot</p>
              <p className="text-stone-700">
                {confirmedOrder.deliverySlot.label} ({confirmedOrder.deliverySlot.windowStart}–
                {confirmedOrder.deliverySlot.windowEnd})
              </p>
              <p className="font-medium text-emerald-800">
                Slot status: Reserved after explicit approval
              </p>
            </div>

            <div className="space-y-1.5 border-b border-stone-200 pb-3">
              {confirmedOrder.items.map((item) => (
                <div key={item.itemId} className="flex justify-between gap-2 text-stone-700">
                  <span>
                    {item.quantity}× {item.name}
                  </span>
                  <span className="font-mono tabular-nums">₹{item.lineTotalInr.toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 text-sm font-semibold text-stone-900">
                <span>Total Paid (Simulated)</span>
                <span className="font-mono tabular-nums">₹{confirmedOrder.totalInr.toFixed(2)}</span>
              </div>
            </div>

            <p className="text-[11px] leading-relaxed text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
              {confirmedOrder.disclaimer}
            </p>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={onTestDuplicateOrder}
                className="w-full min-h-[40px] rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
              >
                {busyAction === 'duplicate'
                  ? 'Testing duplicate guard…'
                  : 'Verify Duplicate Order Prevention'}
              </button>
              <button
                type="button"
                onClick={onStartNewOrder}
                className="w-full min-h-[40px] rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
              >
                Start New Simulated Order
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-stone-200 bg-white divide-y divide-stone-200">
          {/* Step A: Customer Order Details */}
          <div className="p-5 space-y-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-stone-900">
                Customer Details
              </h2>
              <p className="text-xs text-stone-500">
                Use sample test details only — never real customer data
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
              <div>
                <label htmlFor="sona-name" className="block text-xs font-medium text-stone-700 mb-1">
                  Full name
                </label>
                <input
                  id="sona-name"
                  type="text"
                  value={customer.name}
                  onChange={(e) => onChangeCustomer({ ...customer, name: e.target.value })}
                  placeholder="e.g., Priya Raman (Sample)"
                  className="w-full min-h-[38px] rounded-lg border border-stone-300 bg-white px-3 text-xs text-stone-900 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
                />
              </div>

              <div>
                <label htmlFor="sona-phone" className="block text-xs font-medium text-stone-700 mb-1">
                  Mobile number (10 digits)
                </label>
                <input
                  id="sona-phone"
                  type="tel"
                  value={customer.phone}
                  onChange={(e) => onChangeCustomer({ ...customer, phone: e.target.value })}
                  placeholder="e.g., 9876543210"
                  className="w-full min-h-[38px] rounded-lg border border-stone-300 bg-white px-3 font-mono text-xs text-stone-900 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
                />
              </div>

              <div>
                <label htmlFor="sona-address" className="block text-xs font-medium text-stone-700 mb-1">
                  Delivery street address
                </label>
                <input
                  id="sona-address"
                  type="text"
                  value={customer.address}
                  onChange={(e) => onChangeCustomer({ ...customer, address: e.target.value })}
                  placeholder="e.g., 14 Luz Church Road, Flat 2B"
                  className="w-full min-h-[38px] rounded-lg border border-stone-300 bg-white px-3 text-xs text-stone-900 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="sona-area" className="block text-xs font-medium text-stone-700 mb-1">
                    Area
                  </label>
                  <input
                    id="sona-area"
                    type="text"
                    value={customer.area}
                    onChange={(e) => onChangeCustomer({ ...customer, area: e.target.value })}
                    placeholder="Mylapore"
                    className="w-full min-h-[38px] rounded-lg border border-stone-300 bg-white px-3 text-xs text-stone-900 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
                  />
                </div>
                <div>
                  <label htmlFor="sona-pin" className="block text-xs font-medium text-stone-700 mb-1">
                    PIN code
                  </label>
                  <input
                    id="sona-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={customer.postalCode}
                    onChange={(e) =>
                      onChangeCustomer({
                        ...customer,
                        postalCode: e.target.value.replace(/\D/g, '').slice(0, 6),
                      })
                    }
                    placeholder="600004"
                    className="w-full min-h-[38px] rounded-lg border border-stone-300 bg-white px-3 font-mono text-xs text-stone-900 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {SAMPLE_AREAS.map((preset) => (
                  <button
                    key={preset.postalCode}
                    type="button"
                    onClick={() =>
                      onChangeCustomer({
                        ...customer,
                        area: preset.area,
                        postalCode: preset.postalCode,
                      })
                    }
                    className="rounded-md bg-stone-100 px-2 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 whitespace-nowrap"
                  >
                    {preset.area}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step B: Current Order Summary */}
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-stone-900">Current Order</h3>
              {selectedItems.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 rounded"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>

            {selectedItems.length === 0 ? (
              <p className="text-xs text-stone-500 py-2">
                No items selected yet. Add dishes from the Sona Restaurant menu or type them in Conversation Practice.
              </p>
            ) : (
              <ul className="space-y-2 text-xs">
                {selectedItems.map(({ itemId, qty, item }) => (
                  <li key={itemId} className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-medium text-stone-900">{item!.name}</span>
                      <span className="ml-1.5 text-stone-500 font-mono tabular-nums">
                        × {qty}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-stone-700 tabular-nums">
                        ₹{(item!.priceInr * qty).toFixed(0)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${item!.name}`}
                        onClick={() => onChangeQuantity(itemId, 0)}
                        className="text-stone-400 hover:text-rose-700 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 rounded"
                      >
                        ×
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              disabled={busyAction !== null || selectedItems.length === 0}
              onClick={onCalculateQuote}
              className="w-full min-h-[40px] rounded-lg border border-emerald-900 bg-white px-4 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-stone-200 disabled:text-stone-400 disabled:hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
            >
              {busyAction === 'quote'
                ? 'Calculating on backend…'
                : 'Calculate Order Total'}
            </button>
          </div>

          {/* Step C: Quotation Breakdown */}
          {quotation && (
            <div className="p-5 space-y-2.5 bg-stone-50/70">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-stone-900">Quotation Breakdown</h3>
                <span className="font-mono text-[11px] font-medium text-stone-500">
                  {quotation.quoteId}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <Clock className="h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
                {quoteExpired ? (
                  <span className="font-semibold text-rose-700">
                    Expired — recalculate quotation before ordering
                  </span>
                ) : (
                  <span className="text-stone-700 font-mono tabular-nums">
                    Expires in {formatCountdown(quoteRemainingMs)} (15-min limit)
                  </span>
                )}
              </div>

              <dl className="space-y-1.5 pt-1 text-xs">
                <div className="flex justify-between text-stone-600">
                  <dt>Subtotal</dt>
                  <dd className="font-mono tabular-nums text-stone-900">
                    ₹{quotation.subtotalInr.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between text-stone-600">
                  <dt>Tax ({quotation.taxRatePercent}% GST)</dt>
                  <dd className="font-mono tabular-nums text-stone-900">
                    ₹{quotation.taxInr.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between text-stone-600">
                  <dt>
                    Delivery fee
                    {quotation.deliveryFeeInr === 0 ? ' (Free ≥ ₹500)' : ''}
                  </dt>
                  <dd className="font-mono tabular-nums text-stone-900">
                    ₹{quotation.deliveryFeeInr.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-2 text-sm font-semibold text-stone-900">
                  <dt>Total ({quotation.currency})</dt>
                  <dd className="font-mono tabular-nums">
                    ₹{quotation.totalInr.toFixed(2)}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {/* Step D: Delivery Availability */}
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-stone-900 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-stone-500" aria-hidden="true" />
                Delivery Availability
              </h3>
            </div>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={onCheckAvailability}
              className="w-full min-h-[40px] rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
            >
              {busyAction === 'availability'
                ? 'Checking local slots…'
                : 'Check Delivery Availability'}
            </button>

            {availability && (
              <div className="space-y-2.5 pt-1">
                {!availability.serviceable ? (
                  <p className="text-xs text-rose-700">{availability.notice}</p>
                ) : (
                  <>
                    <p className="text-[11px] leading-relaxed text-stone-600">
                      {availability.area} ({availability.postalCode}) · Est.{' '}
                      {availability.estimatedDeliveryWindow}.{' '}
                      <span className="font-semibold text-stone-800">
                        Not reserved until order is placed.
                      </span>
                    </p>

                    <div className="space-y-1.5" role="radiogroup" aria-label="Select delivery slot">
                      {availability.slots.map((slot) => {
                        const selected = selectedSlotId === slot.slotId;
                        return (
                          <button
                            key={slot.slotId}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={!slot.available}
                            onClick={() => onSelectSlot(slot.slotId)}
                            className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 ${
                              !slot.available
                                ? 'cursor-not-allowed border-stone-200 bg-stone-50 text-stone-400'
                                : selected
                                  ? 'border-emerald-800 bg-emerald-50 text-emerald-950'
                                  : 'border-stone-200 bg-white text-stone-800 hover:border-stone-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold">{slot.label}</span>
                              <span className="font-mono text-[11px] tabular-nums">
                                {slot.windowStart}–{slot.windowEnd}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[11px]">
                              {slot.available
                                ? `${slot.remaining} of ${slot.capacity} left · Checked (not reserved)`
                                : 'Unavailable — slot full'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Step E: Explicit Approval Gate & Place Order */}
          <div className="p-5 space-y-3 bg-stone-50/40">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-stone-900">
              <ShieldCheck className="h-4 w-4 text-emerald-800" aria-hidden="true" />
              Customer Approval
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer text-xs leading-relaxed text-stone-700">
              <input
                type="checkbox"
                checked={explicitApproval}
                onChange={(e) => onChangeApproval(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-stone-300 text-emerald-900 accent-emerald-900 focus:ring-emerald-800"
              />
              <span>
                I explicitly approve this final quotation
                {quotation ? ` (₹${quotation.totalInr.toFixed(2)})` : ''} and selected delivery
                slot for a simulated local order at Sona Restaurant.
              </span>
            </label>

            <button
              type="button"
              disabled={!canPlaceOrder}
              onClick={onPlaceOrder}
              className="w-full min-h-[42px] rounded-lg bg-emerald-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2"
            >
              {busyAction === 'place' ? 'Placing simulated order…' : 'Place Order'}
            </button>

            {!quotation && (
              <p className="text-[11px] text-stone-500">
                Calculate a quotation and check delivery availability before approving.
              </p>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
