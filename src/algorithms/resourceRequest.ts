import { formatVector, runBankerSafetyAlgorithm } from './bankerSafety';
import { calculateNeedMatrix, isValidNonNegativeInteger, validateSystemConfig } from './matrixValidation';
import { ResourceRequestEvaluation, SystemConfig } from './simulationTypes';

export function evaluateResourceRequest(
  config: SystemConfig,
  processIndex: number,
  requestVector: number[]
): ResourceRequestEvaluation {
  const validation = validateSystemConfig(config);
  if (!validation.valid) {
    throw new Error(validation.errors[0]?.message ?? 'Invalid base system configuration.');
  }

  const pCount = config.processNames.length;
  const rCount = config.resourceNames.length;

  if (processIndex < 0 || processIndex >= pCount) {
    throw new Error(`Invalid process index ${processIndex}.`);
  }
  if (requestVector.length !== rCount) {
    throw new Error(
      `Request vector length (${requestVector.length}) must match number of resources (${rCount}).`
    );
  }
  for (let j = 0; j < rCount; j++) {
    if (!isValidNonNegativeInteger(requestVector[j])) {
      throw new Error(
        `Request value for resource ${config.resourceNames[j] ?? `R${j}`} must be a non-negative integer.`
      );
    }
  }

  const processName = config.processNames[processIndex];
  const resourceNames = [...config.resourceNames];
  const request = [...requestVector];

  const baseAvailable = [...validation.computedAvailable];
  const baseAllocation = config.allocation.map((row) => [...row]);
  const baseMax = config.max.map((row) => [...row]);
  const baseNeed = calculateNeedMatrix(baseAllocation, baseMax);

  const beforeMatrices = {
    available: [...baseAvailable],
    allocation: baseAllocation.map((r) => [...r]),
    need: baseNeed.map((r) => [...r]),
    processAllocation: [...baseAllocation[processIndex]],
    processNeed: [...baseNeed[processIndex]],
  };

  // Condition 1: Request <= Need[processIndex]
  const needComparisons = request.map((reqVal, j) => ({
    resourceName: resourceNames[j] ?? `R${j}`,
    requestVal: reqVal,
    needVal: baseNeed[processIndex][j],
    passed: reqVal <= baseNeed[processIndex][j],
  }));
  const condition1Passed = needComparisons.every((c) => c.passed);

  if (!condition1Passed) {
    const failing = needComparisons
      .filter((c) => !c.passed)
      .map((c) => `${c.resourceName} (Request ${c.requestVal} > Need ${c.needVal})`);

    return {
      status: 'INVALID_EXCEEDS_NEED',
      title: 'REQUEST INVALID – Exceeds Remaining Need',
      summary: `${processName} requested ${formatVector(request)}, which exceeds its declared remaining Need ${formatVector(baseNeed[processIndex])} (${failing.join(', ')}).`,
      processIndex,
      processName,
      request,
      condition1NeedCheck: {
        passed: false,
        comparisons: needComparisons,
        explanation: `The process has requested more resources than its declared maximum remaining need (${failing.join(', ')}). The request is invalid and rejected immediately.`,
      },
      beforeMatrices,
      committedMatrices: {
        available: [...baseAvailable],
        allocation: baseAllocation.map((r) => [...r]),
        need: baseNeed.map((r) => [...r]),
      },
      rolledBack: false,
    };
  }

  // Condition 2: Request <= Available
  const availComparisons = request.map((reqVal, j) => ({
    resourceName: resourceNames[j] ?? `R${j}`,
    requestVal: reqVal,
    availableVal: baseAvailable[j],
    passed: reqVal <= baseAvailable[j],
  }));
  const condition2Passed = availComparisons.every((c) => c.passed);

  if (!condition2Passed) {
    const failing = availComparisons
      .filter((c) => !c.passed)
      .map((c) => `${c.resourceName} (Request ${c.requestVal} > Available ${c.availableVal})`);

    return {
      status: 'WAITING_INSUFFICIENT_AVAILABLE',
      title: 'REQUEST WAITING – Insufficient Available Resources',
      summary: `${processName} requested ${formatVector(request)}, which is within Need ${formatVector(baseNeed[processIndex])}, but exceeds Available ${formatVector(baseAvailable)} (${failing.join(', ')}).`,
      processIndex,
      processName,
      request,
      condition1NeedCheck: {
        passed: true,
        comparisons: needComparisons,
        explanation: `Request ${formatVector(request)} <= ${processName} Need ${formatVector(baseNeed[processIndex])}. Condition 1 passed.`,
      },
      condition2AvailableCheck: {
        passed: false,
        comparisons: availComparisons,
        explanation: `Resources are currently insufficient (${failing.join(', ')}). ${processName} must wait until enough resources become available.`,
      },
      beforeMatrices,
      committedMatrices: {
        available: [...baseAvailable],
        allocation: baseAllocation.map((r) => [...r]),
        need: baseNeed.map((r) => [...r]),
      },
      rolledBack: false,
    };
  }

  // Condition 3: Pretend / Temporary Allocation
  const tempAvailable = baseAvailable.map((avail, j) => avail - request[j]);
  const tempAllocation = baseAllocation.map((row, i) =>
    i === processIndex ? row.map((val, j) => val + request[j]) : [...row]
  );
  const tempNeed = baseNeed.map((row, i) =>
    i === processIndex ? row.map((val, j) => val - request[j]) : [...row]
  );

  const temporaryMatrices = {
    available: tempAvailable,
    allocation: tempAllocation,
    need: tempNeed,
    processAllocation: [...tempAllocation[processIndex]],
    processNeed: [...tempNeed[processIndex]],
  };

  const tempConfig: SystemConfig = {
    ...config,
    resourceInputMode: 'available',
    available: tempAvailable,
    allocation: tempAllocation,
    max: baseMax,
  };

  // Condition 4: Run Safety Algorithm on Temporary Configuration
  const safetyCheck = runBankerSafetyAlgorithm(tempConfig);

  if (safetyCheck.isSafe) {
    return {
      status: 'GRANTED',
      title: 'REQUEST GRANTED – Safe State',
      summary: `Temporary allocation for ${processName} request ${formatVector(request)} leads to a SAFE state (${safetyCheck.safeSequenceNames.join(' -> ')}). Request is granted and committed.`,
      processIndex,
      processName,
      request,
      condition1NeedCheck: {
        passed: true,
        comparisons: needComparisons,
        explanation: `Request ${formatVector(request)} <= ${processName} Need ${formatVector(baseNeed[processIndex])}. Condition 1 passed.`,
      },
      condition2AvailableCheck: {
        passed: true,
        comparisons: availComparisons,
        explanation: `Request ${formatVector(request)} <= Available ${formatVector(baseAvailable)}. Condition 2 passed.`,
      },
      beforeMatrices,
      temporaryMatrices,
      committedMatrices: {
        available: tempAvailable.map((v) => v),
        allocation: tempAllocation.map((r) => [...r]),
        need: tempNeed.map((r) => [...r]),
      },
      safetyCheck,
      rolledBack: false,
    };
  }

  // Unsafe -> Roll back to original state
  return {
    status: 'NOT_GRANTED_UNSAFE',
    title: 'REQUEST NOT GRANTED – Temporary Allocation Produces Unsafe State',
    summary: `Granting ${processName} request ${formatVector(request)} would leave Available = ${formatVector(tempAvailable)}, which leads to an UNSAFE state. Temporary allocation rolled back.`,
    processIndex,
    processName,
    request,
    condition1NeedCheck: {
      passed: true,
      comparisons: needComparisons,
      explanation: `Request ${formatVector(request)} <= ${processName} Need ${formatVector(baseNeed[processIndex])}. Condition 1 passed.`,
    },
    condition2AvailableCheck: {
      passed: true,
      comparisons: availComparisons,
      explanation: `Request ${formatVector(request)} <= Available ${formatVector(baseAvailable)}. Condition 2 passed.`,
    },
    beforeMatrices,
    temporaryMatrices,
    committedMatrices: {
      available: [...baseAvailable],
      allocation: baseAllocation.map((r) => [...r]),
      need: baseNeed.map((r) => [...r]),
    },
    safetyCheck,
    rolledBack: true,
  };
}
