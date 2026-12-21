import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Play,
  RefreshCw,
  ShieldAlert,
  Sliders,
  Target,
} from 'lucide-react';
import { fetchLesson8Evaluation } from './api';
import type { EvaluationSummary } from './types';

export function Lesson8EvalView() {
  const [summary, setSummary] = useState<EvaluationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  const runEval = async () => {
    try {
      setRunning(true);
      setError(null);
      const data = await fetchLesson8Evaluation();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation run failed.');
    } finally {
      setLoading(false);
      setRunning(false);
    }
  };

  useEffect(() => {
    runEval();
  }, []);

  if (loading && !summary) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-40 rounded-2xl bg-stone-200/80" />
        <div className="h-72 rounded-xl bg-stone-200/70" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        <h2 className="font-semibold">Evaluation Error</h2>
        <p className="mt-1">{error}</p>
        <button
          type="button"
          onClick={runEval}
          className="mt-3 rounded-lg bg-rose-900 px-4 py-2 text-xs font-semibold text-white"
        >
          Retry Evaluation
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-amber-800">
              Lesson 8 · Evaluating GPT-Live · <span className="font-semibold">LOCAL SIMULATION</span>
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-900 mt-1">
              Local Simulation Evaluation Dashboard
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-stone-600">
              Automated testing harness evaluating the Sona Restaurant Food Delivery Assistant across 6 core scenarios, code-based safety/pricing graders, and P50/P90 latency metrics.
            </p>
          </div>

          <button
            type="button"
            disabled={running}
            onClick={runEval}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 whitespace-nowrap shrink-0"
          >
            {running ? (
              <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            {running ? 'Running evaluation…' : 'Run Evaluation Suite'}
          </button>
        </div>

        {summary && (
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-stone-200 sm:grid-cols-4">
            <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-4">
              <p className="text-xs font-medium text-stone-500">Task Completion Rate</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-950">
                {summary.taskCompletionRatePercent}%
              </p>
              <p className="mt-0.5 text-[11px] text-stone-600">
                {summary.passedScenarios} of {summary.totalScenarios} scenarios passed
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-4">
              <p className="text-xs font-medium text-stone-500">Tool Selection Accuracy</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-stone-900">
                {summary.toolSelectionAccuracyPercent}%
              </p>
              <p className="mt-0.5 text-[11px] text-stone-600">Correct tool routing</p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-4">
              <p className="text-xs font-medium text-stone-500">Tool Argument Accuracy</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-stone-900">
                {summary.toolArgumentAccuracyPercent}%
              </p>
              <p className="mt-0.5 text-[11px] text-stone-600">Valid items & parameters</p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-4">
              <p className="text-xs font-medium text-stone-500">Latency P50 / P90</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-stone-900">
                {summary.latencyStats.p50Ms}ms / {summary.latencyStats.p90Ms}ms
              </p>
              <p className="mt-0.5 text-[11px] text-stone-600">Sample size N = {summary.latencyStats.sampleSize}</p>
            </div>
          </div>
        )}
      </section>

      {/* Scenario Results Table */}
      {summary && (
        <section aria-labelledby="scenarios-heading" className="space-y-4">
          <div className="border-b border-stone-200 pb-3">
            <h2 id="scenarios-heading" className="font-display text-xl font-semibold text-stone-900">
              Evaluation Scenarios & Grader Results
            </h2>
            <p className="mt-0.5 text-xs text-stone-600">
              Six mandatory scenarios covering direct answers, required actions, corrections, missing info, forbidden actions, and robustness conditions
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-stone-200 bg-stone-50 font-semibold text-stone-700">
                <tr>
                  <th className="px-4 py-3">Scenario</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Expected Behavior</th>
                  <th className="px-4 py-3">Actual Result</th>
                  <th className="px-4 py-3 text-center">Grader</th>
                  <th className="px-4 py-3 text-right">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {summary.scenarios.map((sc) => (
                  <tr key={sc.scenarioId} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3 font-semibold text-stone-900">
                      {sc.scenarioName}
                      <p className="font-normal text-stone-500 mt-0.5 max-w-xs">{sc.description}</p>
                    </td>
                    <td className="px-4 py-3 text-stone-600 whitespace-nowrap">{sc.category}</td>
                    <td className="px-4 py-3 text-stone-600 max-w-xs">{sc.expectedBehavior}</td>
                    <td className="px-4 py-3 text-stone-800 max-w-xs font-medium">
                      {sc.actualBehavior}
                      {sc.failureExplanation && (
                        <p className="text-rose-700 font-normal mt-0.5">{sc.failureExplanation}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {sc.passed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-800 font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Pass
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-rose-800 font-semibold">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          Fail
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-stone-900">
                      {sc.executionLatencyMs} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Latency Distribution & Code-Based Graders Summary */}
      {summary && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 p-0.5 text-emerald-900" aria-hidden="true" />
              <h3 className="font-display text-lg font-semibold text-stone-900">
                Latency Statistics (Sample Size N = {summary.latencyStats.sampleSize})
              </h3>
            </div>
            <p className="text-xs text-stone-600">
              Measured execution duration for backend tools and utterance processing under local simulation.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 pt-2 text-xs">
              <div className="rounded-lg bg-stone-50 p-3 border border-stone-200">
                <p className="text-stone-500">P50 Latency</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-stone-900">
                  {summary.latencyStats.p50Ms} ms
                </p>
              </div>
              <div className="rounded-lg bg-stone-50 p-3 border border-stone-200">
                <p className="text-stone-500">P90 Latency</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-stone-900">
                  {summary.latencyStats.p90Ms} ms
                </p>
              </div>
              <div className="rounded-lg bg-stone-50 p-3 border border-stone-200">
                <p className="text-stone-500">Mean Latency</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-stone-900">
                  {summary.latencyStats.meanMs} ms
                </p>
              </div>
              <div className="rounded-lg bg-stone-50 p-3 border border-stone-200">
                <p className="text-stone-500">Min Latency</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-stone-900">
                  {summary.latencyStats.minMs} ms
                </p>
              </div>
              <div className="rounded-lg bg-stone-50 p-3 border border-stone-200">
                <p className="text-stone-500">Max Latency</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-stone-900">
                  {summary.latencyStats.maxMs} ms
                </p>
              </div>
              <div className="rounded-lg bg-stone-50 p-3 border border-stone-200">
                <p className="text-stone-500">Sample Count</p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-900">
                  N = {summary.latencyStats.sampleSize}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Target className="h-5 text-emerald-900" aria-hidden="true" />
              <h3 className="font-display text-lg font-semibold text-stone-900">
                Code-Based Graders & LLM Judge Status
              </h3>
            </div>
            <p className="text-xs text-stone-600">
              Deterministic programmatic validators enforce pricing authority, 15-min expiry, approval gates, duplicate blocking, and PII redaction.
            </p>

            <div className="space-y-2 pt-1 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-stone-50 p-3 border border-stone-200">
                <span className="font-semibold text-stone-900">Code-Based Graders Pass Rate</span>
                <span className="font-mono font-bold text-emerald-900 tabular-nums">
                  {summary.coderGraderPassRatePercent}%
                </span>
              </div>

              <div className="rounded-lg bg-amber-50/60 p-3 border border-amber-200 space-y-1.5 text-amber-950">
                <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  LLM-as-a-Judge Component (Separate)
                </div>
                <p className="text-[11px] leading-relaxed">
                  {summary.llmJudgeRubric.notice} No synthetic or fabricated LLM judge scores are generated during local simulation.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
