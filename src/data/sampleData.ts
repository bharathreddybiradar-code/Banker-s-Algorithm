import { SystemConfig } from '../algorithms/simulationTypes';

export const SAMPLE_CONFIG: SystemConfig = {
  id: 'sample-classic-safe',
  name: 'Standard Banker’s Algorithm Example',
  processNames: ['P0', 'P1', 'P2', 'P3', 'P4'],
  resourceNames: ['A', 'B', 'C'],
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
  max: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ],
  available: [3, 3, 2],
  totalResources: [10, 5, 7],
  resourceInputMode: 'available',
};

export const UNSAFE_SAMPLE_CONFIG: SystemConfig = {
  id: 'sample-unsafe',
  name: 'Unsafe State Example',
  processNames: ['P0', 'P1'],
  resourceNames: ['A', 'B'],
  allocation: [
    [1, 0],
    [0, 1],
  ],
  max: [
    [2, 0],
    [0, 2],
  ],
  available: [0, 0],
  totalResources: [1, 1],
  resourceInputMode: 'available',
};
