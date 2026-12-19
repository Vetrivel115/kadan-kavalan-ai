import { create } from 'zustand';
import { loadLocalModel } from '@/engines/ml/mlEngine';
import { runHybridAnalysis, type AnalyzeOptions } from '@/engines/scoring/analysisPipeline';
import {
  clearScanHistory,
  DEFAULT_LEARNING_PROGRESS,
  deleteAllLocalData,
  deleteScan,
  loadLearningProgress,
  loadPreferences,
  loadReports,
  loadScans,
  saveLearningProgress,
  savePreferences,
  saveReport,
  saveScan,
} from '@/services/storageService';
import type {
  AppPreferences,
  ExplanationLanguage,
  LearningProgress,
  ModelArtifact,
  ScanAnalysisResult,
  StoredReport,
} from '@/types';

interface AppState {
  initialized: boolean;
  isOnline: boolean;
  model: ModelArtifact | null;
  modelStatus: 'loading' | 'ready' | 'unavailable';
  scans: ScanAnalysisResult[];
  reports: StoredReport[];
  latestScan: ScanAnalysisResult | null;
  pendingScannerText: string | null;
  learningProgress: LearningProgress;
  preferences: AppPreferences;

  initialize: () => Promise<void>;
  setOnline: (online: boolean) => void;
  setExplanationLanguage: (lang: ExplanationLanguage) => void;
  updatePreferences: (partial: Partial<AppPreferences>) => void;
  setPendingScannerText: (text: string | null) => void;
  analyzeMessage: (text: string, options?: AnalyzeOptions) => Promise<ScanAnalysisResult>;
  recordLearningAttempt: (scenarioId: string, isCorrect: boolean) => Promise<void>;
  resetLearningProgress: () => Promise<void>;
  addReport: (report: StoredReport) => Promise<void>;
  removeScan: (scanId: string) => Promise<void>;
  clearAllScans: () => Promise<void>;
  wipeAllData: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  model: null,
  modelStatus: 'loading',
  scans: [],
  reports: [],
  latestScan: null,
  pendingScannerText: null,
  learningProgress: DEFAULT_LEARNING_PROGRESS,
  preferences: loadPreferences(),

  initialize: async () => {
    if (get().initialized) return;

    const [scansRes, reportsRes, progressRes, modelRes] = await Promise.allSettled([
      loadScans(80),
      loadReports(),
      loadLearningProgress(),
      loadLocalModel(),
    ]);

    const scans = scansRes.status === 'fulfilled' ? scansRes.value : [];
    const reports = reportsRes.status === 'fulfilled' ? reportsRes.value : [];
    const learningProgress =
      progressRes.status === 'fulfilled' ? progressRes.value : DEFAULT_LEARNING_PROGRESS;
    const model = modelRes.status === 'fulfilled' ? modelRes.value : null;

    set({
      initialized: true,
      scans,
      reports,
      latestScan: scans[0] ?? null,
      learningProgress,
      model,
      modelStatus: model ? 'ready' : 'unavailable',
      preferences: loadPreferences(),
    });
  },

  setOnline: (online) => set({ isOnline: online }),

  setExplanationLanguage: (lang) => {
    const updated = { ...get().preferences, explanationLanguage: lang };
    savePreferences(updated);
    set({ preferences: updated });
  },

  updatePreferences: (partial) => {
    const updated = { ...get().preferences, ...partial };
    savePreferences(updated);
    set({ preferences: updated });
  },

  setPendingScannerText: (text) => set({ pendingScannerText: text }),

  analyzeMessage: async (text, options = {}) => {
    const explanationLanguage = options.explanationLanguage ?? get().preferences.explanationLanguage;
    const result = runHybridAnalysis(text, { ...options, explanationLanguage });
    await saveScan(result);
    set((state) => ({
      latestScan: result,
      scans: [result, ...state.scans.filter((s) => s.scanId !== result.scanId)].slice(0, 80),
    }));
    return result;
  },

  recordLearningAttempt: async (scenarioId, isCorrect) => {
    const cur = get().learningProgress;
    const completed = Array.from(new Set([...cur.completedScenarioIds, scenarioId]));
    const correct = isCorrect
      ? Array.from(new Set([...cur.correctScenarioIds, scenarioId]))
      : cur.correctScenarioIds;
    const next: LearningProgress = {
      completedScenarioIds: completed,
      correctScenarioIds: correct,
      totalAttempts: cur.totalAttempts + 1,
      streak: isCorrect ? cur.streak + 1 : 0,
      lastUpdated: new Date().toISOString(),
    };
    await saveLearningProgress(next);
    set({ learningProgress: next });
  },

  resetLearningProgress: async () => {
    const fresh: LearningProgress = {
      ...DEFAULT_LEARNING_PROGRESS,
      lastUpdated: new Date().toISOString(),
    };
    await saveLearningProgress(fresh);
    set({ learningProgress: fresh });
  },

  addReport: async (report) => {
    await saveReport(report);
    set((state) => ({ reports: [report, ...state.reports] }));
  },

  removeScan: async (scanId) => {
    await deleteScan(scanId);
    set((state) => ({
      scans: state.scans.filter((s) => s.scanId !== scanId),
      latestScan: state.latestScan?.scanId === scanId ? state.scans[1] ?? null : state.latestScan,
    }));
  },

  clearAllScans: async () => {
    await clearScanHistory();
    set({ scans: [], latestScan: null });
  },

  wipeAllData: async () => {
    await deleteAllLocalData();
    set({
      scans: [],
      reports: [],
      latestScan: null,
      learningProgress: { ...DEFAULT_LEARNING_PROGRESS, lastUpdated: new Date().toISOString() },
      preferences: loadPreferences(),
    });
  },
}));
