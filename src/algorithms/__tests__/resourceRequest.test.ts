import { describe, expect, it } from 'vitest';
import { evaluateResourceRequest } from '../resourceRequest';
import { PRESET_EXAMPLES } from '../../data/presets';

describe('resourceRequest', () => {
  it('1. grants valid and safe request (Classic P1 requests [1, 0, 2])', () => {
    const classic = PRESET_EXAMPLES[0].config;
    const res = evaluateResourceRequest(classic, 1, [1, 0, 2]);
    expect(res.status).toBe('GRANTED');
    expect(res.rolledBack).toBe(false);
    expect(res.committedMatrices.available).toEqual([2, 3, 0]);
    expect(res.committedMatrices.allocation[1]).toEqual([3, 0, 2]);
    expect(res.committedMatrices.need[1]).toEqual([0, 2, 0]);
    expect(res.safetyCheck?.isSafe).toBe(true);
  });

  it('2. rejects request exceeding Need', () => {
    const classic = PRESET_EXAMPLES[0].config;
    // P1 Need is [1, 2, 2]; request [2, 0, 0] exceeds A Need (1)
    const res = evaluateResourceRequest(classic, 1, [2, 0, 0]);
    expect(res.status).toBe('INVALID_EXCEEDS_NEED');
    expect(res.condition1NeedCheck.passed).toBe(false);
    expect(res.committedMatrices.available).toEqual([3, 3, 2]);
  });

  it('3. marks request as waiting when it exceeds Available resources', () => {
    const classic = PRESET_EXAMPLES[0].config;
    // P0 Need is [7, 4, 3], Available is [3, 3, 2]; request [4, 0, 0] passes Need, fails Available
    const res = evaluateResourceRequest(classic, 0, [4, 0, 0]);
    expect(res.status).toBe('WAITING_INSUFFICIENT_AVAILABLE');
    expect(res.condition1NeedCheck.passed).toBe(true);
    expect(res.condition2AvailableCheck?.passed).toBe(false);
    expect(res.committedMatrices.available).toEqual([3, 3, 2]);
  });

  it('4. rejects and rolls back request causing unsafe state (Classic P0 requests [0, 0, 2])', () => {
    const classic = PRESET_EXAMPLES[0].config;
    const originalAlloc = JSON.stringify(classic.allocation);
    const originalAvail = JSON.stringify(classic.available);

    const res = evaluateResourceRequest(classic, 0, [0, 0, 2]);
    expect(res.status).toBe('NOT_GRANTED_UNSAFE');
    expect(res.rolledBack).toBe(true);
    expect(res.temporaryMatrices?.available).toEqual([3, 3, 0]);
    expect(res.safetyCheck?.isSafe).toBe(false);
    // Committed matrices match original state exactly
    expect(res.committedMatrices.available).toEqual([3, 3, 2]);
    expect(res.committedMatrices.allocation[0]).toEqual([0, 1, 0]);
    // Original config untouched
    expect(JSON.stringify(classic.allocation)).toBe(originalAlloc);
    expect(JSON.stringify(classic.available)).toBe(originalAvail);
  });

  it('5. grants a zero resource request when base state is safe', () => {
    const classic = PRESET_EXAMPLES[0].config;
    const res = evaluateResourceRequest(classic, 0, [0, 0, 0]);
    expect(res.status).toBe('GRANTED');
    expect(res.committedMatrices.available).toEqual([3, 3, 2]);
  });

  it('6. supports multiple consecutive successful requests', () => {
    const classic = PRESET_EXAMPLES[0].config;
    const first = evaluateResourceRequest(classic, 1, [1, 0, 2]);
    expect(first.status).toBe('GRANTED');

    const updatedConfig = {
      ...classic,
      available: first.committedMatrices.available,
      allocation: first.committedMatrices.allocation,
    };

    // P3 Need is [0, 1, 1], Available is now [2, 3, 0] -> P3 requests [0, 1, 0]
    const second = evaluateResourceRequest(updatedConfig, 3, [0, 1, 0]);
    expect(second.status).toBe('GRANTED');
    expect(second.committedMatrices.available).toEqual([2, 2, 0]);
    expect(second.committedMatrices.allocation[3]).toEqual([2, 2, 1]);
  });
});
