import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { validateSystemConfig } from '../algorithms/matrixValidation';
import { createDefaultConfig } from '../algorithms/simulationEngine';
import {
  RequestHistoryRecord,
  ResourceRequestEvaluation,
  SafetySimulationResult,
  SimulationHistoryRecord,
  SystemConfig,
  ValidationResult,
} from '../algorithms/simulationTypes';
import { PRESET_EXAMPLES } from '../data/presets';

export type ThemeMode = 'dark' | 'light';

export interface QuizStats {
  attempts: number;
  bestScorePct: number;
  totalAnswered: number;
  totalCorrect: number;
  masteredIds: string[];
}

const STORAGE_KEYS = {
  theme: 'bankerx_theme',
  activeConfig: 'bankerx_active_config',
  savedConfigs: 'bankerx_saved_configs',
  simHistory: 'bankerx_sim_history',
  requestHistory: 'bankerx_request_history',
  quizStats: 'bankerx_quiz_stats',
};

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors silently
  }
}

interface SimulatorContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  config: SystemConfig;
  setConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  validation: ValidationResult;
  loadPreset: (presetId: string) => void;
  resetToBlankCustom: (processes?: number, resources?: number) => void;
  savedConfigs: SystemConfig[];
  saveCurrentConfig: (customName?: string) => SystemConfig;
  loadSavedConfig: (id: string) => void;
  deleteSavedConfig: (id: string) => void;
  renameSavedConfig: (id: string, newName: string) => void;
  simHistory: SimulationHistoryRecord[];
  recordSimulationRun: (result: SafetySimulationResult) => void;
  deleteHistoryRecord: (id: string) => void;
  renameHistoryRecord: (id: string, newName: string) => void;
  clearAllHistory: () => void;
  requestHistory: RequestHistoryRecord[];
  recordRequestEvaluation: (evaluation: ResourceRequestEvaluation) => void;
  quizStats: QuizStats;
  updateQuizProgress: (score: number, total: number, correctIds: string[]) => void;
  resetAllLocalData: () => void;
  helpOpen: boolean;
  setHelpOpen: (open: boolean) => void;
}

const DEFAULT_QUIZ_STATS: QuizStats = {
  attempts: 0,
  bestScorePct: 0,
  totalAnswered: 0,
  totalCorrect: 0,
  masteredIds: [],
};

const SimulatorContext = createContext<SimulatorContextValue | null>(null);

export const SimulatorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const stored = safeReadStorage<ThemeMode>(STORAGE_KEYS.theme, 'dark');
    return stored === 'light' ? 'light' : 'dark';
  });

  const [config, setConfig] = useState<SystemConfig>(() => {
    const stored = safeReadStorage<SystemConfig | null>(STORAGE_KEYS.activeConfig, null);
    if (stored && Array.isArray(stored.processNames) && Array.isArray(stored.resourceNames)) {
      return stored;
    }
    return createDefaultConfig(3, 3);
  });

  const [savedConfigs, setSavedConfigs] = useState<SystemConfig[]>(() =>
    safeReadStorage<SystemConfig[]>(STORAGE_KEYS.savedConfigs, [])
  );

  const [simHistory, setSimHistory] = useState<SimulationHistoryRecord[]>(() =>
    safeReadStorage<SimulationHistoryRecord[]>(STORAGE_KEYS.simHistory, [])
  );

  const [requestHistory, setRequestHistory] = useState<RequestHistoryRecord[]>(() =>
    safeReadStorage<RequestHistoryRecord[]>(STORAGE_KEYS.requestHistory, [])
  );

  const [quizStats, setQuizStats] = useState<QuizStats>(() =>
    safeReadStorage<QuizStats>(STORAGE_KEYS.quizStats, DEFAULT_QUIZ_STATS)
  );

  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    safeWriteStorage(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.activeConfig, config);
  }, [config]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.savedConfigs, savedConfigs);
  }, [savedConfigs]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.simHistory, simHistory);
  }, [simHistory]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.requestHistory, requestHistory);
  }, [requestHistory]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.quizStats, quizStats);
  }, [quizStats]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const validation = useMemo(() => validateSystemConfig(config), [config]);

  const loadPreset = useCallback((presetId: string) => {
    const preset = PRESET_EXAMPLES.find((p) => p.id === presetId);
    if (!preset) return;
    setConfig({
      ...preset.config,
      processNames: [...preset.config.processNames],
      resourceNames: [...preset.config.resourceNames],
      allocation: preset.config.allocation.map((r) => [...r]),
      max: preset.config.max.map((r) => [...r]),
      available: [...preset.config.available],
      totalResources: preset.config.totalResources ? [...preset.config.totalResources] : undefined,
    });
  }, []);

  const resetToBlankCustom = useCallback((processes = 3, resources = 3) => {
    setConfig(createDefaultConfig(processes, resources));
  }, []);

  const saveCurrentConfig = useCallback(
    (customName?: string) => {
      const snapshot: SystemConfig = {
        ...config,
        id: `saved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: customName?.trim() || config.name.trim() || 'Untitled Configuration',
        processNames: [...config.processNames],
        resourceNames: [...config.resourceNames],
        allocation: config.allocation.map((r) => [...r]),
        max: config.max.map((r) => [...r]),
        available: [...config.available],
        totalResources: config.totalResources ? [...config.totalResources] : undefined,
      };
      setSavedConfigs((prev) => [snapshot, ...prev]);
      return snapshot;
    },
    [config]
  );

  const loadSavedConfig = useCallback(
    (id: string) => {
      const found = savedConfigs.find((c) => c.id === id);
      if (!found) return;
      setConfig({
        ...found,
        processNames: [...found.processNames],
        resourceNames: [...found.resourceNames],
        allocation: found.allocation.map((r) => [...r]),
        max: found.max.map((r) => [...r]),
        available: [...found.available],
        totalResources: found.totalResources ? [...found.totalResources] : undefined,
      });
    },
    [savedConfigs]
  );

  const deleteSavedConfig = useCallback((id: string) => {
    setSavedConfigs((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const renameSavedConfig = useCallback((id: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSavedConfigs((prev) => prev.map((c) => (c.id === id ? { ...c, name: trimmed } : c)));
  }, []);

  const recordSimulationRun = useCallback(
    (result: SafetySimulationResult) => {
      const record: SimulationHistoryRecord = {
        id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        name: config.name.trim() || 'Custom Simulation',
        processCount: config.processNames.length,
        resourceCount: config.resourceNames.length,
        isSafe: result.isSafe,
        safeSequenceNames: [...result.safeSequenceNames],
        config: {
          ...config,
          processNames: [...config.processNames],
          resourceNames: [...config.resourceNames],
          allocation: config.allocation.map((r) => [...r]),
          max: config.max.map((r) => [...r]),
          available: [...config.available],
          totalResources: config.totalResources ? [...config.totalResources] : undefined,
        },
      };
      setSimHistory((prev) => [record, ...prev]);
    },
    [config]
  );

  const deleteHistoryRecord = useCallback((id: string) => {
    setSimHistory((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const renameHistoryRecord = useCallback((id: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSimHistory((prev) => prev.map((r) => (r.id === id ? { ...r, name: trimmed } : r)));
  }, []);

  const clearAllHistory = useCallback(() => {
    setSimHistory([]);
    setRequestHistory([]);
  }, []);

  const recordRequestEvaluation = useCallback(
    (evaluation: ResourceRequestEvaluation) => {
      const record: RequestHistoryRecord = {
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        configName: config.name.trim() || 'Custom System',
        processName: evaluation.processName,
        request: [...evaluation.request],
        status: evaluation.status,
        title: evaluation.title,
      };
      setRequestHistory((prev) => [record, ...prev]);
    },
    [config.name]
  );

  const updateQuizProgress = useCallback((score: number, total: number, correctIds: string[]) => {
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    setQuizStats((prev) => {
      const merged = Array.from(new Set([...prev.masteredIds, ...correctIds]));
      return {
        attempts: prev.attempts + 1,
        bestScorePct: Math.max(prev.bestScorePct, pct),
        totalAnswered: prev.totalAnswered + total,
        totalCorrect: prev.totalCorrect + score,
        masteredIds: merged,
      };
    });
  }, []);

  const resetAllLocalData = useCallback(() => {
    Object.values(STORAGE_KEYS).forEach((k) => {
      if (k !== STORAGE_KEYS.theme) {
        localStorage.removeItem(k);
      }
    });
    setConfig(createDefaultConfig(3, 3));
    setSavedConfigs([]);
    setSimHistory([]);
    setRequestHistory([]);
    setQuizStats(DEFAULT_QUIZ_STATS);
  }, []);

  const value: SimulatorContextValue = {
    theme,
    toggleTheme,
    config,
    setConfig,
    validation,
    loadPreset,
    resetToBlankCustom,
    savedConfigs,
    saveCurrentConfig,
    loadSavedConfig,
    deleteSavedConfig,
    renameSavedConfig,
    simHistory,
    recordSimulationRun,
    deleteHistoryRecord,
    renameHistoryRecord,
    clearAllHistory,
    requestHistory,
    recordRequestEvaluation,
    quizStats,
    updateQuizProgress,
    resetAllLocalData,
    helpOpen,
    setHelpOpen,
  };

  return <SimulatorContext.Provider value={value}>{children}</SimulatorContext.Provider>;
};

export function useSimulator(): SimulatorContextValue {
  const ctx = useContext(SimulatorContext);
  if (!ctx) {
    throw new Error('useSimulator must be used within SimulatorProvider');
  }
  return ctx;
}
