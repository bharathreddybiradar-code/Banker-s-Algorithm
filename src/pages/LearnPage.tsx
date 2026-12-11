import React, { useState } from 'react';
import { BookOpen, Calculator, ShieldAlert, ShieldCheck, Skull } from 'lucide-react';

const CONCEPTS = [
  {
    term: '1. Process',
    body: 'An executing program instance in the operating system that competes for finite system resources (CPU time, memory blocks, I/O devices, file locks).',
  },
  {
    term: '2. Resources',
    body: 'Hardware or software assets with a fixed number of identical instances (e.g., 10 printers, 5 tape drives, 7 semaphore slots).',
  },
  {
    term: '3. Deadlock',
    body: 'A permanent blocking situation where a set of processes each holds resources while waiting indefinitely for resources held by other processes in the same set.',
  },
  {
    term: '4. Deadlock Avoidance',
    body: 'A proactive strategy where the OS checks every resource request in advance using a priori maximum demand information, granting it only if the resulting state remains safe.',
  },
  {
    term: "5. Banker's Algorithm",
    body: 'Proposed by Edsger Dijkstra (1965), it is a deadlock avoidance algorithm that tests whether granting a resource request leaves at least one completion sequence for all processes.',
  },
  {
    term: "6. Why \"Banker's\" Algorithm?",
    body: 'It models a cautious banker extending credit lines to customers: the banker never lends cash if doing so leaves the bank unable to satisfy all customers in some order.',
  },
  {
    term: '7. Allocation Matrix',
    body: 'An n × m matrix where Allocation[i][j] records how many instances of resource Rj are currently held by process Pi.',
  },
  {
    term: '8. Maximum Matrix',
    body: 'An n × m matrix where Max[i][j] declares the maximum total instances of resource Rj that process Pi will ever need during its lifetime.',
  },
  {
    term: '9. Need Matrix',
    body: 'An n × m matrix representing remaining future demand: Need[i][j] = Max[i][j] − Allocation[i][j].',
  },
  {
    term: '10. Available Vector',
    body: 'A vector of length m where Available[j] indicates how many instances of resource Rj are currently unallocated and free.',
  },
  {
    term: '11. Work Vector',
    body: 'A temporary working copy of Available used during the Safety Algorithm (initialized to Work = Available) to track simulated freed resources.',
  },
  {
    term: '12. Finish Array',
    body: 'A boolean array of length n initialized to false; Finish[i] turns true once the safety check simulates process Pi completing and releasing its resources.',
  },
  {
    term: '13. Safe State',
    body: 'A state in which the OS can allocate resources to each process in some safe order without encountering deadlock.',
  },
  {
    term: '14. Unsafe State',
    body: 'A state with no guaranteed safe completion sequence. It is NOT automatically a deadlock, but deadlock could occur if processes demand their maximum remaining Need.',
  },
  {
    term: '15. Safe Sequence',
    body: 'An ordering <P_i1, P_i2, ..., P_in> such that for every process P_ik, its Need is <= Available plus the Allocation held by all preceding processes.',
  },
  {
    term: '16. Resource Request Algorithm',
    body: 'Evaluates Request_i by checking Request_i <= Need_i, then Request_i <= Available, pretending to allocate, and running the Safety Algorithm before committing or rolling back.',
  },
];

export const LearnPage: React.FC = () => {
  const [sampleMax, setSampleMax] = useState(7);
  const [sampleAlloc, setSampleAlloc] = useState(2);
  const [sampleWork, setSampleWork] = useState(3);

  const clampedAlloc = Math.min(sampleAlloc, sampleMax);
  const sampleNeed = Math.max(0, sampleMax - clampedAlloc);
  const canExecute = sampleNeed <= sampleWork;
  const newWork = sampleWork + clampedAlloc;

  return (
    <div className="space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-400">
          <BookOpen className="h-3.5 w-3.5" />
          Learning Center &amp; OS Glossary
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
          Learn Banker&apos;s Algorithm Visually
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Everything you need to understand operating system deadlock avoidance, matrix
          definitions, safety verification, and the resource request protocol.
        </p>
      </div>

      {/* Safe vs Unsafe vs Deadlock Visual Comparison */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Safe State vs. Unsafe State vs. Deadlock
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-2">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
              <ShieldCheck className="h-5 w-5" /> SAFE STATE
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              A safe completion sequence exists. Even in the worst case where every process asks for
              its Maximum resources, the OS can schedule them to finish without deadlock.
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 space-y-2">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
              <ShieldAlert className="h-5 w-5" /> UNSAFE STATE
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              A safe completion sequence cannot be guaranteed.{' '}
              <strong>Important:</strong> Unsafe does NOT mean deadlock has already happened—processes
              might release resources early without requesting their full Max.
            </p>
          </div>

          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 space-y-2">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-sm">
              <Skull className="h-5 w-5" /> DEADLOCK
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              Processes are actually blocked indefinitely in a circular dependency wait. Every
              deadlocked state is unsafe, but not every unsafe state is deadlocked.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Formula Explorer */}
      <section className="rounded-2xl border border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-violet-500/5 dark:bg-[#0D1424] p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-500">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Interactive Formula Explorer
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjust the sample numbers below to see how Need, eligibility, and Work update in real
              time.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 space-y-2">
            <label
              htmlFor="exp-max"
              className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <span>Maximum Demand (Max)</span>
              <span className="font-mono text-violet-500">{sampleMax}</span>
            </label>
            <input
              id="exp-max"
              type="range"
              min={0}
              max={15}
              value={sampleMax}
              onChange={(e) => setSampleMax(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 space-y-2">
            <label
              htmlFor="exp-alloc"
              className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <span>Allocated (Allocation)</span>
              <span className="font-mono text-blue-500">{clampedAlloc}</span>
            </label>
            <input
              id="exp-alloc"
              type="range"
              min={0}
              max={sampleMax}
              value={clampedAlloc}
              onChange={(e) => setSampleAlloc(Number(e.target.value))}
              className="w-full accent-blue-500"
            />
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 space-y-2">
            <label
              htmlFor="exp-work"
              className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <span>Current Work (Available)</span>
              <span className="font-mono text-emerald-500">{sampleWork}</span>
            </label>
            <input
              id="exp-work"
              type="range"
              min={0}
              max={15}
              value={sampleWork}
              onChange={(e) => setSampleWork(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 space-y-1">
            <div className="text-slate-500 dark:text-slate-400 font-sans font-semibold">
              1. Remaining Need
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Need = Max − Allocation
            </div>
            <div className="text-emerald-500 font-semibold">
              Need = {sampleMax} − {clampedAlloc} = {sampleNeed}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 space-y-1">
            <div className="text-slate-500 dark:text-slate-400 font-sans font-semibold">
              2. Safety Condition Check
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Need &lt;= Work ?
            </div>
            <div className={canExecute ? 'text-emerald-500 font-semibold' : 'text-red-500 font-semibold'}>
              {sampleNeed} &lt;= {sampleWork} → {canExecute ? 'YES (Can Execute)' : 'NO (Must Wait)'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 space-y-1">
            <div className="text-slate-500 dark:text-slate-400 font-sans font-semibold">
              3. Work After Completion
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Work = Work + Allocation[i]
            </div>
            <div className="text-blue-500 font-semibold">
              {canExecute
                ? `New Work = ${sampleWork} + ${clampedAlloc} = ${newWork}`
                : `Unchanged (${sampleWork}) — cannot run yet`}
            </div>
          </div>
        </div>
      </section>

      {/* 16 Core Concepts & Glossary */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Core Concepts &amp; Operating Systems Glossary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CONCEPTS.map((item) => (
            <div
              key={item.term}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 shadow-xs space-y-1.5"
            >
              <h3 className="text-sm font-bold text-blue-600 dark:text-blue-400">{item.term}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
