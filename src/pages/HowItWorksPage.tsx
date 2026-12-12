import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const ALGORITHM_STEPS = [
  {
    step: '1',
    title: 'Calculate Need = Maximum - Allocation',
    description:
      'Subtract what each process already holds (Allocation) from its maximum declared demand (Maximum) to find how many more resources it still needs.',
  },
  {
    step: '2',
    title: 'Compare Need with Available',
    description:
      'Set Work = Available and look for an unfinished process whose Need is ready to be satisfied by the currently available resources.',
  },
  {
    step: '3',
    title: 'If Need <= Available, Execute Process',
    description:
      'When every resource requirement of that process is less than or equal to Work, the operating system can safely let that process finish.',
  },
  {
    step: '4',
    title: 'Release Allocated Resources',
    description:
      'After the process completes, it returns all of its allocated resources back to the system: Work = Work + Allocation.',
  },
  {
    step: '5',
    title: 'Repeat Until Done or Stalled',
    description:
      'Continue checking remaining processes until every process finishes (SAFE STATE) or no remaining process can satisfy Need <= Work (UNSAFE STATE).',
  },
];

const KEY_CONCEPTS = [
  {
    term: 'What is Deadlock?',
    explanation:
      'Deadlock occurs when two or more processes wait forever for resources held by one another, so none of them can ever continue executing.',
  },
  {
    term: 'What is a Safe State?',
    explanation:
      'A system is in a safe state if there is at least one execution order that lets every process obtain its needed resources, complete, and release them without deadlock.',
  },
  {
    term: 'What is an Unsafe State?',
    explanation:
      'A system is in an unsafe state when no guaranteed safe completion sequence exists. An unsafe state does not always mean deadlock has already happened, but deadlock could occur if processes ask for their full remaining need.',
  },
  {
    term: 'What is a Safe Sequence?',
    explanation:
      'A safe sequence (such as P1 → P3 → P4 → P0 → P2) is an ordering of all processes in which each process can satisfy its Need using the currently available resources plus everything released by earlier processes.',
  },
];

export const HowItWorksPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-10 py-4">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-bold text-slate-900">How Banker&apos;s Algorithm Works</h1>
        <p className="text-sm text-slate-600 mt-1">
          A beginner-friendly guide to deadlock avoidance in five straightforward steps.
        </p>
      </div>

      {/* 5 Simple Steps */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">The Algorithm in 5 Simple Steps</h2>
        <div className="space-y-3">
          {ALGORITHM_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 font-mono text-sm font-bold text-blue-700">
                {item.step}
              </span>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Terms */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Key Concepts Explained</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {KEY_CONCEPTS.map((c) => (
            <div
              key={c.term}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-1.5"
            >
              <h3 className="text-sm font-semibold text-blue-700">{c.term}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{c.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-6 py-4">
        <span className="text-sm text-slate-700">
          Try these 5 steps interactively with the sample data.
        </span>
        <button
          type="button"
          onClick={() => navigate('/simulation')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          Open Simulation <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
