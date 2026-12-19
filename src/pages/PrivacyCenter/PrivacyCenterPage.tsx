import { useEffect, useState } from 'react';
import { HardDrive, Lock, ShieldCheck, Trash2, Wifi, WifiOff } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getStorageInfo } from '@/services/storageService';
import { formatBytes } from '@/utils/cn';
import { PageHeader } from '@/components/common/PageHeader';
import { RiskBadge } from '@/components/common/RiskBadge';

export function PrivacyCenterPage() {
  const { isOnline, model, modelStatus, preferences, scans, removeScan, clearAllScans, wipeAllData } = useAppStore();
  const [storageInfo, setStorageInfo] = useState<{
    scansCount: number;
    reportsCount: number;
    usageBytes: number | null;
    quotaBytes: number | null;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const refreshStorage = async () => {
    setStorageInfo(await getStorageInfo());
  };

  useEffect(() => {
    void refreshStorage();
  }, [scans.length]);

  const handleClearHistory = async () => {
    await clearAllScans();
    await refreshStorage();
    setStatusMsg('Local scan history deleted.');
  };

  const handleWipeAll = async () => {
    await wipeAllData();
    await refreshStorage();
    setStatusMsg('All local application data (scans, reports, learning progress, preferences) has been wiped.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Modules 09 & 15 · Zero-Cloud Architecture"
        title="Privacy Protection & Offline Center"
        subtitle="Inspect on-device storage, connectivity status, model availability, and permanently delete your local history anytime."
      />

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          {statusMsg}
        </div>
      )}

      {/* Status grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="panel-card p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-4 w-4" /> Processing Mode
          </div>
          <p className="mt-2 text-lg font-extrabold text-slate-900">100% On-Device</p>
          <p className="mt-1 text-[11px] text-slate-500">Zero remote AI calls</p>
        </div>
        <div className="panel-card p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
            {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />} Network State
          </div>
          <p className="mt-2 text-lg font-extrabold text-slate-900">{isOnline ? 'ONLINE' : 'OFFLINE'}</p>
          <p className="mt-1 text-[11px] text-slate-500">Offline detection works disconnected</p>
        </div>
        <div className="panel-card p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-royal-700">
            <Lock className="h-4 w-4" /> Backend Dependency
          </div>
          <p className="mt-2 text-lg font-extrabold text-slate-900">NONE</p>
          <p className="mt-1 text-[11px] text-slate-500">Optional FastAPI not used by core</p>
        </div>
        <div className="panel-card p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <HardDrive className="h-4 w-4" /> Local Storage
          </div>
          <p className="mt-2 text-lg font-extrabold text-slate-900">
            {storageInfo?.usageBytes !== null && storageInfo?.usageBytes !== undefined
              ? formatBytes(storageInfo.usageBytes)
              : 'IndexedDB'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {storageInfo?.scansCount ?? 0} scans · {storageInfo?.reportsCount ?? 0} reports
          </p>
        </div>
      </div>

      {/* Privacy guarantees & version table */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="panel-card space-y-3 p-6 lg:col-span-6">
          <h2 className="text-base font-bold text-slate-900">Enforced Privacy Guarantees</h2>
          <ul className="space-y-2 text-xs text-slate-700">
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              No telemetry, analytics, or crash payloads containing message text or screenshots.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              No automatic cloud sync when internet connectivity returns.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              Strict Content-Security-Policy blocks outbound script execution and remote telemetry.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              Submitted URLs are never opened, fetched, or preloaded.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              Explicit user confirmation required before copying redacted Family Safety Alerts.
            </li>
          </ul>
        </div>

        <div className="panel-card space-y-3 p-6 lg:col-span-6">
          <h2 className="text-base font-bold text-slate-900">Offline Engine & Model Status</h2>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-slate-600">Detection Ruleset Version</span>
              <span className="font-mono font-bold text-slate-900">{preferences.rulesetVersion}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-slate-600">Last Ruleset Snapshot Update</span>
              <span className="font-mono font-semibold text-slate-800">{preferences.lastRuleUpdate}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-slate-600">Local ML Model Availability</span>
              <span className="font-bold text-emerald-700">
                {modelStatus === 'ready' ? `AVAILABLE (${model?.modelVersion})` : 'Rules-Only Fallback'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-3">
            <button
              type="button"
              onClick={() => void handleClearHistory()}
              disabled={scans.length === 0}
              className="btn-secondary text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Scan History
            </button>
            <button
              type="button"
              onClick={() => void handleWipeAll()}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete All Local Data
            </button>
          </div>
        </div>
      </div>

      {/* Stored scan items */}
      <div className="panel-card p-5 sm:p-6">
        <h2 className="text-base font-bold text-slate-900">Stored Scan History ({scans.length})</h2>
        {scans.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">No scans stored locally.</p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {scans.map((s) => (
              <div key={s.scanId} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-600">{s.scanId}</span>
                    <RiskBadge level={s.riskLevel} />
                    <span className="text-[11px] text-slate-500">{new Date(s.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-700">{s.originalText}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void removeScan(s.scanId)}
                  className="btn-ghost shrink-0 text-xs text-rose-600 hover:bg-rose-50"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
