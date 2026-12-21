export type ExecutionMode = 'LOCAL_SIMULATION' | 'LIVE';

export type MenuCategory = 'Breakfast & Tiffin' | 'Dosa Varieties' | 'Rice & Meals' | 'Beverages';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  priceInr: number;
  servingLabel: string;
  isVegetarian: boolean;
  spiceLevel: 'Mild' | 'Medium' | 'Classic';
  available: boolean;
}

export interface OrderItemInput {
  itemId: string;
  quantity: number;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
  area: string;
  postalCode: string;
  notes?: string;
}

export interface QuotationLineItem {
  itemId: string;
  name: string;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
}

export interface OrderQuotation {
  quoteId: string;
  items: QuotationLineItem[];
  subtotalInr: number;
  taxRatePercent: number;
  taxInr: number;
  deliveryFeeInr: number;
  totalInr: number;
  currency: 'INR';
  createdAt: string;
  expiresAt: string;
  ttlMinutes: number;
  freeDeliveryThresholdInr: number;
  executionMode: ExecutionMode;
  dataSource: 'LOCAL_SAMPLE_DATASET';
}

export interface DeliveryZone {
  zoneId: string;
  areaName: string;
  postalCodes: string[];
  estimatedMinutesMin: number;
  estimatedMinutesMax: number;
  deliveryFeeInr: number;
  serviceable: boolean;
}

export interface DeliverySlot {
  slotId: string;
  label: string;
  windowStart: string;
  windowEnd: string;
  capacity: number;
  reservedCount: number;
  remaining: number;
  available: boolean;
  zoneIds: string[];
  reservedByThisCheck: false;
}

export interface DeliveryAvailabilityResult {
  area: string;
  postalCode: string;
  serviceable: boolean;
  zoneId: string | null;
  estimatedDeliveryWindow: string | null;
  slots: DeliverySlot[];
  slotReserved: false;
  checkedAt: string;
  notice: string;
  executionMode: ExecutionMode;
  dataSource: 'LOCAL_SAMPLE_DATASET';
}

export interface PlaceOrderInput {
  quoteId: string;
  slotId: string;
  customer: CustomerDetails;
  explicitApproval: boolean;
  idempotencyKey?: string;
}

export interface ConfirmedOrder {
  orderId: string;
  quoteId: string;
  idempotencyKey: string;
  status: 'CONFIRMED_LOCAL_SIMULATION';
  customer: {
    name: string;
    phoneMasked: string;
    area: string;
    postalCode: string;
    addressSummary: string;
    notes?: string;
  };
  items: QuotationLineItem[];
  subtotalInr: number;
  taxRatePercent: number;
  taxInr: number;
  deliveryFeeInr: number;
  totalInr: number;
  currency: 'INR';
  deliverySlot: {
    slotId: string;
    label: string;
    windowStart: string;
    windowEnd: string;
    reserved: true;
  };
  approvedAt: string;
  confirmedAt: string;
  executionMode: ExecutionMode;
  dataSource: 'LOCAL_SAMPLE_DATASET';
  disclaimer: string;
}

export type ToolName =
  | 'calculate_order_total'
  | 'check_delivery_availability'
  | 'place_order';

export interface ToolTraceEntry {
  traceId: string;
  toolName: ToolName;
  delegationType: 'CLIENT_DELEGATION_SIMULATED';
  executionMode: ExecutionMode;
  liveDelegationActive: false;
  timestamp: string;
  durationMs: number;
  status: 'SUCCESS' | 'ERROR';
  requestSummary: Record<string, unknown>;
  responseSummary: Record<string, unknown>;
  errorCode?: string;
  errorMessage?: string;
}

export interface Lesson7StatusResponse {
  lesson: 'Lesson 7 – Sona Restaurant Food Delivery Assistant';
  restaurant: string;
  cuisine: 'South Indian';
  executionMode: 'LOCAL_SIMULATION';
  liveIntegrationEnabled: false;
  delegationPattern: 'CLIENT_DELEGATION';
  dataSource: 'LOCAL_SAMPLE_DATASET';
  openAiKeyConfiguredOnServer: boolean;
  missingLiveRequirements: string[];
  quoteTtlMinutes: number;
  taxRatePercent: number;
  defaultDeliveryFeeInr: number;
  freeDeliveryThresholdInr: number;
  serviceableAreas: Array<{ areaName: string; postalCodes: string[]; estimatedMinutes: string }>;
}

export interface ToolResult<T> {
  ok: true;
  data: T;
  trace: ToolTraceEntry;
}

export interface ToolErrorResult {
  ok: false;
  error: {
    code: string;
    message: string;
    httpStatus: number;
    details?: string[];
  };
  trace: ToolTraceEntry;
}

export type ServiceResult<T> = ToolResult<T> | ToolErrorResult;
