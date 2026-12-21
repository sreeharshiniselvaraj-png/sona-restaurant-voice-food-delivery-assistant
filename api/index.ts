import express from 'express';
import { createLesson7Router } from '../src/lesson7/routes';
import { createLesson8Router } from '../src/lesson8/routes';

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// Handle malformed JSON request bodies cleanly without leaking stack traces.
app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).json({
      ok: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Request body must be valid JSON.',
      },
    });
    return;
  }
  next(err);
});

// Mount isolated Lesson 7 & Lesson 8 API routers for Vercel serverless execution
app.use('/api/lesson7', createLesson7Router());
app.use('/api/lesson8', createLesson8Router());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'voice-architecture-lab' });
});

export default app;
