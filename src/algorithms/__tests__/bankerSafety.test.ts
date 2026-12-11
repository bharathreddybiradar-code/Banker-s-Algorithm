import { describe, expect, it } from 'vitest';
import { runBankerSafetyAlgorithm } from '../bankerSafety';
import { SystemConfig } from '../simulationTypes';
import { PRESET_EXAMPLES } from '../../data/presets';

describe('bankerSafety', () => {
  it('1. solves the classic safe configuration with sequence P1 -> P3 -> P4 -> P0 -> P2', () => {
    const classic = PRESET_EXAMPLES[0].config;
    const originalAllocSnapshot = JSON.stringify(classic.allocation);

    const result = runBankerSafetyAlgorithm(classic);
    expect(result.isSafe).toBe(true);
    expect(result.safeSequenceNames).toEqual(['P1', 'P3', 'P4', 'P0', 'P2']);
    expect(result.finalWork).toEqual([10, 5, 7]);
    expect(result.needMatrix).toEqual([
      [7, 4, 3],
      [1, 2, 2],
      [6, 0, 0],
      [0, 1, 1],
      [4, 3, 1],
    ]);
    // Ensure original allocation was not mutated
    expect(JSON.stringify(classic.allocation)).toBe(originalAllocSnapshot);
  });

  it('2. detects the unsafe configuration and identifies unfinished processes', () => {
    const unsafe = PRESET_EXAMPLES[1].config;
    const result = runBankerSafetyAlgorithm(unsafe);
    expect(result.isSafe).toBe(false);
    expect(result.safeSequenceNames).toEqual([]);
    expect(result.unfinishedProcessNames).toEqual(['P0', 'P1']);
    const finalStep = result.steps[result.steps.length - 1];
    expect(finalStep.phase).toBe('final_unsafe');
    expect(finalStep.explanation.detailLines.some((l) => l.includes('does not necessarily mean'))).toBe(
      true
    );
  });

  it('3. handles a case where no process is initially executable', () => {
    const cfg: SystemConfig = {
      id: 'no-init-exec',
      name: 'No Initial Executable',
      processNames: ['P0', 'P1', 'P2'],
      resourceNames: ['A', 'B'],
      allocation: [
        [2, 1],
        [1, 2],
        [1, 1],
      ],
      max: [
        [5, 4],
        [4, 5],
        [3, 3],
      ],
      available: [1, 1],
      resourceInputMode: 'available',
    };
    const res = runBankerSafetyAlgorithm(cfg);
    expect(res.isSafe).toBe(false);
    expect(res.unfinishedProcessNames).toEqual(['P0', 'P1', 'P2']);
  });

  it('4. handles a single process correctly', () => {
    const safeSingle: SystemConfig = {
      id: 'single-safe',
      name: 'Single Safe',
      processNames: ['P0'],
      resourceNames: ['A', 'B', 'C'],
      allocation: [[1, 2, 1]],
      max: [[3, 3, 2]],
      available: [2, 1, 1],
      resourceInputMode: 'available',
    };
    const res = runBankerSafetyAlgorithm(safeSingle);
    expect(res.isSafe).toBe(true);
    expect(res.safeSequenceNames).toEqual(['P0']);
    expect(res.finalWork).toEqual([3, 3, 2]);
  });

  it('5. handles a single resource type correctly', () => {
    const singleResource: SystemConfig = {
      id: 'single-res',
      name: 'Single Resource',
      processNames: ['P0', 'P1', 'P2'],
      resourceNames: ['Tape'],
      allocation: [[2], [4], [1]],
      max: [[6], [5], [4]],
      available: [1],
      resourceInputMode: 'available',
    };
    // Need: P0=[4], P1=[1], P2=[3]. Available=[1] -> P1 runs (Work=5) -> P2 runs (Work=6) -> P0 runs (Work=8)
    const res = runBankerSafetyAlgorithm(singleResource);
    expect(res.isSafe).toBe(true);
    expect(res.safeSequenceNames).toEqual(['P1', 'P2', 'P0']);
    expect(res.finalWork).toEqual([8]);
  });

  it('6. handles multiple resource types (4 resources, 4 processes)', () => {
    const multi: SystemConfig = {
      id: 'multi-4x4',
      name: '4x4 System',
      processNames: ['Alpha', 'Beta', 'Gamma', 'Delta'],
      resourceNames: ['CPU', 'RAM', 'Disk', 'GPU'],
      allocation: [
        [1, 0, 2, 0],
        [0, 2, 1, 1],
        [2, 1, 0, 0],
        [1, 1, 1, 1],
      ],
      max: [
        [2, 1, 3, 1],
        [1, 3, 2, 1],
        [3, 2, 1, 0],
        [2, 2, 2, 2],
      ],
      available: [1, 1, 1, 0],
      resourceInputMode: 'available',
    };
    // Need: Alpha=[1,1,1,1], Beta=[1,1,1,0], Gamma=[1,1,1,0], Delta=[1,1,1,1]
    // Avail=[1,1,1,0]: Beta & Gamma eligible. Beta runs -> Work=[1,3,2,1], then Gamma -> [3,4,2,1], Delta -> [4,5,3,2], Alpha -> [5,5,5,2]
    const res = runBankerSafetyAlgorithm(multi);
    expect(res.isSafe).toBe(true);
    expect(res.safeSequenceNames).toHaveLength(4);
    expect(res.hasMultipleSequencesNote).toBe(true);
  });

  it('7. handles all processes already having zero Need', () => {
    const zeroNeed: SystemConfig = {
      id: 'zero-need',
      name: 'Zero Need',
      processNames: ['P0', 'P1', 'P2'],
      resourceNames: ['A', 'B'],
      allocation: [
        [2, 1],
        [1, 3],
        [0, 2],
      ],
      max: [
        [2, 1],
        [1, 3],
        [0, 2],
      ],
      available: [0, 0],
      resourceInputMode: 'available',
    };
    const res = runBankerSafetyAlgorithm(zeroNeed);
    expect(res.isSafe).toBe(true);
    expect(res.safeSequenceNames).toEqual(['P0', 'P1', 'P2']);
    expect(res.finalWork).toEqual([3, 6]);
  });

  it('8. produces immutable step snapshots so Previous Step preserves exact prior state', () => {
    const classic = PRESET_EXAMPLES[0].config;
    const res = runBankerSafetyAlgorithm(classic);
    expect(res.steps[0].work).toEqual([3, 3, 2]);
    expect(res.steps[0].safeSequence).toEqual([]);

    // Step snapshots must stay isolated from later steps
    const firstExecute = res.steps.find((s) => s.phase === 'execute_process');
    expect(firstExecute?.work).toEqual([5, 3, 2]);
    expect(res.steps[0].work).toEqual([3, 3, 2]);
  });

  it('9. supports interactive choice of eligible process via chosenOrder', () => {
    const classic = PRESET_EXAMPLES[0].config;
    // After P1 and P3 execute (Work=[7,4,3]), both P4 [4,3,1] and P0 [7,4,3] are eligible.
    // Force P0 as the 3rd executed process instead of P4.
    const res = runBankerSafetyAlgorithm(classic, { chosenOrder: [1, 3, 0] });
    expect(res.isSafe).toBe(true);
    expect(res.safeSequenceNames[2]).toBe('P0');
  });

  it('10. throws on invalid configuration', () => {
    const invalid: SystemConfig = {
      id: 'bad',
      name: 'Bad',
      processNames: ['P0'],
      resourceNames: ['A'],
      allocation: [[5]],
      max: [[2]],
      available: [1],
      resourceInputMode: 'available',
    };
    expect(() => runBankerSafetyAlgorithm(invalid)).toThrow();
  });
});
