import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Smartphone } from 'lucide-react';
import { PERMISSION_DEFINITIONS } from '@/data/permissions';
import { analyzePermissions } from '@/engines/permission/permissionEngine';
import { useAppStore } from '@/store/useAppStore';
import { PageHeader } from '@/components/common/PageHeader';
import { RiskGauge } from '@/components/common/RiskGauge';
import { cn } from '@/utils/cn';
import type { PermissionKey } from '@/types';

export function PermissionAnalyzerPage() {
  const expLang = useAppStore((s) => s.preferences.explanationLanguage);
  const [appName, setAppName] = useState('');
  const [purpose, setPurpose] = useState('Personal / Instant Loan Application');
  const [selected, setSelected] = useState<PermissionKey[]>(['CAMERA', 'LOCATION']);

  const toggle = (key: PermissionKey) => {
    setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const result = analyzePermissions(appName, purpose, selected);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module 14 · User-Provided Assessment"
        title="Loan App Permission Risk Analyzer"
        subtitle="Select the mobile permissions a loan app asks for to evaluate proportionality, privacy impact, and excessive-access risks."
      />

      {/* Honest PWA limitation disclosure */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-950">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
        <div>
          <strong>Manual Assessment Disclosure:</strong> A browser-based PWA cannot inspect installed Android apps on
          your phone. This module does <em>not</em> scan your device — it evaluates only the permissions you manually select.
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Selector */}
        <div className="panel-card space-y-4 p-5 sm:p-6 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-600">Loan App Name (Optional)</label>
              <input
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="e.g., QuickLoan Demo App"
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Stated App Purpose</label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="input-field mt-1"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelected(['CONTACTS', 'SMS', 'CALL_LOGS', 'STORAGE', 'ACCESSIBILITY'])}
              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              Preset: Predatory App Pattern
            </button>
            <button
              type="button"
              onClick={() => setSelected(['CAMERA', 'LOCATION', 'NOTIFICATIONS'])}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              Preset: Minimal KYC Pattern
            </button>
            <button type="button" onClick={() => setSelected([])} className="btn-ghost text-xs py-1">
              Clear All
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {PERMISSION_DEFINITIONS.map((def) => {
              const checked = selected.includes(def.key);
              return (
                <button
                  key={def.key}
                  type="button"
                  onClick={() => toggle(def.key)}
                  className={cn(
                    'flex items-start gap-2.5 rounded-xl border p-3 text-left transition',
                    checked
                      ? def.typicallyNeededForLoanApp
                        ? 'border-sky-400 bg-sky-50/70 ring-1 ring-sky-200'
                        : 'border-rose-400 bg-rose-50/70 ring-1 ring-rose-200'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    readOnly
                    className="mt-0.5 rounded border-slate-300 accent-royal-600"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-slate-900">{def.label[expLang]}</span>
                      <span
                        className={cn(
                          'shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase',
                          def.defaultRisk === 'CRITICAL'
                            ? 'bg-rose-100 text-rose-700'
                            : def.defaultRisk === 'HIGH'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        )}
                      >
                        {def.defaultRisk}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">{def.legitimateUseCase[expLang]}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Assessment panel */}
        <div className="panel-card space-y-5 p-5 sm:p-6 lg:col-span-5">
          <div className="flex flex-col items-center">
            <RiskGauge score={result.riskScore} level={result.riskLevel} label="Permission Risk" />
          </div>

          <div className="space-y-3">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-rose-700">
              <AlertTriangle className="h-4 w-4" />
              Excessive Permissions ({result.excessivePermissions.length})
            </h3>
            {result.excessivePermissions.length === 0 ? (
              <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
                No excessive permissions selected.
              </p>
            ) : (
              result.excessivePermissions.map((p) => (
                <div key={p.key} className="rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-xs">
                  <p className="font-bold text-slate-900">{p.label[expLang]}</p>
                  <p className="mt-1 text-slate-700">{p.privacyImpact[expLang]}</p>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Generally Proportionate ({result.proportionatePermissions.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {result.proportionatePermissions.length === 0 ? (
                <span className="text-xs text-slate-500">None selected</span>
              ) : (
                result.proportionatePermissions.map((p) => (
                  <span
                    key={p.key}
                    className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200"
                  >
                    {p.label.en}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 text-xs">
            <p className="flex items-center gap-1.5 font-bold text-indigo-900">
              <Smartphone className="h-3.5 w-3.5" /> Recommended Action
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700">
              {result.recommendations.map((r, i) => (
                <li key={i}>{r[expLang]}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
