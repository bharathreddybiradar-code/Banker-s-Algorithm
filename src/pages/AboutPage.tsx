import React from 'react';
import { BookOpen, Cpu, GraduationCap, Layers, ShieldCheck, Wrench } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 sm:p-8 shadow-xs space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
          <GraduationCap className="h-3.5 w-3.5" />
          Operating Systems &amp; System Programming (OSPP) Academic Project
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Banker&apos;s Algorithm – Interactive Resource Allocation and Deadlock Avoidance Simulator
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          BankerX is an educational computer science laboratory built to help students move beyond
          static textbook formulas and visually understand every decision inside Edsger
          Dijkstra&apos;s Banker&apos;s Algorithm.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-blue-500" /> Project Overview &amp; Problem Statement
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            In multiprogramming operating systems, concurrent processes compete for limited
            non-preemptible resources. Traditional calculators output only a final safe sequence
            without explaining why processes are skipped or granted. BankerX solves this by
            combining strict matrix validation, a dynamic explanation engine, visual resource
            pools, and reversible step-by-step execution.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-500" /> Objective
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Provide an interactive browser-based platform where learners can create arbitrary
            custom process/resource scenarios, inspect element-wise{' '}
            <code className="font-mono">Need &lt;= Work</code> comparisons, test live Resource
            Requests with automatic unsafe rollback, and practice with verified exam questions.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="h-4 w-4 text-violet-500" /> Working Methodology &amp; Algorithms
          </h2>
          <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-4">
            <li>
              <strong>Need Matrix Calculation:</strong> <code>Need[i][j] = Max[i][j] - Allocation[i][j]</code>
            </li>
            <li>
              <strong>Banker&apos;s Safety Algorithm:</strong> Initializes <code>Work = Available</code>, iteratively searches unfinished processes with <code>Need &lt;= Work</code>, simulates completion via <code>Work += Allocation[i]</code>, and captures immutable step snapshots.
            </li>
            <li>
              <strong>Resource Request Algorithm:</strong> Checks <code>Request &lt;= Need</code> and <code>Request &lt;= Available</code>, performs pretend allocation, runs the Safety Algorithm, and commits or rolls back atomically.
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench className="h-4 w-4 text-amber-500" /> Technology Stack
          </h2>
          <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-4">
            <li><strong>Frontend:</strong> React 19, TypeScript, Vite, Tailwind CSS</li>
            <li><strong>Visualization &amp; Motion:</strong> Framer Motion, Recharts, Lucide React</li>
            <li><strong>Routing &amp; Storage:</strong> React Router DOM, Browser LocalStorage</li>
            <li><strong>Verification:</strong> Vitest &amp; React Testing Library</li>
          </ul>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Layers className="h-4 w-4 text-cyan-500" /> Educational Benefits &amp; Conclusion
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          By separating pure, unit-tested TypeScript algorithm modules from interactive React
          visualizations, BankerX guarantees mathematical accuracy while making abstract OS
          concepts tangible. Students gain intuition for the critical distinction between safe
          states, unsafe states, and actual deadlocks—preparing them for both systems
          programming coursework and technical interviews.
        </p>
      </section>
    </div>
  );
};
