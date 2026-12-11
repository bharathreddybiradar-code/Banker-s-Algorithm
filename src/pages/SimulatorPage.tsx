import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Edit3,
  FlaskConical,
  Layers,
  Play,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { ConfigBuilder } from '../components/simulator/ConfigBuilder';
import { SimulationRunner } from '../components/simulator/SimulationRunner';
import { useSimulator } from '../context/SimulatorContext';
import { PRESET_EXAMPLES } from '../data/presets';

type SimulatorMode = 'entry' | 'configure' | 'run';

export const SimulatorPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { config, validation, loadPreset, resetToBlankCustom } = useSimulator();

  const stateMode = (location.state as { mode?: SimulatorMode } | null)?.mode;
  const [mode, setMode] = useState<SimulatorMode>(stateMode ?? 'entry');

  useEffect(() => {
    if (stateMode) {
      setMode(stateMode);
    }
  }, [stateMode]);

  const handleStartCustom = () => {
    resetToBlankCustom(3, 3);
    setMode('configure');
  };

  const handleContinueEditing = () => {
    setMode('configure');
  };

  const handleLoadExample = (presetId: string, category: string) => {
    loadPreset(presetId);
    if (category === 'request_granted' || category === 'request_denied') {
      const preset = PRESET_EXAMPLES.find((p) => p.id === presetId);
      navigate('/request', { state: { sampleRequest: preset?.sampleRequest } });
      return;
    }
    setMode('configure');
  };

  if (mode === 'configure') {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Custom Scenario Builder
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Define your processes, resource types, Allocation, Maximum Demand, and Available/Total
              vectors.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMode('entry')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white self-start sm:self-auto"
          >
            ← Back to Simulator Options
          </button>
        </div>

        <ConfigBuilder onRunSimulation={() => setMode('run')} />
      </div>
    );
  }

  if (mode === 'run') {
    return (
      <SimulationRunner
        onEditConfig={() => setMode('configure')}
        onExitToEntry={() => setMode('entry')}
      />
    );
  }

  // Entry Page: Primary Option (Create My Own Simulation) + Secondary Option (Preset Examples)
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Interactive Simulator
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Build your own custom operating system resource scenario or optionally load a classic
          textbook example.
        </p>
      </div>

      {/* PRIMARY OPTION: Create My Own Simulation */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-blue-500/40 bg-gradient-to-br from-blue-600/10 via-white to-violet-600/10 dark:from-blue-600/15 dark:via-[#0D1424] dark:to-violet-600/15 p-6 sm:p-8 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-600/15 border border-blue-500/30 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
              <Sparkles className="h-3.5 w-3.5" />
              Primary Mode · Custom Laboratory
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Create My Own Simulation
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Configure your own processes (1–20), resource types (1–10), custom names, Allocation
              and Maximum Demand matrices, and Available or Total resource vectors. Watch every{' '}
              <code className="font-mono text-blue-500">Need &lt;= Work</code> evaluation step by
              step.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleStartCustom}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-violet-500 transition-all"
              >
                <Play className="h-4 w-4" />
                Start Custom Simulation
              </button>

              <button
                type="button"
                onClick={handleContinueEditing}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Edit3 className="h-4 w-4 text-blue-500" />
                Edit Current Config ({config.processNames.length}P × {config.resourceNames.length}R)
              </button>

              {validation.valid && (
                <button
                  type="button"
                  onClick={() => setMode('run')}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                >
                  Run Current Config
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Custom Simulation Illustration Card */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/80 p-4 space-y-3 shadow-md">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Sliders className="h-3.5 w-3.5 text-blue-500" /> Matrix Builder Preview
                </span>
                <span className="font-mono text-emerald-500">Need = Max − Alloc</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 font-mono text-[11px] text-center">
                <div className="rounded-md bg-slate-100 dark:bg-slate-900 py-1.5 font-bold">P0</div>
                <div className="rounded-md bg-blue-500/15 text-blue-500 py-1.5">Alloc</div>
                <div className="rounded-md bg-violet-500/15 text-violet-500 py-1.5">Max</div>
                <div className="rounded-md bg-emerald-500/15 text-emerald-500 py-1.5">Need</div>
                <div className="rounded-md bg-slate-100 dark:bg-slate-900 py-1.5">P1</div>
                <div className="rounded-md bg-slate-100 dark:bg-slate-900 py-1.5">2 0 0</div>
                <div className="rounded-md bg-slate-100 dark:bg-slate-900 py-1.5">3 2 2</div>
                <div className="rounded-md bg-emerald-500/10 text-emerald-500 py-1.5">1 2 2</div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-800">
                <span className="flex items-center gap-1">
                  <Cpu className="h-3 w-3 text-violet-500" /> Dynamic Dimensions
                </span>
                <span className="flex items-center gap-1">
                  <Layers className="h-3 w-3 text-cyan-500" /> Live Validation
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECONDARY OPTION: Optional Preset Examples */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4.5 w-4.5 text-slate-400" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Preset Examples (Optional)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Explore predefined examples to understand how the algorithm works. You can edit any
                loaded example freely.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRESET_EXAMPLES.map((preset) => (
            <div
              key={preset.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {preset.title}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      preset.category === 'safe' || preset.category === 'request_granted'
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-red-500/15 text-red-500'
                    }`}
                  >
                    {preset.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {preset.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>{preset.config.processNames.length} Processes</span>
                  <span>·</span>
                  <span>{preset.config.resourceNames.length} Resources</span>
                  <span>·</span>
                  <span>Avail: [{preset.config.available.join(', ')}]</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleLoadExample(preset.id, preset.category)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Load Example
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
