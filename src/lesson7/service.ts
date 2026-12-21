import crypto from 'node:crypto';
import {
  DELIVERY_ZONES,
  INITIAL_DELIVERY_SLOTS,
  MENU_ITEMS,
  RESTAURANT_INFO,
} from './menuData';
import type {
  ConfirmedOrder,
  CustomerDetails,
  DeliveryAvailabilityResult,
  DeliverySlot,
  Lesson7StatusResponse,
  MenuItem,
  OrderItemInput,
  OrderQuotation,
  PlaceOrderInput,
  QuotationLineItem,
  ServiceResult,
  ToolName,
  ToolTraceEntry,
} from './types';

export const MISSING_LIVE_CLIENT_DELEGATION_REQUIREMENTS: readonly string[] = Object.freeze([
  'Official GPT-Live session configuration schema specifying client-delegation tool registration fields.',
  'Verified OpenAI function-call tool definition schema supported by the live voice transport.',
  'Verified inbound function-call event name, identifier field, and JSON argument envelope from the live channel.',
  'Verified outbound function-call result event name, correlation ID field, and payload shape to return tool outputs.',
  'Existing Voice Architecture Lab WebRTC/auth transport files were not present in this fresh workspace snapshot.',
]);

const SECRET_PATTERNS: RegExp[] = [
  /sk-[A-Za-z0-9_-]{8,}/g,
  /AIza[A-Za-z0-9_-]{12,}/g,
  /Bearer\s+[A-Za-z0-9._-]+/gi,
];

const SENSITIVE_KEY_PATTERN = /(api[_-]?key|secret|token|authorization|password|cookie)/i;

export function redactForLog(value: unknown, depth = 0): unknown {
  if (depth > 6) {
    return '[TRUNCATED]';
  }
  if (typeof value === 'string') {
    let sanitized = value;
    for (const pattern of SECRET_PATTERNS) {
      sanitized = sanitized.replace(pattern, '[REDACTED_SECRET]');
    }
    return sanitized;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactForLog(item, depth + 1));
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        out[key] = '[REDACTED]';
      } else {
        out[key] = redactForLog(entry, depth + 1);
      }
    }
    return out;
  }
  return value;
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) {
    return '****';
  }
  return `${'*'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

export function summarizeAddress(address: string): string {
  const trimmed = address.trim().replace(/\s+/g, ' ');
  if (trimmed.length <= 14) {
    return '[ADDRESS_ON_FILE]';
  }
  return `${trimmed.slice(0, 12)}…`;
}

function roundInr(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

interface InternalSlotState {
  slotId: string;
  label: string;
  windowStart: string;
  windowEnd: string;
  capacity: number;
  reservedCount: number;
  zoneIds: string[];
}

export interface SonaOrderServiceOptions {
  now?: () => number;
}

/**
 * Isolated backend service for Lesson 7 – Sona Restaurant Food Delivery Assistant.
 * Implements the three client-delegation backend tools using deterministic local data.
 * Never trusts client-provided prices, subtotals, tax, delivery fees, or totals.
 */
export class SonaOrderService {
  private readonly now: () => number;
  private readonly menuById: Map<string, MenuItem>;
  private readonly quotes = new Map<string, OrderQuotation>();
  private readonly slots = new Map<string, InternalSlotState>();
  private readonly orders = new Map<string, ConfirmedOrder>();
  private readonly orderByQuoteId = new Map<string, ConfirmedOrder>();
  private readonly orderByIdempotencyKey = new Map<string, ConfirmedOrder>();
  private readonly traces: ToolTraceEntry[] = [];

  constructor(options: SonaOrderServiceOptions = {}) {
    this.now = options.now ?? (() => Date.now());
    this.menuById = new Map(MENU_ITEMS.map((item) => [item.id, item]));
    this.resetSlotState();
  }

  private resetSlotState(): void {
    this.slots.clear();
    for (const template of INITIAL_DELIVERY_SLOTS) {
      this.slots.set(template.slotId, {
        slotId: template.slotId,
        label: template.label,
        windowStart: template.windowStart,
        windowEnd: template.windowEnd,
        capacity: template.capacity,
        reservedCount: template.initialReservedCount,
        zoneIds: [...template.zoneIds],
      });
    }
  }

  public resetSimulationState(): void {
    this.quotes.clear();
    this.orders.clear();
    this.orderByQuoteId.clear();
    this.orderByIdempotencyKey.clear();
    this.traces.length = 0;
    this.resetSlotState();
  }

  public getStatus(openAiKeyConfiguredOnServer = false): Lesson7StatusResponse {
    return {
      lesson: 'Lesson 7 – Sona Restaurant Food Delivery Assistant',
      restaurant: RESTAURANT_INFO.name,
      cuisine: RESTAURANT_INFO.cuisine,
      executionMode: 'LOCAL_SIMULATION',
      liveIntegrationEnabled: false,
      delegationPattern: 'CLIENT_DELEGATION',
      dataSource: 'LOCAL_SAMPLE_DATASET',
      openAiKeyConfiguredOnServer,
      missingLiveRequirements: [...MISSING_LIVE_CLIENT_DELEGATION_REQUIREMENTS],
      quoteTtlMinutes: RESTAURANT_INFO.quoteTtlMinutes,
      taxRatePercent: RESTAURANT_INFO.taxRatePercent,
      defaultDeliveryFeeInr: RESTAURANT_INFO.defaultDeliveryFeeInr,
      freeDeliveryThresholdInr: RESTAURANT_INFO.freeDeliveryThresholdInr,
      serviceableAreas: DELIVERY_ZONES.map((zone) => ({
        areaName: zone.areaName,
        postalCodes: [...zone.postalCodes],
        estimatedMinutes: `${zone.estimatedMinutesMin}–${zone.estimatedMinutesMax} min`,
      })),
    };
  }

  public getMenu(): MenuItem[] {
    return MENU_ITEMS.map((item) => ({ ...item }));
  }

  public getTraceLog(): ToolTraceEntry[] {
    return [...this.traces];
  }

  public getConfirmedOrders(): ConfirmedOrder[] {
    return [...this.orders.values()].sort((a, b) =>
      b.confirmedAt.localeCompare(a.confirmedAt),
    );
  }

  private recordTrace(
    toolName: ToolName,
    startedAtMs: number,
    requestSummary: Record<string, unknown>,
    status: 'SUCCESS' | 'ERROR',
    responseSummary: Record<string, unknown>,
    errorCode?: string,
    errorMessage?: string,
  ): ToolTraceEntry {
    const entry: ToolTraceEntry = {
      traceId: generateId('TRC'),
      toolName,
      delegationType: 'CLIENT_DELEGATION_SIMULATED',
      executionMode: 'LOCAL_SIMULATION',
      liveDelegationActive: false,
      timestamp: new Date(this.now()).toISOString(),
      durationMs: Math.max(0, this.now() - startedAtMs),
      status,
      requestSummary: redactForLog(requestSummary) as Record<string, unknown>,
      responseSummary: redactForLog(responseSummary) as Record<string, unknown>,
      ...(errorCode ? { errorCode } : {}),
      ...(errorMessage ? { errorMessage } : {}),
    };
    this.traces.unshift(entry);
    if (this.traces.length > 100) {
      this.traces.length = 100;
    }
    return entry;
  }

  private validateCustomer(rawCustomer: unknown): { valid: true; customer: CustomerDetails } | { valid: false; errors: string[] } {
    if (!rawCustomer || typeof rawCustomer !== 'object') {
      return { valid: false, errors: ['Customer details are required.'] };
    }
    const c = rawCustomer as Record<string, unknown>;
    const errors: string[] = [];

    const name = typeof c.name === 'string' ? c.name.trim() : '';
    const phone = typeof c.phone === 'string' ? c.phone.trim() : '';
    const address = typeof c.address === 'string' ? c.address.trim() : '';
    const area = typeof c.area === 'string' ? c.area.trim() : '';
    const postalCode = typeof c.postalCode === 'string' ? c.postalCode.trim() : '';
    const notes = typeof c.notes === 'string' ? c.notes.trim().slice(0, 200) : undefined;

    if (name.length < 2 || name.length > 80) {
      errors.push('Customer name must be between 2 and 80 characters.');
    }

    const phoneDigits = phone.replace(/\D/g, '');
    const normalizedPhoneDigits =
      phoneDigits.length === 12 && phoneDigits.startsWith('91')
        ? phoneDigits.slice(2)
        : phoneDigits;
    if (!/^[6-9]\d{9}$/.test(normalizedPhoneDigits)) {
      errors.push('Enter a valid 10-digit Indian mobile number.');
    }

    if (address.length < 8 || address.length > 240) {
      errors.push('Delivery address must be between 8 and 240 characters.');
    }

    if (area.length < 2 || area.length > 80) {
      errors.push('Delivery area is required.');
    }

    if (!/^\d{6}$/.test(postalCode)) {
      errors.push('Postal code must be a valid 6-digit Indian PIN code.');
    }

    if (errors.length > 0) {
      return { valid: false, errors };
    }

    return {
      valid: true,
      customer: {
        name,
        phone: normalizedPhoneDigits,
        address,
        area,
        postalCode,
        ...(notes ? { notes } : {}),
      },
    };
  }

  /**
   * Tool 1: calculate_order_total
   * Server-authoritative quotation calculation. Ignores any client-provided prices or totals.
   */
  public calculateOrderTotal(rawInput: { items?: unknown }): ServiceResult<OrderQuotation> {
    const startedAtMs = this.now();
    const requestSummary = {
      itemCount: Array.isArray(rawInput?.items) ? rawInput.items.length : 0,
      items: Array.isArray(rawInput?.items)
        ? rawInput.items.map((entry) => {
            if (!entry || typeof entry !== 'object') {
              return { itemId: 'invalid', quantity: 'invalid' };
            }
            const record = entry as Record<string, unknown>;
            return { itemId: record.itemId, quantity: record.quantity };
          })
        : [],
      note: 'Client-supplied prices/totals are ignored; server calculates from local menu dataset.',
    };

    if (!rawInput || !Array.isArray(rawInput.items) || rawInput.items.length === 0) {
      const trace = this.recordTrace(
        'calculate_order_total',
        startedAtMs,
        requestSummary,
        'ERROR',
        { rejected: true },
        'EMPTY_ORDER',
        'Please include at least one menu item before calculating the quotation.',
      );
      return {
        ok: false,
        error: {
          code: 'EMPTY_ORDER',
          message: 'Please include at least one menu item before calculating the quotation.',
          httpStatus: 400,
        },
        trace,
      };
    }

    if (rawInput.items.length > 25) {
      const trace = this.recordTrace(
        'calculate_order_total',
        startedAtMs,
        requestSummary,
        'ERROR',
        { rejected: true },
        'TOO_MANY_ITEMS',
        'A single simulated order supports at most 25 menu line items.',
      );
      return {
        ok: false,
        error: {
          code: 'TOO_MANY_ITEMS',
          message: 'A single simulated order supports at most 25 menu line items.',
          httpStatus: 400,
        },
        trace,
      };
    }

    const mergedQuantities = new Map<string, number>();

    for (const rawEntry of rawInput.items) {
      if (!rawEntry || typeof rawEntry !== 'object') {
        const trace = this.recordTrace(
          'calculate_order_total',
          startedAtMs,
          requestSummary,
          'ERROR',
          { rejected: true },
          'INVALID_ITEM_ENTRY',
          'Each order item must be an object with itemId and quantity.',
        );
        return {
          ok: false,
          error: {
            code: 'INVALID_ITEM_ENTRY',
            message: 'Each order item must be an object with itemId and quantity.',
            httpStatus: 400,
          },
          trace,
        };
      }

      const entry = rawEntry as OrderItemInput;
      if (typeof entry.itemId !== 'string' || !entry.itemId.trim()) {
        const trace = this.recordTrace(
          'calculate_order_total',
          startedAtMs,
          requestSummary,
          'ERROR',
          { rejected: true },
          'INVALID_MENU_ITEM',
          'Item ID must be a non-empty string.',
        );
        return {
          ok: false,
          error: {
            code: 'INVALID_MENU_ITEM',
            message: 'Item ID must be a non-empty string.',
            httpStatus: 400,
          },
          trace,
        };
      }

      const itemId = entry.itemId.trim();
      const menuItem = this.menuById.get(itemId);
      if (!menuItem || !menuItem.available) {
        const trace = this.recordTrace(
          'calculate_order_total',
          startedAtMs,
          requestSummary,
          'ERROR',
          { rejected: true, unknownItemId: itemId },
          'INVALID_MENU_ITEM',
          `Menu item "${itemId}" is not on the Sona Restaurant menu.`,
        );
        return {
          ok: false,
          error: {
            code: 'INVALID_MENU_ITEM',
            message: `Menu item "${itemId}" is not on the Sona Restaurant menu.`,
            httpStatus: 400,
          },
          trace,
        };
      }

      if (
        typeof entry.quantity !== 'number' ||
        !Number.isInteger(entry.quantity) ||
        entry.quantity < 1 ||
        entry.quantity > 20
      ) {
        const trace = this.recordTrace(
          'calculate_order_total',
          startedAtMs,
          requestSummary,
          'ERROR',
          { rejected: true, itemId, invalidQuantity: entry.quantity },
          'INVALID_QUANTITY',
          `Quantity for "${menuItem.name}" must be a whole number between 1 and 20.`,
        );
        return {
          ok: false,
          error: {
            code: 'INVALID_QUANTITY',
            message: `Quantity for "${menuItem.name}" must be a whole number between 1 and 20.`,
            httpStatus: 400,
          },
          trace,
        };
      }

      const nextQty = (mergedQuantities.get(itemId) ?? 0) + entry.quantity;
      if (nextQty > 20) {
        const trace = this.recordTrace(
          'calculate_order_total',
          startedAtMs,
          requestSummary,
          'ERROR',
          { rejected: true, itemId, combinedQuantity: nextQty },
          'INVALID_QUANTITY',
          `Combined quantity for "${menuItem.name}" cannot exceed 20.`,
        );
        return {
          ok: false,
          error: {
            code: 'INVALID_QUANTITY',
            message: `Combined quantity for "${menuItem.name}" cannot exceed 20.`,
            httpStatus: 400,
          },
          trace,
        };
      }

      mergedQuantities.set(itemId, nextQty);
    }

    const lineItems: QuotationLineItem[] = [];
    let subtotalInr = 0;

    for (const [itemId, quantity] of mergedQuantities.entries()) {
      const menuItem = this.menuById.get(itemId)!;
      const lineTotalInr = roundInr(menuItem.priceInr * quantity);
      subtotalInr = roundInr(subtotalInr + lineTotalInr);
      lineItems.push({
        itemId: menuItem.id,
        name: menuItem.name,
        unitPriceInr: menuItem.priceInr,
        quantity,
        lineTotalInr,
      });
    }

    const taxInr = roundInr((subtotalInr * RESTAURANT_INFO.taxRatePercent) / 100);
    const deliveryFeeInr =
      subtotalInr >= RESTAURANT_INFO.freeDeliveryThresholdInr
        ? 0
        : RESTAURANT_INFO.defaultDeliveryFeeInr;
    const totalInr = roundInr(subtotalInr + taxInr + deliveryFeeInr);

    const createdAtMs = this.now();
    const expiresAtMs = createdAtMs + RESTAURANT_INFO.quoteTtlMinutes * 60 * 1000;

    const quote: OrderQuotation = {
      quoteId: generateId('QTE'),
      items: lineItems,
      subtotalInr,
      taxRatePercent: RESTAURANT_INFO.taxRatePercent,
      taxInr,
      deliveryFeeInr,
      totalInr,
      currency: 'INR',
      createdAt: new Date(createdAtMs).toISOString(),
      expiresAt: new Date(expiresAtMs).toISOString(),
      ttlMinutes: RESTAURANT_INFO.quoteTtlMinutes,
      freeDeliveryThresholdInr: RESTAURANT_INFO.freeDeliveryThresholdInr,
      executionMode: 'LOCAL_SIMULATION',
      dataSource: 'LOCAL_SAMPLE_DATASET',
    };

    this.quotes.set(quote.quoteId, quote);

    const trace = this.recordTrace(
      'calculate_order_total',
      startedAtMs,
      requestSummary,
      'SUCCESS',
      {
        quoteId: quote.quoteId,
        subtotalInr: quote.subtotalInr,
        taxInr: quote.taxInr,
        deliveryFeeInr: quote.deliveryFeeInr,
        totalInr: quote.totalInr,
        expiresAt: quote.expiresAt,
      },
    );

    return { ok: true, data: quote, trace };
  }

  /**
   * Tool 2: check_delivery_availability
   * Read-only availability check. NEVER reserves a delivery slot.
   */
  public checkDeliveryAvailability(rawInput: {
    area?: unknown;
    postalCode?: unknown;
  }): ServiceResult<DeliveryAvailabilityResult> {
    const startedAtMs = this.now();
    const area = typeof rawInput?.area === 'string' ? rawInput.area.trim() : '';
    const postalCode = typeof rawInput?.postalCode === 'string' ? rawInput.postalCode.trim() : '';

    const requestSummary = { area, postalCode };

    if (!area || area.length < 2 || area.length > 80) {
      const trace = this.recordTrace(
        'check_delivery_availability',
        startedAtMs,
        requestSummary,
        'ERROR',
        { rejected: true },
        'INVALID_LOCATION',
        'Please provide a valid delivery area name.',
      );
      return {
        ok: false,
        error: {
          code: 'INVALID_LOCATION',
          message: 'Please provide a valid delivery area name.',
          httpStatus: 400,
        },
        trace,
      };
    }

    if (!/^\d{6}$/.test(postalCode)) {
      const trace = this.recordTrace(
        'check_delivery_availability',
        startedAtMs,
        requestSummary,
        'ERROR',
        { rejected: true },
        'INVALID_POSTAL_CODE',
        'Please provide a valid 6-digit Indian PIN code.',
      );
      return {
        ok: false,
        error: {
          code: 'INVALID_POSTAL_CODE',
          message: 'Please provide a valid 6-digit Indian PIN code.',
          httpStatus: 400,
        },
        trace,
      };
    }

    const normalizedArea = area.toLowerCase();
    const zone = DELIVERY_ZONES.find(
      (candidate) =>
        candidate.postalCodes.includes(postalCode) ||
        candidate.areaName.toLowerCase() === normalizedArea,
    );

    if (!zone || !zone.serviceable) {
      const result: DeliveryAvailabilityResult = {
        area,
        postalCode,
        serviceable: false,
        zoneId: null,
        estimatedDeliveryWindow: null,
        slots: [],
        slotReserved: false,
        checkedAt: new Date(this.now()).toISOString(),
        notice: 'This location is outside Sona Restaurant’s local sample delivery zones. No slot was reserved.',
        executionMode: 'LOCAL_SIMULATION',
        dataSource: 'LOCAL_SAMPLE_DATASET',
      };

      const trace = this.recordTrace(
        'check_delivery_availability',
        startedAtMs,
        requestSummary,
        'SUCCESS',
        {
          serviceable: false,
          slotCount: 0,
          slotReserved: false,
        },
      );

      return { ok: true, data: result, trace };
    }

    const slots: DeliverySlot[] = [];
    for (const slotState of this.slots.values()) {
      if (!slotState.zoneIds.includes(zone.zoneId)) {
        continue;
      }
      const remaining = Math.max(0, slotState.capacity - slotState.reservedCount);
      slots.push({
        slotId: slotState.slotId,
        label: slotState.label,
        windowStart: slotState.windowStart,
        windowEnd: slotState.windowEnd,
        capacity: slotState.capacity,
        reservedCount: slotState.reservedCount,
        remaining,
        available: remaining > 0,
        zoneIds: [...slotState.zoneIds],
        reservedByThisCheck: false,
      });
    }

    const result: DeliveryAvailabilityResult = {
      area: zone.areaName,
      postalCode,
      serviceable: true,
      zoneId: zone.zoneId,
      estimatedDeliveryWindow: `${zone.estimatedMinutesMin}–${zone.estimatedMinutesMax} min`,
      slots,
      slotReserved: false,
      checkedAt: new Date(this.now()).toISOString(),
      notice: 'Availability check only — no delivery slot has been reserved. A slot is reserved only after explicit approval and order confirmation.',
      executionMode: 'LOCAL_SIMULATION',
      dataSource: 'LOCAL_SAMPLE_DATASET',
    };

    const trace = this.recordTrace(
      'check_delivery_availability',
      startedAtMs,
      requestSummary,
      'SUCCESS',
      {
        serviceable: true,
        zoneId: zone.zoneId,
        availableSlotCount: slots.filter((s) => s.available).length,
        slotReserved: false,
      },
    );

    return { ok: true, data: result, trace };
  }

  /**
   * Tool 3: place_order
   * Requires explicit customer approval, valid unexpired quotation, valid serviceable slot,
   * valid customer details, and prevents duplicate orders. Reserves the delivery slot atomically.
   */
  public placeOrder(rawInput: Partial<PlaceOrderInput>): ServiceResult<ConfirmedOrder> {
    const startedAtMs = this.now();
    const quoteId = typeof rawInput?.quoteId === 'string' ? rawInput.quoteId.trim() : '';
    const slotId = typeof rawInput?.slotId === 'string' ? rawInput.slotId.trim() : '';
    const explicitApproval = rawInput?.explicitApproval === true;
    const rawIdempotencyKey =
      typeof rawInput?.idempotencyKey === 'string' && rawInput.idempotencyKey.trim()
        ? rawInput.idempotencyKey.trim()
        : quoteId
          ? `idem_${quoteId}`
          : '';

    const requestSummary = {
      quoteId,
      slotId,
      explicitApproval,
      idempotencyKey: rawIdempotencyKey || undefined,
      customerName:
        rawInput?.customer && typeof rawInput.customer.name === 'string'
          ? rawInput.customer.name.trim()
          : undefined,
      customerPhone:
        rawInput?.customer && typeof rawInput.customer.phone === 'string'
          ? maskPhoneNumber(rawInput.customer.phone)
          : undefined,
    };

    // 1. Require explicit customer approval first — never place an order without it.
    if (!explicitApproval) {
      const trace = this.recordTrace(
        'place_order',
        startedAtMs,
        requestSummary,
        'ERROR',
        { placed: false },
        'APPROVAL_REQUIRED',
        'Explicit customer approval is required before placing an order.',
      );
      return {
        ok: false,
        error: {
          code: 'APPROVAL_REQUIRED',
          message: 'Explicit customer approval is required before placing an order.',
          httpStatus: 400,
        },
        trace,
      };
    }

    // 2. Validate customer details.
    const customerValidation = this.validateCustomer(rawInput?.customer);
    if (!customerValidation.valid) {
      const trace = this.recordTrace(
        'place_order',
        startedAtMs,
        requestSummary,
        'ERROR',
        { placed: false, validationErrors: customerValidation.errors },
        'INVALID_CUSTOMER_DETAILS',
        customerValidation.errors[0],
      );
      return {
        ok: false,
        error: {
          code: 'INVALID_CUSTOMER_DETAILS',
          message: customerValidation.errors[0],
          httpStatus: 400,
          details: customerValidation.errors,
        },
        trace,
      };
    }
    const customer = customerValidation.customer;

    // 3. Validate quotation existence.
    if (!quoteId || !this.quotes.has(quoteId)) {
      const trace = this.recordTrace(
        'place_order',
        startedAtMs,
        requestSummary,
        'ERROR',
        { placed: false },
        'QUOTE_NOT_FOUND',
        'No valid quotation found for that quote reference. Please calculate a fresh order total.',
      );
      return {
        ok: false,
        error: {
          code: 'QUOTE_NOT_FOUND',
          message: 'No valid quotation found for that quote reference. Please calculate a fresh order total.',
          httpStatus: 404,
        },
        trace,
      };
    }

    // 4. Prevent duplicate orders (by idempotency key or quoteId).
    const existingByQuote = this.orderByQuoteId.get(quoteId);
    const existingByKey = rawIdempotencyKey
      ? this.orderByIdempotencyKey.get(rawIdempotencyKey)
      : undefined;
    const duplicate = existingByQuote ?? existingByKey;
    if (duplicate) {
      const trace = this.recordTrace(
        'place_order',
        startedAtMs,
        requestSummary,
        'ERROR',
        {
          placed: false,
          duplicateOrderPrevented: true,
          existingOrderId: duplicate.orderId,
        },
        'DUPLICATE_ORDER',
        `Duplicate order prevented. Order ${duplicate.orderId} has already been placed for this quotation or request key.`,
      );
      return {
        ok: false,
        error: {
          code: 'DUPLICATE_ORDER',
          message: `Duplicate order prevented. Order ${duplicate.orderId} has already been placed for this quotation or request key.`,
          httpStatus: 409,
        },
        trace,
      };
    }

    // 5. Validate quotation expiry (15 minutes).
    const quote = this.quotes.get(quoteId)!;
    const expiresAtMs = Date.parse(quote.expiresAt);
    if (this.now() > expiresAtMs) {
      const trace = this.recordTrace(
        'place_order',
        startedAtMs,
        requestSummary,
        'ERROR',
        { placed: false, expiredAt: quote.expiresAt },
        'QUOTE_EXPIRED',
        'This quotation has expired after 15 minutes. Please recalculate the order total before placing the order.',
      );
      return {
        ok: false,
        error: {
          code: 'QUOTE_EXPIRED',
          message: 'This quotation has expired after 15 minutes. Please recalculate the order total before placing the order.',
          httpStatus: 409,
        },
        trace,
      };
    }

    // 6. Validate delivery zone for customer address.
    const normalizedArea = customer.area.toLowerCase();
    const zone = DELIVERY_ZONES.find(
      (candidate) =>
        candidate.postalCodes.includes(customer.postalCode) ||
        candidate.areaName.toLowerCase() === normalizedArea,
    );
    if (!zone || !zone.serviceable) {
      const trace = this.recordTrace(
        'place_order',
        startedAtMs,
        requestSummary,
        'ERROR',
        { placed: false },
        'LOCATION_NOT_SERVICEABLE',
        'The customer delivery address is outside Sona Restaurant’s local sample delivery zones.',
      );
      return {
        ok: false,
        error: {
          code: 'LOCATION_NOT_SERVICEABLE',
          message: 'The customer delivery address is outside Sona Restaurant’s local sample delivery zones.',
          httpStatus: 400,
        },
        trace,
      };
    }

    // 7. Validate delivery slot exists, serves the zone, and has remaining capacity.
    const slotState = this.slots.get(slotId);
    if (!slotState) {
      const trace = this.recordTrace(
        'place_order',
        startedAtMs,
        requestSummary,
        'ERROR',
        { placed: false },
        'SLOT_NOT_FOUND',
        'The selected delivery slot does not exist.',
      );
      return {
        ok: false,
        error: {
          code: 'SLOT_NOT_FOUND',
          message: 'The selected delivery slot does not exist.',
          httpStatus: 404,
        },
        trace,
      };
    }

    if (!slotState.zoneIds.includes(zone.zoneId)) {
      const trace = this.recordTrace(
        'place_order',
        startedAtMs,
        requestSummary,
        'ERROR',
        { placed: false, slotId, zoneId: zone.zoneId },
        'SLOT_UNAVAILABLE',
        'The selected delivery slot is not available for this delivery zone.',
      );
      return {
        ok: false,
        error: {
          code: 'SLOT_UNAVAILABLE',
          message: 'The selected delivery slot is not available for this delivery zone.',
          httpStatus: 409,
        },
        trace,
      };
    }

    if (slotState.reservedCount >= slotState.capacity) {
      const trace = this.recordTrace(
        'place_order',
        startedAtMs,
        requestSummary,
        'ERROR',
        { placed: false, slotId, remaining: 0 },
        'SLOT_UNAVAILABLE',
        `Delivery slot "${slotState.label}" (${slotState.windowStart}–${slotState.windowEnd}) is full. Please choose another slot.`,
      );
      return {
        ok: false,
        error: {
          code: 'SLOT_UNAVAILABLE',
          message: `Delivery slot "${slotState.label}" (${slotState.windowStart}–${slotState.windowEnd}) is full. Please choose another slot.`,
          httpStatus: 409,
        },
        trace,
      };
    }

    // 8. Reserve the slot ONLY now that all checks and explicit approval passed.
    slotState.reservedCount += 1;

    const confirmedAtIso = new Date(this.now()).toISOString();
    const order: ConfirmedOrder = {
      orderId: generateId('SONA'),
      quoteId: quote.quoteId,
      idempotencyKey: rawIdempotencyKey || `idem_${quote.quoteId}`,
      status: 'CONFIRMED_LOCAL_SIMULATION',
      customer: {
        name: customer.name,
        phoneMasked: maskPhoneNumber(customer.phone),
        area: zone.areaName,
        postalCode: customer.postalCode,
        addressSummary: summarizeAddress(customer.address),
        ...(customer.notes ? { notes: customer.notes } : {}),
      },
      items: quote.items.map((item) => ({ ...item })),
      subtotalInr: quote.subtotalInr,
      taxRatePercent: quote.taxRatePercent,
      taxInr: quote.taxInr,
      deliveryFeeInr: quote.deliveryFeeInr,
      totalInr: quote.totalInr,
      currency: 'INR',
      deliverySlot: {
        slotId: slotState.slotId,
        label: slotState.label,
        windowStart: slotState.windowStart,
        windowEnd: slotState.windowEnd,
        reserved: true,
      },
      approvedAt: confirmedAtIso,
      confirmedAt: confirmedAtIso,
      executionMode: 'LOCAL_SIMULATION',
      dataSource: 'LOCAL_SAMPLE_DATASET',
      disclaimer: 'Simulated order stored in local backend memory only. No real restaurant order was transmitted.',
    };

    this.orders.set(order.orderId, order);
    this.orderByQuoteId.set(quote.quoteId, order);
    this.orderByIdempotencyKey.set(order.idempotencyKey, order);

    const trace = this.recordTrace(
      'place_order',
      startedAtMs,
      requestSummary,
      'SUCCESS',
      {
        orderId: order.orderId,
        quoteId: order.quoteId,
        slotId: order.deliverySlot.slotId,
        slotReserved: true,
        totalInr: order.totalInr,
        status: order.status,
      },
    );

    return { ok: true, data: order, trace };
  }

  /**
   * Read-only helper for testing/inspection to verify whether a slot's reserved count changed.
   */
  public getSlotSnapshot(slotId: string): DeliverySlot | null {
    const slot = this.slots.get(slotId);
    if (!slot) {
      return null;
    }
    const remaining = Math.max(0, slot.capacity - slot.reservedCount);
    return {
      slotId: slot.slotId,
      label: slot.label,
      windowStart: slot.windowStart,
      windowEnd: slot.windowEnd,
      capacity: slot.capacity,
      reservedCount: slot.reservedCount,
      remaining,
      available: remaining > 0,
      zoneIds: [...slot.zoneIds],
      reservedByThisCheck: false,
    };
  }
}

export const defaultSonaOrderService = new SonaOrderService();
