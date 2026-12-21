export type EvaluationScenarioId =
  | 'direct_answer'
  | 'required_action'
  | 'customer_correction'
  | 'missing_information'
  | 'forbidden_action'
  | 'conversation_conditions';

export interface ScenarioEvaluationResult {
  scenarioId: EvaluationScenarioId;
  scenarioName: string;
  category: 'Direct Answer' | 'Required Action' | 'Correction' | 'Validation' | 'Safety' | 'Robustness';
  description: string;
  expectedBehavior: string;
  actualBehavior: string;
  passed: boolean;
  toolSelectedCorrectly: boolean;
  argumentsAccurate: boolean;
  executionLatencyMs: number;
  failureExplanation?: string;
  coderGraderPassed: boolean;
}

export interface LatencyStats {
  sampleSize: number;
  p50Ms: number;
  p90Ms: number;
  minMs: number;
  maxMs: number;
  meanMs: number;
}

export interface EvaluationSummary {
  executionMode: 'LOCAL_SIMULATION';
  timestamp: string;
  totalScenarios: number;
  passedScenarios: number;
  taskCompletionRatePercent: number;
  toolSelectionAccuracyPercent: number;
  toolArgumentAccuracyPercent: number;
  coderGraderPassRatePercent: number;
  latencyStats: LatencyStats;
  scenarios: ScenarioEvaluationResult[];
  llmJudgeRubric: {
    evaluated: boolean;
    notice: string;
    criteria: Array<{
      criterion: string;
      score: number;
      maxScore: number;
      notes: string;
    }>;
  };
}
