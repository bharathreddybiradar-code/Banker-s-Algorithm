import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { AnalyticsPanel } from '../components/simulator/AnalyticsPanel';
import { useSimulator } from '../context/SimulatorContext';

const FLOW_STAGES = [
  {
    title: 'Process Resource Request',
    desc: 'A process declares or requests additional resource instances.',
  },
  {
    title: 'Check Available Resources',
    desc: 'Verify Request <= Need and Request <= Available resources.',
  },
  {
    title: 'Temporary Allocation',
    desc: 'Pretend to grant resources: Available -= Request, Allocation += Request.',
  },
  {
    title: 'Run Safety Algorithm',
    desc: 'Search for an order where every unfinished process satisfies Need <= Work.',
  },
  {
    title: 'Safe State?',
    desc: 'If all Finish[i] == true, the system can avoid deadlock.',
  },
  {
    title: 'Grant Request / Delay or Reject',
    desc: 'Commit allocation if safe; otherwise roll back to protect the system.',
  },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    config,
    validation,
    simHistory,
    savedConfigs,
    quizStats,
    loadPreset,
  } = useSimulator();

  const totalSimulations = simHistory.length;
  const safeCount = simHistory.filter((h) => h.isSafe).length;
  const unsafeCount = simHistory.filter((h) => !h.isSafe).length;
  const mostRecent = simHistory[0] ?? null;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0D1424] p-6 sm:p-8 lg:p-10 shadow-sm">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-br from-blue-600/20 to-violet-600/20 blur-3xl"
        />
        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
            <Activity className="h-3.5 w-3.5" />
            BankerX · Operating Systems Deadlock Avoidance Lab
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              BANKER&apos;S ALGORITHM
            </h1>
            <p className="text-base sm:text-lg font-medium bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-500 bg-clip-text text-transparent">
              Understand. Simulate. Visualize. Master Deadlock Avoidance.
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            An interactive learning platform that demonstrates how operating systems allocate
            resources safely and avoid deadlocks using Banker&apos;s Algorithm. Build custom
            process/resource matrices, trace every <code className="font-mono text-blue-500">Need &lt;= Work</code>{' '}
            decision, and watch resources return in real time.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/simulator', { state: { mode: 'configure' } })}
              className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-violet-500 transition-all"
            >
              <Play className="h-4 w-4" />
              CREATE MY OWN SIMULATION
            </button>

            <button
              type="button"
              onClick={() => {
                loadPreset('classic-safe');
                navigate('/simulator', { state: { mode: 'entry' } });
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <FlaskConical className="h-4 w-4 text-cyan-500" />
              Explore Examples
            </button>

            <button
              type="button"
              onClick={() => navigate('/learn')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <BookOpen className="h-4 w-4 text-violet-500" />
              Learn the Algorithm
            </button>

            <button
              type="button"
              onClick={() => navigate('/quiz')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Trophy className="h-4 w-4 text-amber-500" />
              Practice Questions
            </button>
          </div>
        </div>
      </section>

      {/* Real LocalStorage Statistics + Active System Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Completed Simulations
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {totalSimulations}
            </span>
            <Cpu className="h-4 w-4 text-blue-500" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Safe Simulations
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-emerald-500">{safeCount}</span>
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Unsafe Simulations
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-red-500">{unsafeCount}</span>
            <ShieldAlert className="h-4 w-4 text-red-500" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Saved Configurations
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-violet-500">
              {savedConfigs.length}
            </span>
            <Sparkles className="h-4 w-4 text-violet-500" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active System Status
          </div>
          <div className="mt-2 text-sm font-bold text-slate-900 dark:text-white truncate">
            {config.processNames.length} Processes · {config.resourceNames.length} Resources
          </div>
          <div
            className={`text-[11px] font-medium mt-0.5 ${
              validation.valid ? 'text-emerald-500' : 'text-amber-500'
            }`}
          >
            {validation.valid ? 'Configuration Valid' : 'Requires Matrix Input'}
          </div>
        </div>
      </section>

      {/* Most Recent Simulation & Learning Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Most Recent Simulation
            </h2>
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View History
            </button>
          </div>

          {mostRecent ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                  {mostRecent.name}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    mostRecent.isSafe
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-red-500/15 text-red-500'
                  }`}
                >
                  {mostRecent.isSafe ? 'SAFE' : 'UNSAFE'}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {mostRecent.processCount} Processes · {mostRecent.resourceCount} Resources ·{' '}
                {new Date(mostRecent.timestamp).toLocaleString()}
              </div>
              {mostRecent.isSafe && (
                <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                  Sequence: {mostRecent.safeSequenceNames.join(' → ')}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-center space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No simulations completed yet. Run your first custom simulation to record real
                analytics here.
              </p>
              <button
                type="button"
                onClick={() => navigate('/simulator', { state: { mode: 'configure' } })}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Start Custom Simulation <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Learning &amp; Quiz Progress
            </h2>
            <button
              type="button"
              onClick={() => navigate('/quiz')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Open Practice Quiz
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Quiz Attempts</div>
              <div className="mt-1 text-lg font-bold font-mono text-slate-900 dark:text-white">
                {quizStats.attempts}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Best Score</div>
              <div className="mt-1 text-lg font-bold font-mono text-emerald-500">
                {quizStats.bestScorePct}%
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Mastered</div>
              <div className="mt-1 text-lg font-bold font-mono text-blue-500">
                {quizStats.masteredIds.length}/24
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>All dashboard metrics are read directly from your browser&apos;s LocalStorage.</span>
          </div>
        </div>
      </section>

      {/* Live Resource Availability Chart */}
      <AnalyticsPanel config={config} result={null} />

      {/* Visual Algorithm Flow Diagram */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 shadow-xs space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            How Banker&apos;s Algorithm Works (Execution Flow)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Every resource allocation follows this six-stage safety verification pipeline.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FLOW_STAGES.map((stage, idx) => (
            <div
              key={stage.title}
              className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-600/15 text-blue-600 dark:text-blue-400 font-mono text-xs font-bold">
                  {idx + 1}
                </span>
                {idx < FLOW_STAGES.length - 1 && (
                  <ArrowDown className="h-3.5 w-3.5 text-slate-400 lg:hidden" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {stage.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  {stage.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
