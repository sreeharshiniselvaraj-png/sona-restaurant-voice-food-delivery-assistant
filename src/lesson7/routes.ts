import express from 'express';
import { defaultSonaOrderService, redactForLog, type SonaOrderService } from './service';

export function createLesson7Router(service: SonaOrderService = defaultSonaOrderService) {
  const router = express.Router();

  // Never expose OPENAI_API_KEY or any secret value to the browser.
  const openAiKeyConfigured = Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim().length > 0);

  router.get('/status', (_req, res) => {
    res.json(service.getStatus(openAiKeyConfigured));
  });

  router.get('/menu', (_req, res) => {
    res.json({
      restaurant: 'Sona Restaurant',
      cuisine: 'South Indian',
      currency: 'INR',
      dataSource: 'LOCAL_SAMPLE_DATASET',
      executionMode: 'LOCAL_SIMULATION',
      items: service.getMenu(),
    });
  });

  router.get('/traces', (_req, res) => {
    res.json({
      executionMode: 'LOCAL_SIMULATION',
      liveDelegationActive: false,
      traces: service.getTraceLog(),
    });
  });

  router.get('/orders', (_req, res) => {
    res.json({
      executionMode: 'LOCAL_SIMULATION',
      dataSource: 'LOCAL_SAMPLE_DATASET',
      orders: service.getConfirmedOrders(),
    });
  });

  // Backend Tool 1: calculate_order_total
  router.post('/tools/calculate-order-total', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    // Explicitly pick only `items` so client-provided prices/totals are never forwarded.
    const result = service.calculateOrderTotal({ items: body.items });
    if (!result.ok) {
      res.status(result.error.httpStatus).json({
        ok: false,
        error: {
          code: result.error.code,
          message: result.error.message,
          details: result.error.details,
        },
        trace: result.trace,
      });
      return;
    }
    res.json(result);
  });

  // Backend Tool 2: check_delivery_availability
  router.post('/tools/check-delivery-availability', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = service.checkDeliveryAvailability({
      area: body.area,
      postalCode: body.postalCode,
    });
    if (!result.ok) {
      res.status(result.error.httpStatus).json({
        ok: false,
        error: {
          code: result.error.code,
          message: result.error.message,
          details: result.error.details,
        },
        trace: result.trace,
      });
      return;
    }
    res.json(result);
  });

  // Backend Tool 3: place_order
  router.post('/tools/place-order', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = service.placeOrder({
      quoteId: body.quoteId,
      slotId: body.slotId,
      customer: body.customer,
      explicitApproval: body.explicitApproval,
      idempotencyKey: body.idempotencyKey,
    });
    if (!result.ok) {
      res.status(result.error.httpStatus).json({
        ok: false,
        error: {
          code: result.error.code,
          message: result.error.message,
          details: result.error.details,
        },
        trace: result.trace,
      });
      return;
    }
    res.status(201).json(result);
  });

  // Reset only local simulation state for fresh classroom walkthroughs.
  router.post('/reset', (_req, res) => {
    service.resetSimulationState();
    res.json({
      ok: true,
      message: 'Local simulation state reset. Initial delivery slot counts restored.',
      executionMode: 'LOCAL_SIMULATION',
    });
  });

  // Defensive JSON error handler with secret redaction
  router.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const safeError = redactForLog(err instanceof Error ? err.message : 'Unexpected server error');
    res.status(500).json({
      ok: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: typeof safeError === 'string' ? safeError : 'Unexpected server error',
      },
    });
  });

  return router;
}
