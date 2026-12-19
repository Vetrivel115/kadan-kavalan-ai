import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { AppPreferences, LearningProgress, ScanAnalysisResult, StoredReport } from '@/types';
import { RULESET_VERSION } from '@/engines/detection/rules';

interface KadanKavalanDB extends DBSchema {
  scans: {
    key: string;
    value: ScanAnalysisResult;
    indexes: { 'by-timestamp': string };
  };
  reports: {
    key: string;
    value: StoredReport;
  };
  kv: {
    key: string;
    value: unknown;
  };
}

const DB_NAME = 'kadan-kavalan-local-v1';
const DB_VERSION = 1;
const PREFS_LS_KEY = 'kadan-kavalan-ui-prefs';

export const DEFAULT_PREFERENCES: AppPreferences = {
  explanationLanguage: 'en',
  speechRate: 1,
  readOriginalMessageAllowed: false,
  autoMaskReports: true,
  demoModeEnabled: false,
  lastRuleUpdate: '2026-12-01',
  rulesetVersion: RULESET_VERSION,
};

export const DEFAULT_LEARNING_PROGRESS: LearningProgress = {
  completedScenarioIds: [],
  correctScenarioIds: [],
  totalAttempts: 0,
  streak: 0,
  lastUpdated: new Date().toISOString(),
};

let dbPromise: Promise<IDBPDatabase<KadanKavalanDB>> | null = null;

function canUseIdb(): boolean {
  return typeof indexedDB !== 'undefined';
}

async function getDb(): Promise<IDBPDatabase<KadanKavalanDB> | null> {
  if (!canUseIdb()) return null;
  if (!dbPromise) {
    dbPromise = openDB<KadanKavalanDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('scans')) {
          const store = db.createObjectStore('scans', { keyPath: 'scanId' });
          store.createIndex('by-timestamp', 'timestamp');
        }
        if (!db.objectStoreNames.contains('reports')) {
          db.createObjectStore('reports', { keyPath: 'reportId' });
        }
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv');
        }
      },
    });
  }
  return dbPromise;
}

export async function saveScan(scan: ScanAnalysisResult): Promise<void> {
  // Never store raw potential OTP/credential-heavy values unnecessarily in console
  const db = await getDb();
  if (!db) return;
  await db.put('scans', scan);
}

export async function loadScans(limit = 50): Promise<ScanAnalysisResult[]> {
  const db = await getDb();
  if (!db) return [];
  const all = await db.getAll('scans');
  all.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return all.slice(0, limit);
}

export async function deleteScan(scanId: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.delete('scans', scanId);
}

export async function clearScanHistory(): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.clear('scans');
}

export async function saveReport(report: StoredReport): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put('reports', report);
}

export async function loadReports(): Promise<StoredReport[]> {
  const db = await getDb();
  if (!db) return [];
  const all = await db.getAll('reports');
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveLearningProgress(progress: LearningProgress): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put('kv', progress, 'learningProgress');
}

export async function loadLearningProgress(): Promise<LearningProgress> {
  const db = await getDb();
  if (!db) return DEFAULT_LEARNING_PROGRESS;
  const saved = (await db.get('kv', 'learningProgress')) as LearningProgress | undefined;
  return saved ?? DEFAULT_LEARNING_PROGRESS;
}

export function loadPreferences(): AppPreferences {
  try {
    const raw = localStorage.getItem(PREFS_LS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: AppPreferences): void {
  try {
    localStorage.setItem(PREFS_LS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export async function getStorageInfo(): Promise<{
  scansCount: number;
  reportsCount: number;
  usageBytes: number | null;
  quotaBytes: number | null;
}> {
  const db = await getDb();
  const scansCount = db ? await db.count('scans') : 0;
  const reportsCount = db ? await db.count('reports') : 0;
  let usageBytes: number | null = null;
  let quotaBytes: number | null = null;
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      usageBytes = est.usage ?? null;
      quotaBytes = est.quota ?? null;
    } catch {
      // Ignore
    }
  }
  return { scansCount, reportsCount, usageBytes, quotaBytes };
}

export async function deleteAllLocalData(): Promise<void> {
  const db = await getDb();
  if (db) {
    await db.clear('scans');
    await db.clear('reports');
    await db.clear('kv');
  }
  try {
    localStorage.removeItem(PREFS_LS_KEY);
  } catch {
    // Ignore
  }
}
