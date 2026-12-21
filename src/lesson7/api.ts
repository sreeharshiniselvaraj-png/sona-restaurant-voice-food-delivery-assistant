import type {
  ConfirmedOrder,
  CustomerDetails,
  DeliveryAvailabilityResult,
  Lesson7StatusResponse,
  MenuItem,
  OrderItemInput,
  OrderQuotation,
  ToolTraceEntry,
} from './types';

export interface ApiError {
  code: string;
  message: string;
  details?: string[];
}

export interface ApiToolResponse<T> {
  ok: true;
  data: T;
  trace: ToolTraceEntry;
}

export interface ApiToolFailure {
  ok: false;
  error: ApiError;
  trace?: ToolTraceEntry;
}

export type ApiResult<T> = ApiToolResponse<T> | ApiToolFailure;

async function parseJsonSafe(response: Response): Promise<Record<string, unknown>> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function fetchLesson7Status(): Promise<Lesson7StatusResponse> {
  const response = await fetch('/api/lesson7/status');
  if (!response.ok) {
    throw new Error('Could not load Lesson 7 status.');
  }
  return (await response.json()) as Lesson7StatusResponse;
}

export async function fetchSonaMenu(): Promise<MenuItem[]> {
  const response = await fetch('/api/lesson7/menu');
  if (!response.ok) {
    throw new Error('Could not load Sona Restaurant menu.');
  }
  const payload = (await response.json()) as { items?: MenuItem[] };
  return Array.isArray(payload.items) ? payload.items : [];
}

export async function fetchLesson7Traces(): Promise<ToolTraceEntry[]> {
  const response = await fetch('/api/lesson7/traces');
  if (!response.ok) {
    throw new Error('Could not load backend tool traces.');
  }
  const payload = (await response.json()) as { traces?: ToolTraceEntry[] };
  return Array.isArray(payload.traces) ? payload.traces : [];
}

export async function fetchConfirmedOrders(): Promise<ConfirmedOrder[]> {
  const response = await fetch('/api/lesson7/orders');
  if (!response.ok) {
    throw new Error('Could not load confirmed simulated orders.');
  }
  const payload = (await response.json()) as { orders?: ConfirmedOrder[] };
  return Array.isArray(payload.orders) ? payload.orders : [];
}

export async function callCalculateOrderTotal(
  items: OrderItemInput[],
): Promise<ApiResult<OrderQuotation>> {
  const response = await fetch('/api/lesson7/tools/calculate-order-total', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  });
  const payload = await parseJsonSafe(response);
  if (!response.ok || payload.ok === false) {
    const err = (payload.error ?? {}) as Partial<ApiError>;
    return {
      ok: false,
      error: {
        code: err.code ?? 'CALCULATION_FAILED',
        message: err.message ?? 'Unable to calculate order total.',
        details: err.details,
      },
      trace: payload.trace as ToolTraceEntry | undefined,
    };
  }
  return payload as unknown as ApiToolResponse<OrderQuotation>;
}

export async function callCheckDeliveryAvailability(
  area: string,
  postalCode: string,
): Promise<ApiResult<DeliveryAvailabilityResult>> {
  const response = await fetch('/api/lesson7/tools/check-delivery-availability', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ area, postalCode }),
  });
  const payload = await parseJsonSafe(response);
  if (!response.ok || payload.ok === false) {
    const err = (payload.error ?? {}) as Partial<ApiError>;
    return {
      ok: false,
      error: {
        code: err.code ?? 'AVAILABILITY_CHECK_FAILED',
        message: err.message ?? 'Unable to check delivery availability.',
        details: err.details,
      },
      trace: payload.trace as ToolTraceEntry | undefined,
    };
  }
  return payload as unknown as ApiToolResponse<DeliveryAvailabilityResult>;
}

export async function callPlaceOrder(params: {
  quoteId: string;
  slotId: string;
  customer: CustomerDetails;
  explicitApproval: boolean;
  idempotencyKey?: string;
}): Promise<ApiResult<ConfirmedOrder>> {
  const response = await fetch('/api/lesson7/tools/place-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const payload = await parseJsonSafe(response);
  if (!response.ok || payload.ok === false) {
    const err = (payload.error ?? {}) as Partial<ApiError>;
    return {
      ok: false,
      error: {
        code: err.code ?? 'ORDER_FAILED',
        message: err.message ?? 'Unable to place the order.',
        details: err.details,
      },
      trace: payload.trace as ToolTraceEntry | undefined,
    };
  }
  return payload as unknown as ApiToolResponse<ConfirmedOrder>;
}

export async function callResetSimulation(): Promise<void> {
  const response = await fetch('/api/lesson7/reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    throw new Error('Could not reset local simulation state.');
  }
}
