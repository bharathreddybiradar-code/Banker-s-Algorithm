import { describe, expect, it } from 'vitest';
import { calculateNeedMatrix, validateSystemConfig } from '../matrixValidation';
import { resizeSystemConfig, switchResourceInputMode } from '../simulationEngine';
import { SystemConfig } from '../simulationTypes';
import { PRESET_EXAMPLES } from '../../data/presets';

describe('matrixValidation', () => {
  it('calculates Need = Max - Allocation accurately', () => {
    const alloc = [
      [0, 1, 0],
      [2, 0, 0],
    ];
    const max = [
      [7, 5, 3],
      [3, 2, 2],
    ];
    expect(calculateNeedMatrix(alloc, max)).toEqual([
      [7, 4, 3],
      [1, 2, 2],
    ]);
  });

  it('validates the classic safe configuration', () => {
    const classic = PRESET_EXAMPLES[0].config;
    const res = validateSystemConfig(classic);
    expect(res.valid).toBe(true);
    expect(res.errors).toHaveLength(0);
    expect(res.totalAllocated).toEqual([7, 2, 5]);
    expect(res.computedTotal).toEqual([10, 5, 7]);
  });

  it('rejects negative values in Allocation, Max, and Available', () => {
    const cfg: SystemConfig = {
      id: 'neg-test',
      name: 'Negative Test',
      processNames: ['P0'],
      resourceNames: ['A', 'B'],
      allocation: [[-1, 0]],
      max: [[2, -2]],
      available: [-1, 1],
      resourceInputMode: 'available',
    };
    const res = validateSystemConfig(cfg);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.message.includes('cannot be negative'))).toBe(true);
  });

  it('rejects Allocation exceeding Maximum', () => {
    const cfg: SystemConfig = {
      id: 'alloc-gt-max',
      name: 'Alloc > Max',
      processNames: ['P0', 'P1'],
      resourceNames: ['A', 'B'],
      allocation: [
        [1, 0],
        [0, 3],
      ],
      max: [
        [2, 1],
        [1, 2],
      ],
      available: [1, 1],
      resourceInputMode: 'available',
    };
    const res = validateSystemConfig(cfg);
    expect(res.valid).toBe(false);
    expect(
      res.errors.some((e) =>
        e.message.includes('Allocation for P1, Resource B (3) cannot exceed its maximum demand (2)')
      )
    ).toBe(true);
  });

  it('rejects empty cells (NaN) and non-integer values', () => {
    const cfg: SystemConfig = {
      id: 'nan-test',
      name: 'NaN Test',
      processNames: ['P0'],
      resourceNames: ['A'],
      allocation: [[NaN]],
      max: [[1.5]],
      available: [0],
      resourceInputMode: 'available',
    };
    const res = validateSystemConfig(cfg);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.message.includes('cannot be empty'))).toBe(true);
    expect(res.errors.some((e) => e.message.includes('must be an integer'))).toBe(true);
  });

  it('detects invalid matrix dimensions', () => {
    const cfg: SystemConfig = {
      id: 'dim-test',
      name: 'Dim Test',
      processNames: ['P0', 'P1'],
      resourceNames: ['A', 'B'],
      allocation: [[1, 0]], // Only 1 row instead of 2
      max: [
        [2, 1],
        [1, 1],
      ],
      available: [1], // Length 1 instead of 2
      resourceInputMode: 'available',
    };
    const res = validateSystemConfig(cfg);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.scope === 'dimension')).toBe(true);
  });

  it('computes Available = Total - Allocated in total mode and rejects over-allocation', () => {
    const base = PRESET_EXAMPLES[0].config;
    const totalMode = switchResourceInputMode(base, 'total');
    expect(totalMode.resourceInputMode).toBe('total');
    expect(totalMode.totalResources).toEqual([10, 5, 7]);

    const resValid = validateSystemConfig(totalMode);
    expect(resValid.valid).toBe(true);
    expect(resValid.computedAvailable).toEqual([3, 3, 2]);

    const overAllocated: SystemConfig = {
      ...totalMode,
      totalResources: [5, 5, 7], // Sum allocated for A is 7 > 5
    };
    const resInvalid = validateSystemConfig(overAllocated);
    expect(resInvalid.valid).toBe(false);
    expect(
      resInvalid.errors.some((e) => e.message.includes('Total allocated resources (7) exceed'))
    ).toBe(true);
  });

  it('preserves existing entered values when resizing dimensions', () => {
    const base = PRESET_EXAMPLES[1].config; // 2x2
    const expanded = resizeSystemConfig(base, 4, 3);
    expect(expanded.processNames).toEqual(['P0', 'P1', 'P2', 'P3']);
    expect(expanded.resourceNames).toEqual(['A', 'B', 'C']);
    expect(expanded.allocation[0]).toEqual([1, 0, 0]);
    expect(expanded.max[1]).toEqual([0, 2, 0]);
  });
});
