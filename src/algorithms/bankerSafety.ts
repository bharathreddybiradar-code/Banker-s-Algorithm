import {
  ProcessStatus,
  ResourceComparisonItem,
  SafetySimulationResult,
  SimulationStepSnapshot,
  StepExplanation,
  SystemConfig,
} from './simulationTypes';
import { calculateNeedMatrix, validateSystemConfig } from './matrixValidation';

export function formatVector(vec: number[]): string {
  return `[${vec.join(', ')}]`;
}

export function compareNeedWithWork(
  needRow: number[],
  work: number[],
  resourceNames: string[]
): { allSatisfied: boolean; comparisons: ResourceComparisonItem[] } {
  const comparisons: ResourceComparisonItem[] = needRow.map((needVal, j) => ({
    resourceIndex: j,
    resourceName: resourceNames[j] ?? `R${j}`,
    need: needVal,
    work: work[j],
    satisfied: needVal <= work[j],
  }));
  return {
    allSatisfied: comparisons.every((c) => c.satisfied),
    comparisons,
  };
}

export function getEligibleProcessIndices(
  needMatrix: number[][],
  work: number[],
  finish: boolean[]
): number[] {
  const eligible: number[] = [];
  for (let i = 0; i < needMatrix.length; i++) {
    if (finish[i]) continue;
    const canRun = needMatrix[i].every((n, j) => n <= work[j]);
    if (canRun) {
      eligible.push(i);
    }
  }
  return eligible;
}

function buildStatusesFromFinish(
  finish: boolean[],
  overrides?: Record<number, ProcessStatus>
): ProcessStatus[] {
  return finish.map((done, idx) => {
    if (overrides && overrides[idx] !== undefined) {
      return overrides[idx];
    }
    return done ? 'completed' : 'waiting';
  });
}

function buildInitSnapshot(
  work: number[],
  finish: boolean[],
  needMatrix: number[][],
  processNames: string[]
): SimulationStepSnapshot {
  const eligibleProcesses = getEligibleProcessIndices(needMatrix, work, finish);
  const explanation: StepExplanation = {
    title: 'Initialize Safety Check',
    summary: `Initialized Work vector to Available = ${formatVector(work)} and Finish[i] = false for all ${processNames.length} process${processNames.length === 1 ? '' : 'es'}.`,
    comparisons: [],
    detailLines: [
      `Work = Available = ${formatVector(work)}`,
      `Finish = [${finish.map(() => 'false').join(', ')}]`,
      eligibleProcesses.length > 0
        ? `Initially eligible process${eligibleProcesses.length > 1 ? 'es' : ''}: ${eligibleProcesses.map((i) => processNames[i]).join(', ')}.`
        : 'No process is immediately obvious without checking Need <= Work sequentially.',
    ],
    note: 'Safety check simulates completion without modifying the real Allocation matrix.',
  };

  return {
    stepIndex: 0,
    phase: 'init',
    currentProcessIndex: null,
    work: [...work],
    previousWork: [...work],
    finish: [...finish],
    processStatuses: buildStatusesFromFinish(finish),
    safeSequence: [],
    eligibleProcesses,
    explanation,
  };
}

function checkMultipleSafeSequencesExist(
  needMatrix: number[][],
  allocation: number[][],
  initialWork: number[],
  n: number
): boolean {
  let count = 0;
  const finish = new Array<boolean>(n).fill(false);

  function backtrack(work: number[], completedCount: number): void {
    if (count >= 2) return;
    if (completedCount === n) {
      count += 1;
      return;
    }
    const eligible = getEligibleProcessIndices(needMatrix, work, finish);
    for (const idx of eligible) {
      finish[idx] = true;
      const nextWork = work.map((w, j) => w + allocation[idx][j]);
      backtrack(nextWork, completedCount + 1);
      finish[idx] = false;
      if (count >= 2) return;
    }
  }

  backtrack([...initialWork], 0);
  return count >= 2;
}

export interface SafetyRunOptions {
  /**
   * Optional explicit choice queue for interactive manual execution:
   * when specified, at the k-th execution decision, if chosenProcessIndex is eligible,
   * it will be evaluated & executed directly.
   */
  chosenOrder?: number[];
}

export function runBankerSafetyAlgorithm(
  config: SystemConfig,
  options?: SafetyRunOptions
): SafetySimulationResult {
  const validation = validateSystemConfig(config);
  if (!validation.valid) {
    throw new Error(validation.errors[0]?.message ?? 'Invalid system configuration.');
  }

  const n = config.processNames.length;
  const processNames = [...config.processNames];
  const resourceNames = [...config.resourceNames];
  const allocation = config.allocation.map((row) => [...row]);
  const max = config.max.map((row) => [...row]);
  const needMatrix = calculateNeedMatrix(allocation, max);
  const initialAvailable = [...validation.computedAvailable];
  const totalResources = [...validation.computedTotal];

  const work = [...initialAvailable];
  const finish = new Array<boolean>(n).fill(false);
  const safeSequence: number[] = [];
  const steps: SimulationStepSnapshot[] = [];

  steps.push(buildInitSnapshot(work, finish, needMatrix, processNames));

  let cursor = 0;
  let choicePointer = 0;

  while (safeSequence.length < n) {
    const eligibleAtStart = getEligibleProcessIndices(needMatrix, work, finish);

    // Check if an interactive override process was chosen for this execution slot
    const preferredIdx = options?.chosenOrder?.[choicePointer];
    if (
      preferredIdx !== undefined &&
      !finish[preferredIdx] &&
      eligibleAtStart.includes(preferredIdx)
    ) {
      choicePointer += 1;
      const pName = processNames[preferredIdx];
      const { comparisons } = compareNeedWithWork(needMatrix[preferredIdx], work, resourceNames);

      // Evaluation snapshot
      steps.push({
        stepIndex: steps.length,
        phase: 'evaluate_process',
        currentProcessIndex: preferredIdx,
        work: [...work],
        previousWork: [...work],
        finish: [...finish],
        processStatuses: buildStatusesFromFinish(finish, { [preferredIdx]: 'eligible' }),
        safeSequence: [...safeSequence],
        eligibleProcesses: eligibleAtStart,
        explanation: {
          title: `Evaluate ${pName} (Selected)`,
          summary: `${pName} was selected from eligible processes. Checking Need <= Work: all requirements satisfied.`,
          comparisons,
          allSatisfied: true,
          detailLines: [
            `Current Work = ${formatVector(work)}`,
            `${pName} Need = ${formatVector(needMatrix[preferredIdx])}`,
            ...comparisons.map((c) => `${c.resourceName}: ${c.need} <= ${c.work}? Yes`),
            `${pName} can execute because all its resource requirements can be satisfied.`,
          ],
        },
      });

      const oldWork = [...work];
      const released = [...allocation[preferredIdx]];
      for (let j = 0; j < work.length; j++) {
        work[j] += released[j];
      }
      finish[preferredIdx] = true;
      safeSequence.push(preferredIdx);
      cursor = (preferredIdx + 1) % n;

      steps.push({
        stepIndex: steps.length,
        phase: 'execute_process',
        currentProcessIndex: preferredIdx,
        work: [...work],
        previousWork: oldWork,
        finish: [...finish],
        processStatuses: buildStatusesFromFinish(finish, { [preferredIdx]: 'completed' }),
        safeSequence: [...safeSequence],
        eligibleProcesses: getEligibleProcessIndices(needMatrix, work, finish),
        explanation: {
          title: `Execute ${pName} & Release Resources`,
          summary: `${pName} completes execution and releases its allocated resources ${formatVector(released)}. Work increases from ${formatVector(oldWork)} to ${formatVector(work)}.`,
          comparisons: [],
          oldWork,
          releasedAllocation: released,
          newWork: [...work],
          detailLines: [
            `${pName} Allocation = ${formatVector(released)}`,
            `Old Work = ${formatVector(oldWork)}`,
            `Released Allocation = ${formatVector(released)}`,
            `New Work = Old Work + ${pName} Allocation = ${formatVector(work)}`,
            `Therefore, ${pName} is added to the safe sequence.`,
          ],
        },
      });

      continue;
    }

    // Standard circular deterministic search from cursor
    let foundEligibleInPass = false;
    for (let offset = 0; offset < n; offset++) {
      const idx = (cursor + offset) % n;
      if (finish[idx]) continue;

      const pName = processNames[idx];
      const { allSatisfied, comparisons } = compareNeedWithWork(
        needMatrix[idx],
        work,
        resourceNames
      );
      const currentlyEligible = getEligibleProcessIndices(needMatrix, work, finish);

      if (allSatisfied) {
        // 1. Evaluation snapshot (Eligible)
        steps.push({
          stepIndex: steps.length,
          phase: 'evaluate_process',
          currentProcessIndex: idx,
          work: [...work],
          previousWork: [...work],
          finish: [...finish],
          processStatuses: buildStatusesFromFinish(finish, { [idx]: 'eligible' }),
          safeSequence: [...safeSequence],
          eligibleProcesses: currentlyEligible,
          explanation: {
            title: `Evaluate ${pName} — Eligible`,
            summary: `${pName} Need ${formatVector(needMatrix[idx])} <= Work ${formatVector(work)}. ${pName} can execute safely.`,
            comparisons,
            allSatisfied: true,
            detailLines: [
              `Current Work = ${formatVector(work)}`,
              `${pName} Need = ${formatVector(needMatrix[idx])}`,
              ...comparisons.map((c) => `${c.resourceName}: ${c.need} <= ${c.work}? Yes`),
              `${pName} can execute because all its resource requirements can be satisfied.`,
            ],
            note:
              currentlyEligible.length > 1
                ? `Multiple processes are eligible (${currentlyEligible.map((i) => processNames[i]).join(', ')}); selecting ${pName} next in deterministic order.`
                : undefined,
          },
        });

        // 2. Execute & release snapshot
        const oldWork = [...work];
        const released = [...allocation[idx]];
        for (let j = 0; j < work.length; j++) {
          work[j] += released[j];
        }
        finish[idx] = true;
        safeSequence.push(idx);
        cursor = (idx + 1) % n;
        foundEligibleInPass = true;

        steps.push({
          stepIndex: steps.length,
          phase: 'execute_process',
          currentProcessIndex: idx,
          work: [...work],
          previousWork: oldWork,
          finish: [...finish],
          processStatuses: buildStatusesFromFinish(finish, { [idx]: 'completed' }),
          safeSequence: [...safeSequence],
          eligibleProcesses: getEligibleProcessIndices(needMatrix, work, finish),
          explanation: {
            title: `Execute ${pName} & Release Resources`,
            summary: `After ${pName} completes, it releases Allocation ${formatVector(released)}. New Work = ${formatVector(work)}.`,
            comparisons: [],
            oldWork,
            releasedAllocation: released,
            newWork: [...work],
            detailLines: [
              `${pName} Allocation = ${formatVector(released)}`,
              `After ${pName} completes, it releases its allocated resources.`,
              `Old Work = ${formatVector(oldWork)}`,
              `Released Allocation = ${formatVector(released)}`,
              `New Work = Old Work + ${pName} Allocation = ${formatVector(work)}`,
              `Therefore, ${pName} is added to the safe sequence.`,
            ],
          },
        });

        break;
      } else {
        // Cannot execute snapshot
        const failingResources = comparisons
          .filter((c) => !c.satisfied)
          .map((c) => `${c.resourceName} (Need ${c.need} > Work ${c.work})`);

        steps.push({
          stepIndex: steps.length,
          phase: 'cannot_execute',
          currentProcessIndex: idx,
          work: [...work],
          previousWork: [...work],
          finish: [...finish],
          processStatuses: buildStatusesFromFinish(finish, { [idx]: 'unable' }),
          safeSequence: [...safeSequence],
          eligibleProcesses: currentlyEligible,
          explanation: {
            title: `Evaluate ${pName} — Cannot Execute`,
            summary: `${pName} cannot execute yet because ${failingResources.join(', ')} exceed${failingResources.length === 1 ? 's' : ''} currently available Work ${formatVector(work)}.`,
            comparisons,
            allSatisfied: false,
            detailLines: [
              `Current Work = ${formatVector(work)}`,
              `${pName} Need = ${formatVector(needMatrix[idx])}`,
              ...comparisons.map(
                (c) => `${c.resourceName}: ${c.need} <= ${c.work}? ${c.satisfied ? 'Yes' : 'No'}`
              ),
              `${pName} must wait because its resource requirements exceed the currently available Work vector (${failingResources.join('; ')}).`,
            ],
          },
        });
      }
    }

    if (!foundEligibleInPass) {
      break;
    }
  }

  const isSafe = finish.every(Boolean);
  const unfinishedProcesses = finish
    .map((done, i) => (done ? -1 : i))
    .filter((i) => i !== -1);
  const safeSequenceNames = safeSequence.map((i) => processNames[i]);
  const unfinishedProcessNames = unfinishedProcesses.map((i) => processNames[i]);
  const hasMultipleSequencesNote = isSafe
    ? checkMultipleSafeSequencesExist(needMatrix, allocation, initialAvailable, n)
    : false;

  if (isSafe) {
    steps.push({
      stepIndex: steps.length,
      phase: 'final_safe',
      currentProcessIndex: null,
      work: [...work],
      previousWork: [...work],
      finish: [...finish],
      processStatuses: buildStatusesFromFinish(finish),
      safeSequence: [...safeSequence],
      eligibleProcesses: [],
      explanation: {
        title: 'System is in a SAFE State',
        summary: `All ${n} processes completed successfully in the sequence: ${safeSequenceNames.join(' -> ')}.`,
        comparisons: [],
        detailLines: [
          `Every Finish[i] is true.`,
          `Safe Sequence: ${safeSequenceNames.join(' -> ')}`,
          `Final Work vector: ${formatVector(work)} (equals Total System Resources ${formatVector(totalResources)}).`,
          hasMultipleSequencesNote
            ? 'Note: Multiple valid safe sequences exist for this configuration; the sequence above is one valid completion order.'
            : 'This is a valid safe completion order.',
        ],
      },
    });
  } else {
    const unfinishedReasons = unfinishedProcesses.map((idx) => {
      const { comparisons } = compareNeedWithWork(needMatrix[idx], work, resourceNames);
      const gaps = comparisons
        .filter((c) => !c.satisfied)
        .map((c) => `${c.resourceName}: needs ${c.need}, Work has ${c.work}`);
      return `${processNames[idx]} (${gaps.join(', ')})`;
    });

    steps.push({
      stepIndex: steps.length,
      phase: 'final_unsafe',
      currentProcessIndex: null,
      work: [...work],
      previousWork: [...work],
      finish: [...finish],
      processStatuses: buildStatusesFromFinish(
        finish,
        Object.fromEntries(unfinishedProcesses.map((idx) => [idx, 'unable' as ProcessStatus]))
      ),
      safeSequence: [...safeSequence],
      eligibleProcesses: [],
      explanation: {
        title: 'System is in an UNSAFE State',
        summary: `No eligible process remains with Work = ${formatVector(work)}. Unfinished process${unfinishedProcesses.length > 1 ? 'es' : ''}: ${unfinishedProcessNames.join(', ')}.`,
        comparisons: [],
        detailLines: [
          `Unfinished processes: ${unfinishedReasons.join('; ')}`,
          `Completed before stall: ${safeSequenceNames.length > 0 ? safeSequenceNames.join(' -> ') : 'None'}`,
          'Important: An unsafe state does not necessarily mean a deadlock has already occurred—it means the OS cannot guarantee all processes will finish if they request their maximum remaining need.',
        ],
      },
    });
  }

  return {
    isSafe,
    safeSequence,
    safeSequenceNames,
    unfinishedProcesses,
    unfinishedProcessNames,
    hasMultipleSequencesNote,
    needMatrix,
    initialAvailable,
    totalResources,
    steps,
    finalWork: [...work],
  };
}
