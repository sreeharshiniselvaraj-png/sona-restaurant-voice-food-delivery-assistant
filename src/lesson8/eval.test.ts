import assert from 'node:assert/strict';
import { Lesson8Evaluator } from './evaluator';

console.log('Running Lesson 8 Local Simulation Evaluation Suite...');
const evaluator = new Lesson8Evaluator();
const summary = evaluator.runEvaluation();

for (const sc of summary.scenarios) {
  console.log(`Scenario: ${sc.scenarioName} -> Passed: ${sc.passed}, Grader: ${sc.coderGraderPassed}, Expl: ${sc.failureExplanation ?? 'None'}`);
}

assert.equal(summary.executionMode, 'LOCAL_SIMULATION');
assert.equal(summary.totalScenarios, 6);
assert.equal(summary.passedScenarios, 6);
assert.equal(summary.taskCompletionRatePercent, 100);
assert.equal(summary.toolSelectionAccuracyPercent, 100);
assert.equal(summary.toolArgumentAccuracyPercent, 100);
assert.equal(summary.coderGraderPassRatePercent, 100);

assert.ok(summary.latencyStats.sampleSize >= 15);
assert.ok(summary.latencyStats.p50Ms > 0);
assert.ok(summary.latencyStats.p90Ms >= summary.latencyStats.p50Ms);

for (const sc of summary.scenarios) {
  assert.equal(sc.passed, true, `Scenario ${sc.scenarioName} should pass`);
  assert.equal(sc.coderGraderPassed, true, `Grader for ${sc.scenarioName} should pass`);
}

console.log(`PASS: All ${summary.totalScenarios} evaluation scenarios passed successfully.`);
