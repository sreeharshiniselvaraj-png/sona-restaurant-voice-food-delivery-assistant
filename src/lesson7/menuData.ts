import type { DeliveryZone, MenuItem } from './types';

/**
 * Deterministic local sample dataset for Sona Restaurant (South Indian cuisine).
 * Kept strictly separate from backend business logic.
 * Prices are sample values in Indian Rupees (INR) for educational simulation only.
 */
export const RESTAURANT_INFO = {
  name: 'Sona Restaurant',
  cuisine: 'South Indian' as const,
  tagline: 'Traditional South Indian kitchen — local sample dataset for Lesson 7 client delegation practice.',
  currency: 'INR' as const,
  taxRatePercent: 5,
  defaultDeliveryFeeInr: 40,
  freeDeliveryThresholdInr: 500,
  quoteTtlMinutes: 15,
};

export const MENU_ITEMS: readonly MenuItem[] = Object.freeze([
  {
    id: 'idli',
    name: 'Idli',
    category: 'Breakfast & Tiffin',
    description: 'Two soft steamed rice-and-lentil cakes served with sambar and coconut chutney.',
    priceInr: 60,
    servingLabel: '2 pieces',
    isVegetarian: true,
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'vada',
    name: 'Vada',
    category: 'Breakfast & Tiffin',
    description: 'Crispy fried urad dal medu vada paired with fresh coconut chutney and sambar.',
    priceInr: 55,
    servingLabel: '1 piece',
    isVegetarian: true,
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'pongal',
    name: 'Pongal',
    category: 'Breakfast & Tiffin',
    description: 'Warm ven pongal tempered with ghee, black pepper, cumin, ginger, and roasted cashews.',
    priceInr: 95,
    servingLabel: '1 bowl',
    isVegetarian: true,
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'poori',
    name: 'Poori',
    category: 'Breakfast & Tiffin',
    description: 'Two puffed whole-wheat pooris served alongside spiced potato masala.',
    priceInr: 100,
    servingLabel: '2 pieces',
    isVegetarian: true,
    spiceLevel: 'Medium',
    available: true,
  },
  {
    id: 'plain_dosa',
    name: 'Plain Dosa',
    category: 'Dosa Varieties',
    description: 'Thin crisp fermented rice-and-lentil crepe served with sambar and two chutneys.',
    priceInr: 85,
    servingLabel: '1 dosa',
    isVegetarian: true,
    spiceLevel: 'Classic',
    available: true,
  },
  {
    id: 'masala_dosa',
    name: 'Masala Dosa',
    category: 'Dosa Varieties',
    description: 'Golden crisp dosa filled with spiced onion-potato palya, served with chutneys and sambar.',
    priceInr: 120,
    servingLabel: '1 dosa',
    isVegetarian: true,
    spiceLevel: 'Medium',
    available: true,
  },
  {
    id: 'ghee_roast_dosa',
    name: 'Ghee Roast Dosa',
    category: 'Dosa Varieties',
    description: 'Extra-crisp crepe roasted with clarified butter, paired with podi, chutney, and sambar.',
    priceInr: 145,
    servingLabel: '1 dosa',
    isVegetarian: true,
    spiceLevel: 'Classic',
    available: true,
  },
  {
    id: 'south_indian_meals',
    name: 'South Indian Meals',
    category: 'Rice & Meals',
    description: 'Complete vegetarian thali with steamed rice, sambar, rasam, kootu, poriyal, curd, appalam, and sweet.',
    priceInr: 220,
    servingLabel: 'Full thali',
    isVegetarian: true,
    spiceLevel: 'Classic',
    available: true,
  },
  {
    id: 'lemon_rice',
    name: 'Lemon Rice',
    category: 'Rice & Meals',
    description: 'Tangy tempered rice tossed with fresh lemon juice, turmeric, peanuts, and curry leaves.',
    priceInr: 110,
    servingLabel: '1 plate',
    isVegetarian: true,
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'curd_rice',
    name: 'Curd Rice',
    category: 'Rice & Meals',
    description: 'Cooling creamy yogurt rice finished with mustard seeds, green chilli, ginger, and pomegranate.',
    priceInr: 105,
    servingLabel: '1 plate',
    isVegetarian: true,
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'filter_coffee',
    name: 'Filter Coffee',
    category: 'Beverages',
    description: 'Freshly brewed chicory-blend decoction frothed with hot milk in traditional brass style.',
    priceInr: 45,
    servingLabel: '150 ml',
    isVegetarian: true,
    spiceLevel: 'Classic',
    available: true,
  },
]);

export const DELIVERY_ZONES: readonly DeliveryZone[] = Object.freeze([
  {
    zoneId: 'zone_mylapore',
    areaName: 'Mylapore',
    postalCodes: ['600004', '600028'],
    estimatedMinutesMin: 25,
    estimatedMinutesMax: 35,
    deliveryFeeInr: 40,
    serviceable: true,
  },
  {
    zoneId: 'zone_adyar',
    areaName: 'Adyar',
    postalCodes: ['600020', '600041'],
    estimatedMinutesMin: 30,
    estimatedMinutesMax: 45,
    deliveryFeeInr: 40,
    serviceable: true,
  },
  {
    zoneId: 'zone_t_nagar',
    areaName: 'T. Nagar',
    postalCodes: ['600017', '600018'],
    estimatedMinutesMin: 30,
    estimatedMinutesMax: 40,
    deliveryFeeInr: 40,
    serviceable: true,
  },
  {
    zoneId: 'zone_indiranagar',
    areaName: 'Indiranagar',
    postalCodes: ['560038', '560008'],
    estimatedMinutesMin: 25,
    estimatedMinutesMax: 40,
    deliveryFeeInr: 40,
    serviceable: true,
  },
  {
    zoneId: 'zone_jayanagar',
    areaName: 'Jayanagar',
    postalCodes: ['560011', '560041'],
    estimatedMinutesMin: 30,
    estimatedMinutesMax: 45,
    deliveryFeeInr: 40,
    serviceable: true,
  },
]);

export interface DeliverySlotTemplate {
  slotId: string;
  label: string;
  windowStart: string;
  windowEnd: string;
  capacity: number;
  initialReservedCount: number;
  zoneIds: string[];
}

/**
 * Deterministic initial delivery slots.
 * Slot `slot_peak_full` intentionally starts full so learners and tests can verify
 * unavailable delivery slot handling cleanly.
 */
export const INITIAL_DELIVERY_SLOTS: readonly DeliverySlotTemplate[] = Object.freeze([
  {
    slotId: 'slot_morning_express',
    label: 'Morning Express',
    windowStart: '09:00',
    windowEnd: '09:45',
    capacity: 6,
    initialReservedCount: 2,
    zoneIds: ['zone_mylapore', 'zone_adyar', 'zone_t_nagar', 'zone_indiranagar', 'zone_jayanagar'],
  },
  {
    slotId: 'slot_midday_standard',
    label: 'Midday Standard',
    windowStart: '12:15',
    windowEnd: '13:00',
    capacity: 5,
    initialReservedCount: 1,
    zoneIds: ['zone_mylapore', 'zone_adyar', 'zone_t_nagar', 'zone_indiranagar', 'zone_jayanagar'],
  },
  {
    slotId: 'slot_peak_full',
    label: 'Peak Lunch (Full)',
    windowStart: '13:00',
    windowEnd: '13:45',
    capacity: 4,
    initialReservedCount: 4,
    zoneIds: ['zone_mylapore', 'zone_adyar', 'zone_t_nagar', 'zone_indiranagar', 'zone_jayanagar'],
  },
  {
    slotId: 'slot_evening_tiffin',
    label: 'Evening Tiffin',
    windowStart: '17:30',
    windowEnd: '18:15',
    capacity: 6,
    initialReservedCount: 1,
    zoneIds: ['zone_mylapore', 'zone_adyar', 'zone_t_nagar', 'zone_indiranagar', 'zone_jayanagar'],
  },
  {
    slotId: 'slot_dinner_early',
    label: 'Early Dinner',
    windowStart: '19:30',
    windowEnd: '20:15',
    capacity: 6,
    initialReservedCount: 2,
    zoneIds: ['zone_mylapore', 'zone_adyar', 'zone_t_nagar', 'zone_indiranagar', 'zone_jayanagar'],
  },
]);
