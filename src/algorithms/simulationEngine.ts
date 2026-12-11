import { runBankerSafetyAlgorithm } from './bankerSafety';
import { calculateTotalAllocated, validateSystemConfig } from './matrixValidation';
import { SafetySimulationResult, SystemConfig } from './simulationTypes';

export function createDefaultConfig(processCount = 3, resourceCount = 3): SystemConfig {
  const processNames = Array.from({ length: processCount }, (_, i) => `P${i}`);
  const resourceNames = Array.from({ length: resourceCount }, (_, j) =>
    j < 26 ? String.fromCharCode(65 + j) : `R${j + 1}`
  );
  const allocation = Array.from({ length: processCount }, () =>
    new Array<number>(resourceCount).fill(0)
  );
  const max = Array.from({ length: processCount }, () =>
    new Array<number>(resourceCount).fill(0)
  );
  const available = new Array<number>(resourceCount).fill(0);
  const totalResources = new Array<number>(resourceCount).fill(0);

  return {
    id: `custom-${Date.now()}`,
    name: 'Custom System Configuration',
    processNames,
    resourceNames,
    allocation,
    max,
    available,
    totalResources,
    resourceInputMode: 'available',
  };
}

export function resizeSystemConfig(
  config: SystemConfig,
  newProcessCount: number,
  newResourceCount: number
): SystemConfig {
  const oldP = config.processNames.length;
  const oldR = config.resourceNames.length;

  const processNames = Array.from({ length: newProcessCount }, (_, i) =>
    i < oldP ? config.processNames[i] : `P${i}`
  );
  const resourceNames = Array.from({ length: newResourceCount }, (_, j) =>
    j < oldR
      ? config.resourceNames[j]
      : j < 26
        ? String.fromCharCode(65 + j)
        : `R${j + 1}`
  );

  const allocation = Array.from({ length: newProcessCount }, (_, i) =>
    Array.from({ length: newResourceCount }, (_, j) =>
      i < oldP && j < oldR ? (config.allocation[i]?.[j] ?? 0) : 0
    )
  );

  const max = Array.from({ length: newProcessCount }, (_, i) =>
    Array.from({ length: newResourceCount }, (_, j) =>
      i < oldP && j < oldR ? (config.max[i]?.[j] ?? 0) : 0
    )
  );

  const available = Array.from({ length: newResourceCount }, (_, j) =>
    j < oldR ? (config.available[j] ?? 0) : 0
  );

  const totalResources = Array.from({ length: newResourceCount }, (_, j) =>
    j < oldR ? (config.totalResources?.[j] ?? available[j]) : 0
  );

  return {
    ...config,
    processNames,
    resourceNames,
    allocation,
    max,
    available,
    totalResources,
  };
}

export function switchResourceInputMode(
  config: SystemConfig,
  targetMode: 'available' | 'total'
): SystemConfig {
  if (config.resourceInputMode === targetMode) return config;

  const rCount = config.resourceNames.length;
  const totalAllocated = calculateTotalAllocated(config.allocation, rCount);

  if (targetMode === 'total') {
    const computedTotal = config.available.map((avail, j) =>
      Number.isFinite(avail) ? avail + totalAllocated[j] : totalAllocated[j]
    );
    return {
      ...config,
      resourceInputMode: 'total',
      totalResources: computedTotal,
    };
  } else {
    const computedAvail = (config.totalResources ?? []).map((tot, j) =>
      Number.isFinite(tot) ? tot - totalAllocated[j] : 0
    );
    return {
      ...config,
      resourceInputMode: 'available',
      available: computedAvail.length === rCount ? computedAvail : config.available,
    };
  }
}

export function hasNonZeroDataInRemovedProcess(config: SystemConfig, processIndex: number): boolean {
  const allocRow = config.allocation[processIndex] ?? [];
  const maxRow = config.max[processIndex] ?? [];
  return allocRow.some((v) => Number.isFinite(v) && v > 0) || maxRow.some((v) => Number.isFinite(v) && v > 0);
}

export function hasNonZeroDataInRemovedResource(config: SystemConfig, resourceIndex: number): boolean {
  const allocNonZero = config.allocation.some((row) => (row[resourceIndex] ?? 0) > 0);
  const maxNonZero = config.max.some((row) => (row[resourceIndex] ?? 0) > 0);
  const availNonZero = (config.available[resourceIndex] ?? 0) > 0;
  const totalNonZero = (config.totalResources?.[resourceIndex] ?? 0) > 0;
  return allocNonZero || maxNonZero || availNonZero || totalNonZero;
}

export function generateSimulationReportMarkdown(
  config: SystemConfig,
  result: SafetySimulationResult
): string {
  const validation = validateSystemConfig(config);
  const lines: string[] = [
    `# BankerX Simulation Report`,
    ``,
    `- **Scenario**: ${config.name}`,
    `- **Generated**: ${new Date().toLocaleString()}`,
    `- **Processes (${config.processNames.length})**: ${config.processNames.join(', ')}`,
    `- **Resources (${config.resourceNames.length})**: ${config.resourceNames.join(', ')}`,
    `- **Initial Available**: [${validation.computedAvailable.join(', ')}]`,
    `- **Total Resources**: [${validation.computedTotal.join(', ')}]`,
    `- **Final Result**: ${result.isSafe ? 'SAFE STATE' : 'UNSAFE STATE'}`,
    result.isSafe
      ? `- **Safe Sequence**: ${result.safeSequenceNames.join(' -> ')}`
      : `- **Unfinished Processes**: ${result.unfinishedProcessNames.join(', ')}`,
    ``,
    `## System Matrices`,
    ``,
    `| Process | Allocation | Maximum | Need |`,
    `| --- | --- | --- | --- |`,
    ...config.processNames.map((pName, i) => {
      const alloc = `[${config.allocation[i].join(', ')}]`;
      const max = `[${config.max[i].join(', ')}]`;
      const need = `[${result.needMatrix[i].join(', ')}]`;
      return `| ${pName} | ${alloc} | ${max} | ${need} |`;
    }),
    ``,
    `## Step-by-Step Execution Trace`,
    ``,
    ...result.steps.map(
      (s) =>
        `### Step ${s.stepIndex}: ${s.explanation.title}\n- ${s.explanation.summary}\n${s.explanation.detailLines.map((l) => `  - ${l}`).join('\n')}`
    ),
  ];
  return lines.join('\n');
}

export function buildResourceAnalyticsData(
  config: SystemConfig,
  result: SafetySimulationResult | null,
  currentWork?: number[]
) {
  const validation = validateSystemConfig(config);
  const workVec = currentWork ?? validation.computedAvailable;

  return config.resourceNames.map((name, j) => {
    const total = Number.isFinite(validation.computedTotal[j]) ? validation.computedTotal[j] : 0;
    const initialAvail = Number.isFinite(validation.computedAvailable[j])
      ? validation.computedAvailable[j]
      : 0;
    const allocated = Number.isFinite(validation.totalAllocated[j])
      ? validation.totalAllocated[j]
      : 0;
    const currentWorkVal = Number.isFinite(workVec[j]) ? workVec[j] : initialAvail;
    const finalWorkVal = result?.finalWork[j] ?? initialAvail;

    return {
      resource: name,
      total,
      allocated,
      initialAvailable: initialAvail,
      currentWork: currentWorkVal,
      finalWork: finalWorkVal,
    };
  });
}

export { runBankerSafetyAlgorithm };
