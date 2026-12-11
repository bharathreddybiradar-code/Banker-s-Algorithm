import { SystemConfig, ValidationError, ValidationResult } from './simulationTypes';

export const MIN_PROCESSES = 1;
export const MAX_PROCESSES = 20;
export const MIN_RESOURCES = 1;
export const MAX_RESOURCES = 10;
export const MAX_RESOURCE_VALUE = 100000;

export function calculateNeedMatrix(allocation: number[][], max: number[][]): number[][] {
  return max.map((maxRow, i) =>
    maxRow.map((maxVal, j) => {
      const allocVal = allocation[i]?.[j] ?? 0;
      if (!Number.isFinite(maxVal) || !Number.isFinite(allocVal)) {
        return NaN;
      }
      return maxVal - allocVal;
    })
  );
}

export function calculateTotalAllocated(allocation: number[][], resourceCount: number): number[] {
  const totals = new Array<number>(resourceCount).fill(0);
  for (let i = 0; i < allocation.length; i++) {
    for (let j = 0; j < resourceCount; j++) {
      const val = allocation[i]?.[j];
      if (Number.isFinite(val)) {
        totals[j] += val;
      }
    }
  }
  return totals;
}

export function isValidNonNegativeInteger(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= MAX_RESOURCE_VALUE
  );
}

export function validateSystemConfig(config: SystemConfig): ValidationResult {
  const errors: ValidationError[] = [];
  const pCount = config.processNames.length;
  const rCount = config.resourceNames.length;

  if (pCount < MIN_PROCESSES || pCount > MAX_PROCESSES) {
    errors.push({
      id: 'dim-processes',
      scope: 'dimension',
      message: `Number of processes must be between ${MIN_PROCESSES} and ${MAX_PROCESSES}.`,
    });
  }

  if (rCount < MIN_RESOURCES || rCount > MAX_RESOURCES) {
    errors.push({
      id: 'dim-resources',
      scope: 'dimension',
      message: `Number of resource types must be between ${MIN_RESOURCES} and ${MAX_RESOURCES}.`,
    });
  }

  // Validate process and resource names are non-empty
  config.processNames.forEach((name, i) => {
    if (!name.trim()) {
      errors.push({
        id: `pname-${i}`,
        scope: 'system',
        processIndex: i,
        message: `Process at row ${i + 1} must have a non-empty name.`,
      });
    }
  });

  config.resourceNames.forEach((name, j) => {
    if (!name.trim()) {
      errors.push({
        id: `rname-${j}`,
        scope: 'system',
        resourceIndex: j,
        message: `Resource at column ${j + 1} must have a non-empty name.`,
      });
    }
  });

  // Matrix dimensions check
  if (config.allocation.length !== pCount) {
    errors.push({
      id: 'dim-alloc-rows',
      scope: 'dimension',
      message: `Allocation matrix row count (${config.allocation.length}) does not match number of processes (${pCount}).`,
    });
  }
  if (config.max.length !== pCount) {
    errors.push({
      id: 'dim-max-rows',
      scope: 'dimension',
      message: `Maximum Demand matrix row count (${config.max.length}) does not match number of processes (${pCount}).`,
    });
  }

  for (let i = 0; i < pCount; i++) {
    const pName = config.processNames[i] || `P${i}`;
    const allocRow = config.allocation[i];
    const maxRow = config.max[i];

    if (!allocRow || allocRow.length !== rCount) {
      errors.push({
        id: `dim-alloc-cols-${i}`,
        scope: 'dimension',
        processIndex: i,
        message: `Allocation row for ${pName} must have ${rCount} resource columns.`,
      });
    }
    if (!maxRow || maxRow.length !== rCount) {
      errors.push({
        id: `dim-max-cols-${i}`,
        scope: 'dimension',
        processIndex: i,
        message: `Maximum Demand row for ${pName} must have ${rCount} resource columns.`,
      });
    }

    for (let j = 0; j < rCount; j++) {
      const rName = config.resourceNames[j] || `R${j}`;
      const allocVal = allocRow?.[j];
      const maxVal = maxRow?.[j];

      if (allocVal === undefined || Number.isNaN(allocVal)) {
        errors.push({
          id: `alloc-empty-${i}-${j}`,
          scope: 'allocation',
          processIndex: i,
          resourceIndex: j,
          message: `Allocation for ${pName}, Resource ${rName} cannot be empty.`,
        });
      } else if (!Number.isInteger(allocVal) || allocVal < 0 || allocVal > MAX_RESOURCE_VALUE) {
        errors.push({
          id: `alloc-invalid-${i}-${j}`,
          scope: 'allocation',
          processIndex: i,
          resourceIndex: j,
          message:
            allocVal < 0
              ? `Allocation for ${pName}, Resource ${rName} cannot be negative.`
              : `Allocation for ${pName}, Resource ${rName} must be an integer between 0 and ${MAX_RESOURCE_VALUE}.`,
        });
      }

      if (maxVal === undefined || Number.isNaN(maxVal)) {
        errors.push({
          id: `max-empty-${i}-${j}`,
          scope: 'max',
          processIndex: i,
          resourceIndex: j,
          message: `Maximum demand for ${pName}, Resource ${rName} cannot be empty.`,
        });
      } else if (!Number.isInteger(maxVal) || maxVal < 0 || maxVal > MAX_RESOURCE_VALUE) {
        errors.push({
          id: `max-invalid-${i}-${j}`,
          scope: 'max',
          processIndex: i,
          resourceIndex: j,
          message:
            maxVal < 0
              ? `Maximum demand for ${pName}, Resource ${rName} cannot be negative.`
              : `Maximum demand for ${pName}, Resource ${rName} must be an integer between 0 and ${MAX_RESOURCE_VALUE}.`,
        });
      }

      if (
        isValidNonNegativeInteger(allocVal) &&
        isValidNonNegativeInteger(maxVal) &&
        allocVal > maxVal
      ) {
        errors.push({
          id: `alloc-exceeds-max-${i}-${j}`,
          scope: 'allocation',
          processIndex: i,
          resourceIndex: j,
          message: `Allocation for ${pName}, Resource ${rName} (${allocVal}) cannot exceed its maximum demand (${maxVal}).`,
        });
      }
    }
  }

  const totalAllocated = calculateTotalAllocated(config.allocation, rCount);
  const computedAvailable = new Array<number>(rCount).fill(0);
  const computedTotal = new Array<number>(rCount).fill(0);

  if (config.resourceInputMode === 'available') {
    if (config.available.length !== rCount) {
      errors.push({
        id: 'dim-available',
        scope: 'dimension',
        message: `Available vector length (${config.available.length}) does not match number of resource types (${rCount}).`,
      });
    }

    for (let j = 0; j < rCount; j++) {
      const rName = config.resourceNames[j] || `R${j}`;
      const availVal = config.available[j];
      if (availVal === undefined || Number.isNaN(availVal)) {
        errors.push({
          id: `avail-empty-${j}`,
          scope: 'available',
          resourceIndex: j,
          message: `Available instances for Resource ${rName} cannot be empty.`,
        });
        computedAvailable[j] = NaN;
        computedTotal[j] = NaN;
      } else if (availVal < 0) {
        errors.push({
          id: `avail-negative-${j}`,
          scope: 'available',
          resourceIndex: j,
          message: `Available resources for ${rName} cannot be negative.`,
        });
        computedAvailable[j] = availVal;
        computedTotal[j] = totalAllocated[j] + availVal;
      } else if (!Number.isInteger(availVal) || availVal > MAX_RESOURCE_VALUE) {
        errors.push({
          id: `avail-invalid-${j}`,
          scope: 'available',
          resourceIndex: j,
          message: `Available instances for Resource ${rName} must be an integer between 0 and ${MAX_RESOURCE_VALUE}.`,
        });
        computedAvailable[j] = availVal;
        computedTotal[j] = totalAllocated[j] + availVal;
      } else {
        computedAvailable[j] = availVal;
        computedTotal[j] = totalAllocated[j] + availVal;
      }
    }
  } else {
    const totalsInput = config.totalResources ?? [];
    if (totalsInput.length !== rCount) {
      errors.push({
        id: 'dim-total',
        scope: 'dimension',
        message: `Total resources vector length (${totalsInput.length}) does not match number of resource types (${rCount}).`,
      });
    }

    for (let j = 0; j < rCount; j++) {
      const rName = config.resourceNames[j] || `R${j}`;
      const totalVal = totalsInput[j];
      if (totalVal === undefined || Number.isNaN(totalVal)) {
        errors.push({
          id: `total-empty-${j}`,
          scope: 'total',
          resourceIndex: j,
          message: `Total instances for Resource ${rName} cannot be empty.`,
        });
        computedTotal[j] = NaN;
        computedAvailable[j] = NaN;
      } else if (!Number.isInteger(totalVal) || totalVal < 0 || totalVal > MAX_RESOURCE_VALUE) {
        errors.push({
          id: `total-invalid-${j}`,
          scope: 'total',
          resourceIndex: j,
          message:
            totalVal < 0
              ? `Total instances for Resource ${rName} cannot be negative.`
              : `Total instances for Resource ${rName} must be an integer between 0 and ${MAX_RESOURCE_VALUE}.`,
        });
        computedTotal[j] = totalVal;
        computedAvailable[j] = totalVal - totalAllocated[j];
      } else {
        computedTotal[j] = totalVal;
        const avail = totalVal - totalAllocated[j];
        computedAvailable[j] = avail;
        if (avail < 0) {
          errors.push({
            id: `total-exceeded-${j}`,
            scope: 'total',
            resourceIndex: j,
            message: `Total allocated resources (${totalAllocated[j]}) exceed configured instances (${totalVal}) for Resource ${rName}. Available resources cannot be negative.`,
          });
        }
      }
    }
  }

  const computedNeed = calculateNeedMatrix(config.allocation, config.max);

  return {
    valid: errors.length === 0,
    errors,
    computedNeed,
    computedAvailable,
    computedTotal,
    totalAllocated,
  };
}
