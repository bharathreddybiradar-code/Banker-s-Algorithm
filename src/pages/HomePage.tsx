import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Cpu,
  FileSpreadsheet,
  Info,
  Layers,
  Play,
  ShieldCheck,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { calculateNeedMatrix, calculateTotalAllocated } from '../algorithms/matrixValidation';
import { SAMPLE_CONFIG } from '../data/sampleData';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  const chartData = useMemo(() => {
    const allocatedTotals = calculateTotalAllocated(
      SAMPLE_CONFIG.allocation,
      SAMPLE_CONFIG.resourceNames.length
    );
    const needMatrix = calculateNeedMatrix(SAMPLE_CONFIG.allocation, SAMPLE_CONFIG.max);
    return SAMPLE_CONFIG.resourceNames.map((res, j) => {
      const totalNeed = needMatrix.reduce((acc, row) => acc + row[j], 0);
      return {
        resource: `Resource ${res}`,
        allocated: allocatedTotals[j],
        available: SAMPLE_CONFIG.available[j],
        totalNeed,
      };
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          BankerSim
        </h1>
        <p className="text-sm font-medium text-blue-600">
          &ldquo;Understand Deadlock Avoidance Step by Step&rdquo;
        </p>
        <p className="text-sm text-slate-500 max-w-2xl pt-0.5">
          Explore how operating systems allocate resources safely using Banker&apos;s Algorithm.
        </p>
      </div>

      {/* Top Row: 4 Crisp Module Cards (matching inspiration top row) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Featured Royal-Blue Card */}
        <div className="rounded-2xl border-2 border-[#0A36FF] bg-white shadow-xs overflow-hidden flex flex-col justify-between">
          <div className="p-5 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A36FF] text-white">
              <Play className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Interactive Simulation</h2>
              <p className="text-xs text-slate-500 mt-1">
                Enter processes, resources &amp; run Banker&apos;s Safety Algorithm
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/simulation')}
            className="flex w-full items-center justify-between bg-[#0A36FF] px-5 py-3 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <span>Open Simulator</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Card 2 */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors">
          <div className="p-5 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Standard 5×3 Example</h2>
              <p className="text-xs text-slate-500 mt-1">
                5 Processes (P0–P4) &amp; 3 Resources (A, B, C)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/simulation', { state: { action: 'load-sample' } })}
            className="flex w-full items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <span>Try Sample Data</span>
            <Info className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>

        {/* Card 3 */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors">
          <div className="p-5 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Need Matrix Formula</h2>
              <p className="text-xs text-slate-500 mt-1">
                Need = Maximum − Allocation (e.g. 7 − 0 = 7)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/simulation', { state: { action: 'calculate-need' } })}
            className="flex w-full items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <span>Calculate Need</span>
            <Info className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>

        {/* Card 4 */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors">
          <div className="p-5 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-100">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">5-Step Guide</h2>
              <p className="text-xs text-slate-500 mt-1">
                Deadlock, Safe State, Unsafe State &amp; Safe Sequence
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/how-it-works')}
            className="flex w-full items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <span>How It Works</span>
            <Info className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>
      </section>

      {/* Bottom Split: Chart Card (Left) + 2x2 Tile Grid & Primary Button (Right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Resource Distribution Curve / Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Sample Resource Distribution
              </h2>
              <p className="text-xs text-slate-500">
                Allocated vs. Available vs. Remaining Need (Standard 5×3 Example)
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              Safe Sequence: P1 → P3 → P4 → P0 → P2
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="resource"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#0f172a',
                  }}
                />
                <Bar
                  dataKey="allocated"
                  name="Allocated"
                  fill="#0A36FF"
                  radius={[8, 8, 0, 0]}
                  barSize={32}
                />
                <Bar
                  dataKey="available"
                  name="Available"
                  fill="#06B6D4"
                  radius={[8, 8, 0, 0]}
                  barSize={32}
                />
                <Line
                  type="monotone"
                  dataKey="totalNeed"
                  name="Total Remaining Need"
                  stroke="#1D4ED8"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#1D4ED8', strokeWidth: 2, stroke: '#ffffff' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: 2x2 Clean Tiles + Full-Width Royal-Blue CTA */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-2 gap-4 flex-1">
            <button
              type="button"
              onClick={() => navigate('/simulation', { state: { action: 'focus-processes' } })}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition-colors flex flex-col items-center justify-center gap-2 text-center"
            >
              <Cpu className="h-5 w-5 text-slate-600" />
              <span className="text-xs font-semibold text-slate-800">5 Processes</span>
              <span className="text-[11px] text-slate-400">Dynamic P0–P19</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/simulation', { state: { action: 'focus-resources' } })}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition-colors flex flex-col items-center justify-center gap-2 text-center"
            >
              <Layers className="h-5 w-5 text-slate-600" />
              <span className="text-xs font-semibold text-slate-800">3 Resource Types</span>
              <span className="text-[11px] text-slate-400">Dynamic A–J</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/simulation', { state: { action: 'start-simulation' } })}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition-colors flex flex-col items-center justify-center gap-2 text-center"
            >
              <ShieldCheck className="h-5 w-5 text-slate-600" />
              <span className="text-xs font-semibold text-slate-800">Safety Check</span>
              <span className="text-[11px] text-slate-400">Need &lt;= Work</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/how-it-works')}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition-colors flex flex-col items-center justify-center gap-2 text-center"
            >
              <CheckCircle2 className="h-5 w-5 text-slate-600" />
              <span className="text-xs font-semibold text-slate-800">Step-by-Step</span>
              <span className="text-[11px] text-slate-400">Beginner Guide</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate('/simulation', { state: { action: 'start-simulation' } })}
            className="w-full rounded-2xl bg-[#0A36FF] px-6 py-4 text-sm font-bold text-white shadow-xs hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <Play className="h-4 w-4" />
            Start Simulation Now
          </button>
        </div>
      </section>
    </div>
  );
};
