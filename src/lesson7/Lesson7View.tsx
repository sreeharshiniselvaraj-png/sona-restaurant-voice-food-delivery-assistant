import { useCallback, useEffect, useState } from 'react';
import {
  callCalculateOrderTotal,
  callCheckDeliveryAvailability,
  callPlaceOrder,
  callResetSimulation,
  fetchConfirmedOrders,
  fetchLesson7Status,
  fetchLesson7Traces,
  fetchSonaMenu,
} from './api';
import { parseCustomerUtterance } from './conversationSimulator';
import { ArchitectureGuide } from './components/ArchitectureGuide';
import {
  ConversationPractice,
  type ConversationMessage,
} from './components/ConversationPractice';
import { MenuSection } from './components/MenuSection';
import { OrderRail } from './components/OrderRail';
import { ToolTracePanel } from './components/ToolTracePanel';
import type {
  ConfirmedOrder,
  CustomerDetails,
  DeliveryAvailabilityResult,
  Lesson7StatusResponse,
  MenuItem,
  OrderQuotation,
  ToolTraceEntry,
} from './types';

type Lesson7Tab = 'practice' | 'traces' | 'architecture';

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const INITIAL_CUSTOMER: CustomerDetails = {
  name: 'Priya Raman (Sample)',
  phone: '9876543210',
  address: '14 Luz Church Road, Flat 2B',
  area: 'Mylapore',
  postalCode: '600004',
  notes: '',
};

export function Lesson7View() {
  const [activeTab, setActiveTab] = useState<Lesson7Tab>('practice');
  const [status, setStatus] = useState<Lesson7StatusResponse | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [customer, setCustomer] = useState<CustomerDetails>(INITIAL_CUSTOMER);
  const [quotation, setQuotation] = useState<OrderQuotation | null>(null);
  const [availability, setAvailability] = useState<DeliveryAvailabilityResult | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [explicitApproval, setExplicitApproval] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  const [traces, setTraces] = useState<ToolTraceEntry[]>([]);
  const [orders, setOrders] = useState<ConfirmedOrder[]>([]);

  const [busyAction, setBusyAction] = useState<'quote' | 'availability' | 'place' | 'duplicate' | null>(null);
  const [resetting, setResetting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[] | undefined>(undefined);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const [messages, setMessages] = useState<ConversationMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      text: 'Welcome to Sona Restaurant (Local Simulation). Tell me which South Indian dishes you would like, plus your delivery area and PIN code. I will calculate a 15-minute quotation and check available slots before asking for your explicit approval.',
      timestamp: nowTimeLabel(),
    },
  ]);

  const appendMessage = useCallback(
    (role: ConversationMessage['role'], text: string, toolName?: string) => {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role,
          text,
          timestamp: nowTimeLabel(),
          ...(toolName ? { toolName } : {}),
        },
      ]);
    },
    [],
  );

  const refreshBackendLogs = useCallback(async () => {
    try {
      const [latestTraces, latestOrders] = await Promise.all([
        fetchLesson7Traces(),
        fetchConfirmedOrders(),
      ]);
      setTraces(latestTraces);
      setOrders(latestOrders);
    } catch {
      // Keep UI responsive; logs will refresh on next successful action.
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const [statusRes, menuRes, traceRes, orderRes] = await Promise.all([
          fetchLesson7Status(),
          fetchSonaMenu(),
          fetchLesson7Traces(),
          fetchConfirmedOrders(),
        ]);
        if (!active) return;
        setStatus(statusRes);
        setMenu(menuRes);
        setTraces(traceRes);
        setOrders(orderRes);
      } catch (err) {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to connect to the Lesson 7 backend.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleChangeQuantity = (itemId: string, nextQuantity: number) => {
    setErrorMessage(null);
    setErrorDetails(undefined);
    setSuccessNotice(null);
    setConfirmedOrder(null);
    setExplicitApproval(false);
    // Any cart edit invalidates the previous quote so the server recalculates.
    setQuotation(null);

    setQuantities((prev) => {
      const copy = { ...prev };
      if (nextQuantity <= 0) {
        delete copy[itemId];
      } else {
        copy[itemId] = Math.min(20, Math.floor(nextQuantity));
      }
      return copy;
    });
  };

  const handleClearCart = () => {
    setQuantities({});
    setQuotation(null);
    setExplicitApproval(false);
    setConfirmedOrder(null);
    setErrorMessage(null);
    setErrorDetails(undefined);
    setSuccessNotice(null);
  };

  const handleChangeCustomer = (next: CustomerDetails) => {
    setErrorMessage(null);
    setErrorDetails(undefined);
    if (next.area !== customer.area || next.postalCode !== customer.postalCode) {
      setAvailability(null);
      setSelectedSlotId('');
      setExplicitApproval(false);
    }
    setCustomer(next);
  };

  const buildOrderItems = (overrideQuantities?: Record<string, number>) =>
    Object.entries(overrideQuantities ?? quantities)
      .filter(([, qty]) => qty > 0)
      .map(([itemId, quantity]) => ({ itemId, quantity }));

  const handleCalculateQuote = async (overrideQuantities?: Record<string, number>) => {
    setBusyAction('quote');
    setErrorMessage(null);
    setErrorDetails(undefined);
    setSuccessNotice(null);
    setExplicitApproval(false);

    try {
      const items = buildOrderItems(overrideQuantities);
      const res = await callCalculateOrderTotal(items);
      if (res.trace) {
        setTraces((prev) => [res.trace!, ...prev]);
      }
      if (!res.ok) {
        setErrorMessage(res.error.message);
        setErrorDetails(res.error.details);
        appendMessage('system_tool', `Rejected (${res.error.code}): ${res.error.message}`, 'calculate_order_total');
        return;
      }
      setQuotation(res.data);
      setSuccessNotice(`Quotation ${res.data.quoteId} calculated on the backend (₹${res.data.totalInr.toFixed(2)}). Valid for 15 minutes.`);
      appendMessage(
        'system_tool',
        `Issued ${res.data.quoteId} — Subtotal ₹${res.data.subtotalInr.toFixed(2)}, GST ₹${res.data.taxInr.toFixed(2)}, Delivery ₹${res.data.deliveryFeeInr.toFixed(2)}, Total ₹${res.data.totalInr.toFixed(2)}.`,
        'calculate_order_total',
      );
      appendMessage(
        'assistant',
        `Your server-verified quotation (${res.data.quoteId}) totals ₹${res.data.totalInr.toFixed(2)} including 5% GST (₹${res.data.taxInr.toFixed(2)}) and ₹${res.data.deliveryFeeInr.toFixed(2)} delivery fee. It stays valid for 15 minutes.`,
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleCheckAvailability = async (overrideArea?: string, overridePin?: string) => {
    setBusyAction('availability');
    setErrorMessage(null);
    setErrorDetails(undefined);
    setSuccessNotice(null);

    const areaToCheck = overrideArea ?? customer.area;
    const pinToCheck = overridePin ?? customer.postalCode;

    try {
      const res = await callCheckDeliveryAvailability(areaToCheck, pinToCheck);
      if (res.trace) {
        setTraces((prev) => [res.trace!, ...prev]);
      }
      if (!res.ok) {
        setErrorMessage(res.error.message);
        setErrorDetails(res.error.details);
        appendMessage('system_tool', `Rejected (${res.error.code}): ${res.error.message}`, 'check_delivery_availability');
        return;
      }
      setAvailability(res.data);
      const firstOpen = res.data.slots.find((s) => s.available);
      setSelectedSlotId(firstOpen?.slotId ?? '');
      setExplicitApproval(false);

      if (res.data.serviceable) {
        const openCount = res.data.slots.filter((s) => s.available).length;
        setSuccessNotice(`${openCount} open delivery slots found for ${res.data.area}. No slot was reserved during this check.`);
        appendMessage(
          'system_tool',
          `Checked ${res.data.area} (${res.data.postalCode}): ${openCount} open slots. slotReserved=false.`,
          'check_delivery_availability',
        );
        appendMessage(
          'assistant',
          `We deliver to ${res.data.area} (${res.data.estimatedDeliveryWindow}). ${openCount} slots are open right now. Checking did not reserve a slot — select your preferred window and approve the order to reserve it.`,
        );
      } else {
        appendMessage(
          'system_tool',
          `${areaToCheck} (${pinToCheck}) is outside local sample delivery zones.`,
          'check_delivery_availability',
        );
        appendMessage('assistant', res.data.notice);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handlePlaceOrder = async (overrideApproval?: boolean) => {
    if (!quotation) {
      setErrorMessage('Calculate a quotation before placing an order.');
      return;
    }
    setBusyAction('place');
    setErrorMessage(null);
    setErrorDetails(undefined);
    setSuccessNotice(null);

    try {
      const approved = overrideApproval ?? explicitApproval;
      const res = await callPlaceOrder({
        quoteId: quotation.quoteId,
        slotId: selectedSlotId,
        customer,
        explicitApproval: approved,
        idempotencyKey: `idem_${quotation.quoteId}`,
      });
      if (res.trace) {
        setTraces((prev) => [res.trace!, ...prev]);
      }
      if (!res.ok) {
        setErrorMessage(res.error.message);
        setErrorDetails(res.error.details);
        appendMessage('system_tool', `Rejected (${res.error.code}): ${res.error.message}`, 'place_order');
        return;
      }
      setConfirmedOrder(res.data);
      setSuccessNotice(`Order ${res.data.orderId} confirmed locally. Delivery slot reserved.`);
      appendMessage(
        'system_tool',
        `Saved ${res.data.orderId} and reserved slot ${res.data.deliverySlot.slotId}.`,
        'place_order',
      );
      appendMessage(
        'assistant',
        `Your simulated Sona Restaurant order ${res.data.orderId} is confirmed for ₹${res.data.totalInr.toFixed(2)}, arriving in the ${res.data.deliverySlot.label} window (${res.data.deliverySlot.windowStart}–${res.data.deliverySlot.windowEnd}). This is a local simulation and was not sent to a real restaurant.`,
      );
      await refreshBackendLogs();
    } finally {
      setBusyAction(null);
    }
  };

  const handleTestDuplicateOrder = async () => {
    if (!confirmedOrder) return;
    setBusyAction('duplicate');
    setErrorMessage(null);
    setErrorDetails(undefined);
    setSuccessNotice(null);
    try {
      const res = await callPlaceOrder({
        quoteId: confirmedOrder.quoteId,
        slotId: confirmedOrder.deliverySlot.slotId,
        customer,
        explicitApproval: true,
        idempotencyKey: confirmedOrder.idempotencyKey,
      });
      if (res.trace) {
        setTraces((prev) => [res.trace!, ...prev]);
      }
      if (!res.ok) {
        setErrorMessage(res.error.message);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleStartNewOrder = () => {
    setQuantities({});
    setQuotation(null);
    setAvailability(null);
    setSelectedSlotId('');
    setExplicitApproval(false);
    setConfirmedOrder(null);
    setErrorMessage(null);
    setErrorDetails(undefined);
    setSuccessNotice(null);
  };

  const handleResetSimulation = async () => {
    setResetting(true);
    try {
      await callResetSimulation();
      handleStartNewOrder();
      setTraces([]);
      setOrders([]);
      setMessages([
        {
          id: `reset-${Date.now()}`,
          role: 'assistant',
          text: 'Local simulation data has been reset. All delivery slots and trace logs are back to their initial deterministic state.',
          timestamp: nowTimeLabel(),
        },
      ]);
      setSuccessNotice('Simulation state reset cleanly.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to reset simulation.');
    } finally {
      setResetting(false);
    }
  };

  const handleConversationMessage = async (text: string) => {
    appendMessage('customer', text);
    const parsed = parseCustomerUtterance(text, menu);

    if (parsed.expressesReset) {
      handleStartNewOrder();
      appendMessage('assistant', 'I have cleared the current draft order. Tell me what you would like from the Sona Restaurant menu.');
      return;
    }

    let updatedQuantities = { ...quantities };
    if (parsed.matchedItems.length > 0) {
      for (const matched of parsed.matchedItems) {
        updatedQuantities[matched.itemId] = Math.min(
          20,
          (updatedQuantities[matched.itemId] ?? 0) + matched.quantity,
        );
      }
      setQuantities(updatedQuantities);
      setQuotation(null);
      setExplicitApproval(false);
      setConfirmedOrder(null);
      const summary = parsed.matchedItems
        .map((m) => {
          const found = menu.find((entry) => entry.id === m.itemId);
          return `${m.quantity}× ${found?.name ?? m.itemId}`;
        })
        .join(', ');
      appendMessage('assistant', `Added ${summary} to your order summary.`);
    }

    let nextArea = customer.area;
    let nextPin = customer.postalCode;
    if (parsed.areaHint || parsed.postalCode) {
      nextArea = parsed.areaHint ?? customer.area;
      nextPin = parsed.postalCode ?? customer.postalCode;
      setCustomer((prev) => ({
        ...prev,
        area: nextArea,
        postalCode: nextPin,
      }));
    }

    if (parsed.asksForQuote || parsed.matchedItems.length > 0) {
      const hasItems = Object.values(updatedQuantities).some((q) => q > 0);
      if (hasItems) {
        await handleCalculateQuote(updatedQuantities);
      } else if (parsed.asksForQuote) {
        appendMessage('assistant', 'Your cart is empty so far. Add a few menu items first, such as Masala Dosa or Filter Coffee.');
      }
    }

    if (parsed.asksForAvailability || parsed.areaHint || parsed.postalCode) {
      await handleCheckAvailability(nextArea, nextPin);
    }

    if (parsed.expressesApproval) {
      if (!quotation || !availability?.serviceable || !selectedSlotId) {
        appendMessage(
          'assistant',
          'Before placing an order, I need both a current backend quotation and an open delivery slot. Please review them in the right-hand panel and check the explicit approval box.',
        );
      } else if (!explicitApproval) {
        appendMessage(
          'assistant',
          `To prevent accidental orders, please review quotation ${quotation.quoteId} (₹${quotation.totalInr.toFixed(2)}) and tick the explicit Customer Approval checkbox before clicking Place Order.`,
        );
      } else {
        await handlePlaceOrder(true);
      }
    }

    if (parsed.unrecognizedHint) {
      appendMessage('assistant', parsed.unrecognizedHint);
    }
  };

  // Compute progress stage for the workflow strip.
  const hasItems = Object.values(quantities).some((q) => q > 0);
  const completedStages = [
    { label: 'Details', done: customer.name.trim().length >= 2 && /^\d{6}$/.test(customer.postalCode) },
    { label: 'Items', done: hasItems },
    { label: 'Quotation', done: Boolean(quotation) },
    { label: 'Availability', done: Boolean(availability?.serviceable) },
    { label: 'Approval', done: explicitApproval || Boolean(confirmedOrder) },
    { label: 'Confirmed', done: Boolean(confirmedOrder) },
  ];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-44 rounded-2xl bg-stone-200/80" />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="h-96 rounded-xl bg-stone-200/70 xl:col-span-8" />
          <div className="h-96 rounded-xl bg-stone-200/70 xl:col-span-4" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        <h2 className="font-semibold">Unable to load Lesson 7 backend</h2>
        <p className="mt-1">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="flex flex-col justify-between p-6 lg:col-span-7 lg:p-8">
          <div className="space-y-3">
            <p className="text-xs font-medium text-stone-600">
              Lesson 7 · Client Delegation · South Indian Cuisine ·{' '}
              <span className="font-semibold text-amber-800">
                LOCAL SIMULATION (Live disabled)
              </span>
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900">
              Sona Restaurant Food Delivery Assistant
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-stone-600">
              Practice how a voice assistant delegates food-ordering work to backend tools—calculating
              authoritative INR totals, checking open delivery slots without reserving them, and
              requiring explicit customer approval before saving an order.
            </p>
          </div>

          {/* Workflow Stage Progress */}
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-stone-200 pt-4 text-xs">
            {completedStages.map((stage, idx) => (
              <div key={stage.label} className="flex items-center gap-1.5">
                <span
                  className={`font-mono tabular-nums font-semibold ${
                    stage.done ? 'text-emerald-800' : 'text-stone-400'
                  }`}
                >
                  {idx + 1}.
                </span>
                <span
                  className={
                    stage.done ? 'font-semibold text-stone-900' : 'text-stone-500'
                  }
                >
                  {stage.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative min-h-[200px] bg-stone-900 lg:col-span-5">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/sona_hero_banner_1797867207988.jpg"
              alt="Sona Restaurant South Indian breakfast spread with masala dosa, idli, vada, chutneys, sambar, and filter coffee"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-emerald-950 p-6 text-center text-emerald-100">
              <p className="font-display text-lg">Sona Restaurant · Local Sample Kitchen</p>
            </div>
          )}
        </div>
      </section>

      {/* Workspace Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-3">
        <div role="tablist" aria-label="Lesson 7 views" className="flex gap-1 rounded-lg bg-stone-100 p-1">
          {(
            [
              { id: 'practice', label: 'Order Practice' },
              { id: 'traces', label: `Tool Trace (${traces.length})` },
              { id: 'architecture', label: 'Architecture Guide' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 ${
                  active
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-stone-500">
          Dataset: Local sample menu · Quote TTL: {status?.quoteTtlMinutes ?? 15} min · Free delivery ≥ ₹
          {status?.freeDeliveryThresholdInr ?? 500}
        </p>
      </div>

      {/* Tab Content */}
      {activeTab === 'practice' && (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 items-start">
          <div className="space-y-8 xl:col-span-8">
            <ConversationPractice
              messages={messages}
              onSendMessage={handleConversationMessage}
              busy={busyAction !== null}
            />
            <MenuSection
              items={menu}
              quantities={quantities}
              onChangeQuantity={handleChangeQuantity}
              disabled={busyAction !== null}
            />
          </div>

          <div className="xl:col-span-4">
            <OrderRail
              menu={menu}
              quantities={quantities}
              customer={customer}
              onChangeCustomer={handleChangeCustomer}
              onChangeQuantity={handleChangeQuantity}
              onClearCart={handleClearCart}
              quotation={quotation}
              availability={availability}
              selectedSlotId={selectedSlotId}
              onSelectSlot={(slotId) => {
                setSelectedSlotId(slotId);
                setExplicitApproval(false);
              }}
              explicitApproval={explicitApproval}
              onChangeApproval={setExplicitApproval}
              confirmedOrder={confirmedOrder}
              onCalculateQuote={() => handleCalculateQuote()}
              onCheckAvailability={() => handleCheckAvailability()}
              onPlaceOrder={() => handlePlaceOrder()}
              onTestDuplicateOrder={handleTestDuplicateOrder}
              onStartNewOrder={handleStartNewOrder}
              busyAction={busyAction}
              errorMessage={errorMessage}
              errorDetails={errorDetails}
              successNotice={successNotice}
            />
          </div>
        </div>
      )}

      {activeTab === 'traces' && (
        <ToolTracePanel
          traces={traces}
          orders={orders}
          onResetSimulation={handleResetSimulation}
          resetting={resetting}
        />
      )}

      {activeTab === 'architecture' && <ArchitectureGuide status={status} />}
    </div>
  );
}
