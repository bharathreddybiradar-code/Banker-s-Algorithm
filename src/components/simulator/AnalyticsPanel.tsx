import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { buildResourceAnalyticsData } from '../../algorithms/simulationEngine';
import {
  SafetySimulationResult,
  SimulationStepSnapshot,
  SystemConfig,
} from '../../algorithms/simulationTypes';

interface AnalyticsPanelProps {
  config: SystemConfig;
  result: SafetySimulationResult | null;
  snapshot?: SimulationStepSnapshot | null;
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ config, result, snapshot }) => {
  const data = buildResourceAnalyticsData(config, result, snapshot?.work);
  const completedCount = snapshot ? snapshot.safeSequence.length : result?.safeSequence.length ?? 0;
  const totalCount = config.processNames.length;
  const remainingCount = Math.max(0, totalCount - completedCount);
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Live Resource &amp; Execution Analytics
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time chart calculated directly from your matrices and current Work vector
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1">
            Completed: <span className="font-mono font-bold text-emerald-500">{completedCount}</span>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1">
            Remaining: <span className="font-mono font-bold text-amber-500">{remainingCount}</span>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1">
            Progress: <span className="font-mono font-bold text-blue-500">{progressPct}%</span>
          </div>
        </div>
      </div>

      {/* Completion Progress Bar */}
      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
            <XAxis dataKey="resource" tick={{ fontSize: 12, fill: '#94a3b8' }} />
            <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '0.75rem',
                color: '#f8fafc',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Bar dataKey="initialAvailable" name="Initial Available" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="currentWork" name="Current Work" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="allocated" name="Initial Allocated" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="total" name="Total Instances" fill="#64748b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
