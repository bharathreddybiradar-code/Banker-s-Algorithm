import { QuizQuestion } from '../algorithms/simulationTypes';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Basic Definitions',
    format: 'mcq',
    difficulty: 'Beginner',
    prompt: 'Which formula correctly computes the Need matrix in Banker\'s Algorithm?',
    options: [
      'Need = Allocation - Maximum',
      'Need = Maximum - Allocation',
      'Need = Available + Allocation',
      'Need = Maximum + Available',
    ],
    correctAnswer: 'Need = Maximum - Allocation',
    explanation:
      'Need represents how many more resource instances each process still requires to finish. Subtracting what it already holds (Allocation) from its declared total demand (Maximum) gives Need.',
  },
  {
    id: 'q2',
    category: 'Basic Definitions',
    format: 'mcq',
    difficulty: 'Beginner',
    prompt: 'Why is the algorithm named "Banker\'s Algorithm"?',
    options: [
      'It was originally built to sort financial ledgers',
      'It models a banker who never allocates cash in a way that leaves them unable to satisfy all customers',
      'It prioritizes processes based on monetary cost',
      'It stores resource matrices in a distributed bank database',
    ],
    correctAnswer:
      'It models a banker who never allocates cash in a way that leaves them unable to satisfy all customers',
    explanation:
      'Edsger Dijkstra named it after a cautious small-town banker who only approves a loan if there remains at least one sequence in which every customer can receive their full credit line and repay it.',
  },
  {
    id: 'q3',
    category: 'Deadlock Avoidance Concepts',
    format: 'true_false',
    difficulty: 'Beginner',
    prompt: 'True or False: Every unsafe state immediately means that a deadlock has already occurred.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      'An unsafe state means the OS can no longer guarantee that a safe completion sequence exists if all processes demand their maximum remaining resources. Deadlock only occurs if processes actually make requests that form a circular wait.',
  },
  {
    id: 'q4',
    category: 'Deadlock Avoidance Concepts',
    format: 'true_false',
    difficulty: 'Beginner',
    prompt: 'True or False: Every safe state is guaranteed to be deadlock-free.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation:
      'By definition, a safe state has at least one safe sequence P_i1, P_i2, ..., P_in where every process can obtain its remaining Need and release its resources, ensuring no deadlock can occur along that sequence.',
  },
  {
    id: 'q5',
    category: 'Calculate Need Matrix',
    format: 'matrix',
    difficulty: 'Beginner',
    prompt:
      'Given Process P0 has Maximum = [7, 5, 3] and Allocation = [0, 1, 0], what is the Need vector for P0?',
    matrixData: {
      processNames: ['P0'],
      resourceNames: ['A', 'B', 'C'],
      allocation: [[0, 1, 0]],
      max: [[7, 5, 3]],
    },
    options: ['[7, 4, 3]', '[7, 6, 3]', '[6, 4, 3]', '[0, 4, 3]'],
    correctAnswer: '[7, 4, 3]',
    explanation: 'Need[P0] = Max[P0] - Allocation[P0] = [7-0, 5-1, 3-0] = [7, 4, 3].',
  },
  {
    id: 'q6',
    category: 'Calculate Need Matrix',
    format: 'numerical',
    difficulty: 'Beginner',
    prompt:
      'For Resource B of Process P2, Maximum = 8 and Allocation = 3. What is the numeric value of Need[P2][B]?',
    correctAnswer: '5',
    acceptableAnswers: ['5'],
    explanation: 'Need = Maximum - Allocation = 8 - 3 = 5.',
  },
  {
    id: 'q7',
    category: 'Calculate Need Matrix',
    format: 'matrix',
    difficulty: 'Intermediate',
    prompt:
      'Suppose Total Resources = [10, 5, 7], and the sum of all allocations across processes is [7, 2, 5]. What is the Available vector?',
    matrixData: {
      processNames: ['Total', 'Sum(Alloc)'],
      resourceNames: ['A', 'B', 'C'],
      allocation: [
        [10, 5, 7],
        [7, 2, 5],
      ],
    },
    options: ['[3, 3, 2]', '[3, 2, 2]', '[17, 7, 12]', '[2, 3, 2]'],
    correctAnswer: '[3, 3, 2]',
    explanation: 'Available = Total Resources - Total Allocated = [10-7, 5-2, 7-5] = [3, 3, 2].',
  },
  {
    id: 'q8',
    category: 'Compare Need and Work',
    format: 'mcq',
    difficulty: 'Beginner',
    prompt: 'If Work = [3, 3, 2] and P0 has Need = [7, 4, 3], can P0 execute right now?',
    matrixData: {
      processNames: ['P0'],
      resourceNames: ['A', 'B', 'C'],
      need: [[7, 4, 3]],
      work: [3, 3, 2],
    },
    options: [
      'Yes, because at least one resource is available',
      'No, because Need exceeds Work on all resources (7 > 3, 4 > 3, 3 > 2)',
      'Yes, because P0 will release its Allocation first',
      'No, because Work must be strictly greater than Need',
    ],
    correctAnswer: 'No, because Need exceeds Work on all resources (7 > 3, 4 > 3, 3 > 2)',
    explanation:
      'A process can only execute if Need[i][j] <= Work[j] for EVERY resource type j. Here 7 <= 3 is false, 4 <= 3 is false, and 3 <= 2 is false.',
  },
  {
    id: 'q9',
    category: 'Compare Need and Work',
    format: 'mcq',
    difficulty: 'Intermediate',
    prompt:
      'Work = [4, 2, 5] and Process P3 has Need = [4, 3, 2]. Which resource prevents P3 from executing?',
    matrixData: {
      processNames: ['P3'],
      resourceNames: ['A', 'B', 'C'],
      need: [[4, 3, 2]],
      work: [4, 2, 5],
    },
    options: ['Resource A', 'Resource B', 'Resource C', 'None — P3 can execute'],
    correctAnswer: 'Resource B',
    explanation:
      'Comparing element-wise: A: 4 <= 4 (Yes), B: 3 <= 2 (No), C: 2 <= 5 (Yes). Resource B is insufficient because Need(3) > Work(2).',
  },
  {
    id: 'q10',
    category: 'Compare Need and Work',
    format: 'true_false',
    difficulty: 'Intermediate',
    prompt:
      'True or False: If Need = [2, 2, 2] and Work = [2, 2, 2], the process is eligible to execute.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation:
      'The safety condition is Need <= Work (less than OR equal). Since 2 <= 2 for every resource, the process can obtain everything it needs and finish.',
  },
  {
    id: 'q11',
    category: 'Next Executable Process',
    format: 'matrix',
    difficulty: 'Intermediate',
    prompt:
      'With Work = [3, 3, 2] and the Need matrix below (all unfinished), which process can execute first?',
    matrixData: {
      processNames: ['P0', 'P1', 'P2'],
      resourceNames: ['A', 'B', 'C'],
      need: [
        [7, 4, 3],
        [1, 2, 2],
        [6, 0, 0],
      ],
      work: [3, 3, 2],
    },
    options: ['P0', 'P1', 'P2', 'None of them'],
    correctAnswer: 'P1',
    explanation:
      'P0 Need [7,4,3] > [3,3,2]. P1 Need [1,2,2] <= [3,3,2] (1<=3, 2<=3, 2<=2). P2 Need [6,0,0] > [3,3,2] (6>3). Only P1 is eligible.',
  },
  {
    id: 'q12',
    category: 'Next Executable Process',
    format: 'numerical',
    difficulty: 'Intermediate',
    prompt:
      'Work is currently [3, 3, 2]. P1 executes and releases Allocation = [2, 0, 0]. What is the new value of Work for Resource A?',
    correctAnswer: '5',
    acceptableAnswers: ['5'],
    explanation: 'New Work = Old Work + Allocation[P1] = [3+2, 3+0, 2+0] = [5, 3, 2]. So Resource A becomes 5.',
  },
  {
    id: 'q13',
    category: 'Next Executable Process',
    format: 'matrix',
    difficulty: 'Intermediate',
    prompt:
      'Suppose Work = [5, 3, 2] and P0 is finished. Among unfinished processes P1 (Need [4, 4, 1]), P2 (Need [5, 3, 2]), and P3 (Need [6, 0, 0]), which process can execute?',
    matrixData: {
      processNames: ['P1', 'P2', 'P3'],
      resourceNames: ['A', 'B', 'C'],
      need: [
        [4, 4, 1],
        [5, 3, 2],
        [6, 0, 0],
      ],
      work: [5, 3, 2],
    },
    options: ['P1', 'P2', 'P3', 'Both P1 and P2'],
    correctAnswer: 'P2',
    explanation:
      'P1 fails on B (4 > 3). P2 satisfies [5, 3, 2] <= [5, 3, 2]. P3 fails on A (6 > 5). So only P2 can execute.',
  },
  {
    id: 'q14',
    category: 'Find Safe Sequence',
    format: 'matrix',
    difficulty: 'Intermediate',
    prompt:
      'Given Allocation and Need below with Available = [1, 1], what is the valid safe sequence?',
    matrixData: {
      processNames: ['P0', 'P1', 'P2'],
      resourceNames: ['A', 'B'],
      allocation: [
        [1, 0],
        [0, 2],
        [2, 1],
      ],
      need: [
        [2, 1],
        [1, 1],
        [1, 3],
      ],
      available: [1, 1],
    },
    options: ['P0 → P1 → P2', 'P1 → P2 → P0', 'P2 → P1 → P0', 'No safe sequence (Unsafe)'],
    correctAnswer: 'P1 → P2 → P0',
    explanation:
      'Initially Work=[1,1]. Only P1 satisfies Need [1,1] <= [1,1]. After P1 finishes, Work=[1,1]+[0,2]=[1,3]. Now P2 satisfies Need [1,3] <= [1,3], so P2 finishes and Work becomes [1,3]+[2,1]=[3,4]. Finally P0 satisfies Need [2,1] <= [3,4]. Valid safe sequence: P1 → P2 → P0.',
  },
  {
    id: 'q15',
    category: 'Find Safe Sequence',
    format: 'mcq',
    difficulty: 'Advanced',
    prompt:
      'In the classic 5-process example (Available=[3,3,2], Need: P0=[7,4,3], P1=[1,2,2], P2=[6,0,0], P3=[0,1,1], P4=[4,3,1]; Alloc: P1=[2,0,0], P3=[2,1,1], P4=[0,0,2]), which of the following is a valid safe sequence?',
    options: [
      'P0 → P1 → P2 → P3 → P4',
      'P1 → P3 → P4 → P0 → P2',
      'P2 → P1 → P3 → P4 → P0',
      'P4 → P3 → P1 → P0 → P2',
    ],
    correctAnswer: 'P1 → P3 → P4 → P0 → P2',
    explanation:
      'Initially Work=[3,3,2]. P1 runs -> Work=[5,3,2]. P3 runs -> Work=[7,4,3]. P4 runs -> Work=[7,4,5]. P0 runs -> Work=[7,5,5]. P2 runs -> Work=[10,5,7]. All 5 finish.',
  },
  {
    id: 'q16',
    category: 'Safe vs Unsafe State',
    format: 'matrix',
    difficulty: 'Intermediate',
    prompt:
      'Consider P0 (Alloc [1,0], Max [2,0]) and P1 (Alloc [0,1], Max [0,2]) with Available = [0,0]. What is the state of this system?',
    matrixData: {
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
    },
    options: ['Safe State', 'Unsafe State', 'Valid Request State', 'Optimal State'],
    correctAnswer: 'Unsafe State',
    explanation:
      'Need[P0] = [1,0] and Need[P1] = [0,1]. Since Available = Work = [0,0], neither P0 nor P1 satisfies Need <= Work. Thus no safe sequence exists (Unsafe State).',
  },
  {
    id: 'q17',
    category: 'Safe vs Unsafe State',
    format: 'mcq',
    difficulty: 'Beginner',
    prompt:
      'In a system with 3 processes where all processes already have Need = [0, 0, 0] and Available = [0, 0, 0], is the system safe?',
    options: [
      'No, because Available is [0, 0, 0]',
      'Yes, because Need <= Work ([0,0,0] <= [0,0,0]) is true for all processes',
      'No, because at least 1 resource must be free',
      'Cannot be determined without Total resources',
    ],
    correctAnswer: 'Yes, because Need <= Work ([0,0,0] <= [0,0,0]) is true for all processes',
    explanation:
      'Every process has 0 remaining Need, which is <= [0,0,0]. Thus every process can complete immediately and release its allocated resources.',
  },
  {
    id: 'q18',
    category: 'Resource Request Decisions',
    format: 'mcq',
    difficulty: 'Intermediate',
    prompt:
      'In the Resource Request Algorithm, what happens first if a process submits Request > Need?',
    options: [
      'The process waits until more resources are freed',
      'The request is immediately rejected as an error (exceeded maximum claim)',
      'The system runs the safety algorithm anyway',
      'The system increases Maximum automatically',
    ],
    correctAnswer: 'The request is immediately rejected as an error (exceeded maximum claim)',
    explanation:
      'Condition 1 checks Request <= Need. If false, the process violated its declared Maximum claim, so the request is invalid and rejected immediately.',
  },
  {
    id: 'q19',
    category: 'Resource Request Decisions',
    format: 'mcq',
    difficulty: 'Intermediate',
    prompt:
      'Process P1 has Need = [1, 2, 2] and Available = [1, 1, 2]. P1 submits Request = [1, 2, 0]. What is the decision?',
    matrixData: {
      processNames: ['P1'],
      resourceNames: ['A', 'B', 'C'],
      need: [[1, 2, 2]],
      available: [1, 1, 2],
      request: { process: 'P1', vector: [1, 2, 0] },
    },
    options: [
      'Grant immediately',
      'Invalid — exceeds Need',
      'Wait — insufficient Available resources (Resource B: 2 > 1)',
      'Roll back after safety check',
    ],
    correctAnswer: 'Wait — insufficient Available resources (Resource B: 2 > 1)',
    explanation:
      'Condition 1 passes ([1,2,0] <= [1,2,2]), but Condition 2 fails because Requested B (2) > Available B (1). P1 must wait.',
  },
  {
    id: 'q20',
    category: 'Resource Request Decisions',
    format: 'mcq',
    difficulty: 'Advanced',
    prompt:
      'In the classic safe system (Available = [3,3,2]), P0 has Need = [7,4,3] and requests [0,2,0] vs [0,0,2]. What happens when P0 requests [0, 0, 2]?',
    options: [
      'Granted — resulting state is safe',
      'Rejected as invalid — exceeds Need',
      'Not granted — passes Need & Available checks, but temporary Available [3,3,0] yields an UNSAFE state and rolls back',
      'Granted — because P0 is the lowest-indexed process',
    ],
    correctAnswer:
      'Not granted — passes Need & Available checks, but temporary Available [3,3,0] yields an UNSAFE state and rolls back',
    explanation:
      'If P0 gets [0,0,2], Available becomes [3,3,0]. Now P1 needs [1,2,2], P3 needs [0,1,1], P4 needs [4,3,1], P2 needs [6,0,0], P0 needs [7,4,1]. None can satisfy C >= 1 when C=0! So it is unsafe and must roll back.',
  },
  {
    id: 'q21',
    category: 'Resource Request Decisions',
    format: 'true_false',
    difficulty: 'Intermediate',
    prompt:
      'True or False: When a temporary allocation fails the safety check, the Allocation, Need, and Available matrices are kept in their temporary state.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      'They must be rolled back (restored) to their exact original values before the pretend allocation, and the requesting process waits.',
  },
  {
    id: 'q22',
    category: 'Deadlock Avoidance Concepts',
    format: 'mcq',
    difficulty: 'Advanced',
    prompt:
      'What is the worst-case time complexity of Banker\'s Safety Algorithm for n processes and m resource types?',
    options: ['O(n + m)', 'O(m * n^2)', 'O(2^n)', 'O(n log n)'],
    correctAnswer: 'O(m * n^2)',
    explanation:
      'In the worst case, finding each of the n processes in sequence scans up to n processes, and each Need <= Work comparison checks m resource types, giving O(m * n^2).',
  },
  {
    id: 'q23',
    category: 'Next Executable Process',
    format: 'numerical',
    difficulty: 'Intermediate',
    prompt:
      'A system has 4 processes. Three processes finish in the safety check, releasing allocations [1,0], [2,1], and [0,2]. Starting Available was [1,1]. What is the Work value for Resource A now?',
    correctAnswer: '4',
    acceptableAnswers: ['4'],
    explanation: 'Work[A] = 1 (initial) + 1 + 2 + 0 = 4.',
  },
  {
    id: 'q24',
    category: 'Deadlock Avoidance Concepts',
    format: 'mcq',
    difficulty: 'Intermediate',
    prompt:
      'Which advance information does Banker\'s Algorithm require from every process before execution?',
    options: [
      'Exact burst time of CPU operations',
      'Maximum number of instances of each resource type the process may ever request',
      'Exact order in which processes will terminate',
      'Memory page table size',
    ],
    correctAnswer:
      'Maximum number of instances of each resource type the process may ever request',
    explanation:
      'Deadlock avoidance via Banker\'s Algorithm requires a priori knowledge of each process\'s Maximum demand for every resource type.',
  },
];
