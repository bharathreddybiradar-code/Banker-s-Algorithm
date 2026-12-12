import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Play, Table } from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-12 py-4">
      {/* Hero Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 shadow-xs">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            OSPP Academic Project · Operating Systems
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
              BankerSim
            </h1>
            <p className="text-lg sm:text-xl font-medium text-blue-600">
              &ldquo;Understand Deadlock Avoidance Step by Step&rdquo;
            </p>
          </div>

          <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
            Explore how operating systems allocate resources safely using Banker&apos;s Algorithm.
            Enter your own process and resource matrices, calculate the Need matrix, and step
            through every safety decision in plain English.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/simulation')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors"
            >
              <Play className="h-4 w-4" />
              Open Simulator
            </button>

            <button
              type="button"
              onClick={() => navigate('/how-it-works')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <BookOpen className="h-4 w-4 text-blue-600" />
              How It Works
            </button>
          </div>
        </div>
      </section>

      {/* Focused 3-Card Overview */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
            <Table className="h-5 w-5" />
          </div>
          <h2 className="text-base font-semibold text-slate-900 pt-1">
            1. Configure Matrices
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Set the number of processes and resource types, enter Allocation, Maximum, and
            Available values, or load the standard textbook example in one click.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
            <Play className="h-5 w-5" />
          </div>
          <h2 className="text-base font-semibold text-slate-900 pt-1">
            2. Step-by-Step Safety Check
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Move forward or backward through each process check, see why{' '}
            <code className="font-mono text-blue-700">Need &lt;= Work</code> passes or fails, and
            watch released resources update Available.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <h2 className="text-base font-semibold text-slate-900 pt-1">
            3. Verify Safe vs. Unsafe State
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Clearly see the resulting safe completion sequence—or, if the system is unsafe,
            identify exactly which processes cannot complete.
          </p>
        </div>
      </section>

      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-6 py-4">
        <span className="text-sm text-slate-700">
          Ready to test your own resource allocation scenario?
        </span>
        <button
          type="button"
          onClick={() => navigate('/simulation')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          Go to Simulation <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
