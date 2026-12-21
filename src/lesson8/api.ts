import type { EvaluationSummary } from './types';

export async function fetchLesson8Evaluation(): Promise<EvaluationSummary> {
  let response = await fetch('/api/lesson8/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    // Fallback to GET if POST request failed or route is GET-only
    response = await fetch('/api/lesson8/run', { method: 'GET' });
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(
      `Evaluation API failed (HTTP ${response.status} ${response.statusText})${
        errorBody ? `: ${errorBody.slice(0, 200)}` : ''
      }`,
    );
  }

  return (await response.json()) as EvaluationSummary;
}
