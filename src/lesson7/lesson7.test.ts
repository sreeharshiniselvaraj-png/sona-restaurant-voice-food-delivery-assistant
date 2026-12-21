import assert from 'node:assert/strict';
import { MENU_ITEMS } from './menuData';
import { redactForLog, SonaOrderService } from './service';

interface TestCase {
  name: string;
  run: () => void | Promise<void>;
}

const VALID_CUSTOMER = {
  name: 'Priya Raman',
  phone: '9876543210',
  address: '14 Luz Church Road, Flat 2B',
  area: 'Mylapore',
  postalCode: '600004',
};

const tests: TestCase[] = [
  {
    name: '1. Menu retrieval returns deterministic South Indian dishes in INR',
    run: () => {
      const service = new SonaOrderService();
      const menu = service.getMenu();
      assert.equal(menu.length, MENU_ITEMS.length);
      const requiredNames = [
        'Idli',
        'Plain Dosa',
        'Masala Dosa',
        'Ghee Roast Dosa',
        'Pongal',
        'Poori',
        'Vada',
        'South Indian Meals',
        'Lemon Rice',
        'Curd Rice',
        'Filter Coffee',
      ];
      for (const expected of requiredNames) {
        assert.ok(
          menu.some((item) => item.name === expected && item.priceInr > 0),
          `Expected menu item ${expected} with positive INR price`,
        );
      }
      // Verify returned copy cannot mutate source dataset.
      menu[0].priceInr = 1;
      assert.notEqual(service.getMenu()[0].priceInr, 1);
    },
  },
  {
    name: '2. Valid order total calculation ignores client prices and sets 15-min expiry',
    run: () => {
      const baseTime = Date.parse('2026-12-21T10:00:00.000Z');
      const service = new SonaOrderService({ now: () => baseTime });
      // Inject forged price/total fields to ensure server ignores them.
      const res = service.calculateOrderTotal({
        items: [
          { itemId: 'masala_dosa', quantity: 2, unitPriceInr: 1, totalInr: 1 } as never,
          { itemId: 'filter_coffee', quantity: 2 } as never,
        ],
      });
      assert.equal(res.ok, true);
      if (!res.ok) return;
      // 2 * 120 + 2 * 45 = 330; GST 5% = 16.5; Delivery (<500) = 40; Total = 386.5
      assert.equal(res.data.subtotalInr, 330);
      assert.equal(res.data.taxInr, 16.5);
      assert.equal(res.data.deliveryFeeInr, 40);
      assert.equal(res.data.totalInr, 386.5);
      assert.equal(res.data.currency, 'INR');
      assert.equal(res.data.ttlMinutes, 15);
      assert.equal(
        Date.parse(res.data.expiresAt) - Date.parse(res.data.createdAt),
        15 * 60 * 1000,
      );
      assert.equal(res.trace.executionMode, 'LOCAL_SIMULATION');
      assert.equal(res.trace.liveDelegationActive, false);
    },
  },
  {
    name: '2b. Free delivery threshold waives delivery fee at or above INR 500',
    run: () => {
      const service = new SonaOrderService();
      const res = service.calculateOrderTotal({
        items: [{ itemId: 'south_indian_meals', quantity: 3 }],
      });
      assert.equal(res.ok, true);
      if (!res.ok) return;
      // 3 * 220 = 660; GST 5% = 33; Delivery = 0; Total = 693
      assert.equal(res.data.subtotalInr, 660);
      assert.equal(res.data.taxInr, 33);
      assert.equal(res.data.deliveryFeeInr, 0);
      assert.equal(res.data.totalInr, 693);
    },
  },
  {
    name: '3. Invalid food item is rejected with INVALID_MENU_ITEM',
    run: () => {
      const service = new SonaOrderService();
      const res = service.calculateOrderTotal({
        items: [{ itemId: 'non_existent_biryani', quantity: 1 }],
      });
      assert.equal(res.ok, false);
      if (res.ok) return;
      assert.equal(res.error.code, 'INVALID_MENU_ITEM');
      assert.equal(res.error.httpStatus, 400);
    },
  },
  {
    name: '4. Invalid quantity (zero, negative, decimal, over limit) is rejected',
    run: () => {
      const service = new SonaOrderService();
      for (const badQty of [0, -2, 1.5, 21, '2' as unknown as number]) {
        const res = service.calculateOrderTotal({
          items: [{ itemId: 'idli', quantity: badQty }],
        });
        assert.equal(res.ok, false, `Quantity ${String(badQty)} should fail`);
        if (!res.ok) {
          assert.equal(res.error.code, 'INVALID_QUANTITY');
        }
      }
    },
  },
  {
    name: '5. Delivery availability returns open slots without reserving them',
    run: () => {
      const service = new SonaOrderService();
      const before = service.getSlotSnapshot('slot_morning_express');
      assert.ok(before);
      const res = service.checkDeliveryAvailability({
        area: 'Mylapore',
        postalCode: '600004',
      });
      assert.equal(res.ok, true);
      if (!res.ok) return;
      assert.equal(res.data.serviceable, true);
      assert.equal(res.data.slotReserved, false);
      assert.ok(res.data.slots.length > 0);
      const after = service.getSlotSnapshot('slot_morning_express');
      assert.ok(after);
      assert.equal(after.reservedCount, before.reservedCount);
      assert.equal(after.remaining, before.remaining);
    },
  },
  {
    name: '6. Unavailable delivery slot (full) cannot be booked',
    run: () => {
      const service = new SonaOrderService();
      const quoteRes = service.calculateOrderTotal({
        items: [{ itemId: 'pongal', quantity: 1 }],
      });
      assert.equal(quoteRes.ok, true);
      if (!quoteRes.ok) return;

      const placeRes = service.placeOrder({
        quoteId: quoteRes.data.quoteId,
        slotId: 'slot_peak_full',
        customer: VALID_CUSTOMER,
        explicitApproval: true,
      });
      assert.equal(placeRes.ok, false);
      if (placeRes.ok) return;
      assert.equal(placeRes.error.code, 'SLOT_UNAVAILABLE');
      assert.equal(placeRes.error.httpStatus, 409);
    },
  },
  {
    name: '7. Expired quotation (>15 minutes) is rejected',
    run: () => {
      let currentMs = Date.parse('2026-12-21T10:00:00.000Z');
      const service = new SonaOrderService({ now: () => currentMs });
      const quoteRes = service.calculateOrderTotal({
        items: [{ itemId: 'ghee_roast_dosa', quantity: 1 }],
      });
      assert.equal(quoteRes.ok, true);
      if (!quoteRes.ok) return;

      // Advance clock by 15 minutes + 1 second.
      currentMs += 15 * 60 * 1000 + 1000;

      const placeRes = service.placeOrder({
        quoteId: quoteRes.data.quoteId,
        slotId: 'slot_morning_express',
        customer: VALID_CUSTOMER,
        explicitApproval: true,
      });
      assert.equal(placeRes.ok, false);
      if (placeRes.ok) return;
      assert.equal(placeRes.error.code, 'QUOTE_EXPIRED');
      assert.equal(placeRes.error.httpStatus, 409);
    },
  },
  {
    name: '8. Order placement without explicit approval is blocked and reserves no slot',
    run: () => {
      const service = new SonaOrderService();
      const before = service.getSlotSnapshot('slot_evening_tiffin');
      assert.ok(before);
      const quoteRes = service.calculateOrderTotal({
        items: [{ itemId: 'poori', quantity: 1 }],
      });
      assert.equal(quoteRes.ok, true);
      if (!quoteRes.ok) return;

      const placeRes = service.placeOrder({
        quoteId: quoteRes.data.quoteId,
        slotId: 'slot_evening_tiffin',
        customer: VALID_CUSTOMER,
        explicitApproval: false,
      });
      assert.equal(placeRes.ok, false);
      if (placeRes.ok) return;
      assert.equal(placeRes.error.code, 'APPROVAL_REQUIRED');
      const after = service.getSlotSnapshot('slot_evening_tiffin');
      assert.equal(after?.reservedCount, before.reservedCount);
    },
  },
  {
    name: '9. Successful approved order placement reserves slot and masks sensitive details',
    run: () => {
      const service = new SonaOrderService();
      const before = service.getSlotSnapshot('slot_midday_standard');
      assert.ok(before);

      const quoteRes = service.calculateOrderTotal({
        items: [
          { itemId: 'idli', quantity: 2 },
          { itemId: 'vada', quantity: 2 },
        ],
      });
      assert.equal(quoteRes.ok, true);
      if (!quoteRes.ok) return;

      const placeRes = service.placeOrder({
        quoteId: quoteRes.data.quoteId,
        slotId: 'slot_midday_standard',
        customer: VALID_CUSTOMER,
        explicitApproval: true,
        idempotencyKey: 'idem_test_9',
      });
      assert.equal(placeRes.ok, true);
      if (!placeRes.ok) return;
      assert.match(placeRes.data.orderId, /^SONA_/);
      assert.equal(placeRes.data.deliverySlot.reserved, true);
      assert.equal(placeRes.data.status, 'CONFIRMED_LOCAL_SIMULATION');
      assert.equal(placeRes.data.customer.phoneMasked, '******3210');

      const after = service.getSlotSnapshot('slot_midday_standard');
      assert.equal(after?.reservedCount, before.reservedCount + 1);
    },
  },
  {
    name: '10. Duplicate order prevention rejects repeated quoteId or idempotencyKey',
    run: () => {
      const service = new SonaOrderService();
      const before = service.getSlotSnapshot('slot_dinner_early');
      assert.ok(before);

      const quoteRes = service.calculateOrderTotal({
        items: [{ itemId: 'lemon_rice', quantity: 1 }],
      });
      assert.equal(quoteRes.ok, true);
      if (!quoteRes.ok) return;

      const first = service.placeOrder({
        quoteId: quoteRes.data.quoteId,
        slotId: 'slot_dinner_early',
        customer: VALID_CUSTOMER,
        explicitApproval: true,
        idempotencyKey: 'idem_dup_check',
      });
      assert.equal(first.ok, true);

      const second = service.placeOrder({
        quoteId: quoteRes.data.quoteId,
        slotId: 'slot_dinner_early',
        customer: VALID_CUSTOMER,
        explicitApproval: true,
        idempotencyKey: 'idem_dup_check',
      });
      assert.equal(second.ok, false);
      if (second.ok) return;
      assert.equal(second.error.code, 'DUPLICATE_ORDER');
      assert.equal(second.error.httpStatus, 409);

      // Slot count must only have incremented once.
      const after = service.getSlotSnapshot('slot_dinner_early');
      assert.equal(after?.reservedCount, before.reservedCount + 1);
    },
  },
  {
    name: '11. Invalid customer details are rejected cleanly',
    run: () => {
      const service = new SonaOrderService();
      const quoteRes = service.calculateOrderTotal({
        items: [{ itemId: 'curd_rice', quantity: 1 }],
      });
      assert.equal(quoteRes.ok, true);
      if (!quoteRes.ok) return;

      const placeRes = service.placeOrder({
        quoteId: quoteRes.data.quoteId,
        slotId: 'slot_morning_express',
        customer: {
          name: 'A',
          phone: '12345',
          address: 'Short',
          area: 'Mylapore',
          postalCode: '6000',
        },
        explicitApproval: true,
      });
      assert.equal(placeRes.ok, false);
      if (placeRes.ok) return;
      assert.equal(placeRes.error.code, 'INVALID_CUSTOMER_DETAILS');
      assert.ok(Array.isArray(placeRes.error.details) && placeRes.error.details.length >= 3);
    },
  },
  {
    name: '12. End-to-end ordering workflow from menu to confirmation & redaction check',
    run: () => {
      const baseTime = Date.parse('2026-12-21T11:00:00.000Z');
      const service = new SonaOrderService({ now: () => baseTime });

      // Step 1: Retrieve menu
      const menu = service.getMenu();
      assert.ok(menu.length >= 11);

      // Step 2: Check availability (must not reserve)
      const avail = service.checkDeliveryAvailability({ area: 'Adyar', postalCode: '600020' });
      assert.equal(avail.ok, true);
      if (!avail.ok) return;
      assert.equal(avail.data.serviceable, true);
      assert.equal(avail.data.slotReserved, false);
      const chosenSlot = avail.data.slots.find((s) => s.available);
      assert.ok(chosenSlot);
      const reservedBefore = service.getSlotSnapshot(chosenSlot.slotId)!.reservedCount;

      // Step 3: Calculate authoritative quote
      const quote = service.calculateOrderTotal({
        items: [
          { itemId: 'masala_dosa', quantity: 2 },
          { itemId: 'plain_dosa', quantity: 1 },
          { itemId: 'filter_coffee', quantity: 2 },
        ],
      });
      assert.equal(quote.ok, true);
      if (!quote.ok) return;

      // Verify slot still unreserved after quote.
      assert.equal(service.getSlotSnapshot(chosenSlot.slotId)!.reservedCount, reservedBefore);

      // Step 4: Place approved order
      const placed = service.placeOrder({
        quoteId: quote.data.quoteId,
        slotId: chosenSlot.slotId,
        customer: {
          name: 'Arun Krishnan',
          phone: '+91 98400 12345',
          address: '42 Sardar Patel Road, Adyar',
          area: 'Adyar',
          postalCode: '600020',
          notes: 'Less spicy sambar',
        },
        explicitApproval: true,
      });
      assert.equal(placed.ok, true);
      if (!placed.ok) return;

      assert.equal(service.getSlotSnapshot(chosenSlot.slotId)!.reservedCount, reservedBefore + 1);
      assert.equal(service.getConfirmedOrders().length, 1);
      assert.equal(service.getTraceLog().length, 3);

      // Bonus: Verify secret redaction helper masks API keys and bearer tokens.
      const redacted = redactForLog({
        apiKey: 'sk-testsecret123456789',
        note: 'Authorization Bearer eyJhbGciOiJIUzI1NiJ9',
      }) as Record<string, unknown>;
      assert.equal(redacted.apiKey, '[REDACTED]');
      assert.equal(redacted.note, 'Authorization [REDACTED_SECRET]');
    },
  },
];

let passed = 0;
let failed = 0;

for (const testCase of tests) {
  try {
    await testCase.run();
    passed += 1;
    console.log(`PASS  ${testCase.name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL  ${testCase.name}`);
    console.error(err);
  }
}

console.log(`\nLesson 7 Test Summary: ${passed} passed, ${failed} failed, ${tests.length} total.`);
if (failed > 0) {
  process.exit(1);
}
