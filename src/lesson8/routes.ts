import express from 'express';
import { defaultLesson8Evaluator } from './evaluator';

export function createLesson8Router() {
  const router = express.Router();

  router.get('/status', (_req, res) => {
    res.json({
      lesson: 'Lesson 8 – Evaluating GPT-Live (Local Simulation Harness)',
      executionMode: 'LOCAL_SIMULATION',
      liveIntegrationEnabled: false,
      description: 'Executes automated evaluation scenarios, code-based graders, and P50/P90 latency metrics.',
    });
  });

  router.get('/run', (_req, res) => {
    const summary = defaultLesson8Evaluator.runEvaluation();
    res.json(summary);
  });

  router.post('/run', (_req, res) => {
    const summary = defaultLesson8Evaluator.runEvaluation();
    res.json(summary);
  });

  return router;
}
