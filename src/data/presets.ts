import { PresetExample } from '../algorithms/simulationTypes';

export const PRESET_EXAMPLES: PresetExample[] = [
  {
    id: 'classic-safe',
    title: 'Classic Safe State',
    badge: 'Safe State',
    category: 'safe',
    description:
      'Standard 5-process, 3-resource textbook configuration. Demonstrates how resources are progressively released to yield a valid safe sequence (P1 → P3 → P4 → P0 → P2).',
    config: {
      id: 'preset-classic-safe',
      name: 'Classic Safe State (5 Processes, 3 Resources)',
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
    },
  },
  {
    id: 'unsafe-state',
    title: 'Unsafe State',
    badge: 'Unsafe State',
    category: 'unsafe',
    description:
      'A 2-process, 2-resource scenario where Available = [0, 0] and both processes still need 1 resource instance. Neither can finish, demonstrating an unsafe state.',
    config: {
      id: 'preset-unsafe-state',
      name: 'Unsafe State (2 Processes, 2 Resources)',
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
    },
  },
  {
    id: 'request-granted',
    title: 'Resource Request Granted',
    badge: 'Request Granted',
    category: 'request_granted',
    description:
      'Classic safe system where P1 requests [1, 0, 2]. Passing Need and Available checks leaves [2, 3, 0], which still produces a safe completion sequence.',
    config: {
      id: 'preset-request-granted',
      name: 'Resource Request Granted (P1 requests [1, 0, 2])',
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
    },
    sampleRequest: {
      processIndex: 1,
      vector: [1, 0, 2],
    },
  },
  {
    id: 'request-delayed',
    title: 'Resource Request Delayed / Denied',
    badge: 'Unsafe Rollback',
    category: 'request_denied',
    description:
      'Classic safe system where P0 requests [0, 0, 2]. Even though Request <= Need and Request <= Available, temporary allocation leaves Available = [3, 3, 0], causing an unsafe state and rollback.',
    config: {
      id: 'preset-request-delayed',
      name: 'Resource Request Denied (P0 requests [0, 0, 2])',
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
    },
    sampleRequest: {
      processIndex: 0,
      vector: [0, 0, 2],
    },
  },
];
