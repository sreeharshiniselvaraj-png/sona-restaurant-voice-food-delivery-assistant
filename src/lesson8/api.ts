import type { EvaluationSummary } from './types';

export async function fetchLesson8Evaluation(): Promise<EvaluationSummary> {
  const response = await fetch('/api/lesson8/run');
  if (!response.ok) {
    throw new Error('Could not execute Lesson 8 evaluation suite.');
  }
  return (await response.json()) as EvaluationSummary;
}
