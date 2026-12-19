import { useState } from 'react';
import { AlertTriangle, Globe, Link2, Lock, ShieldCheck, ShieldOff } from 'lucide-react';
import { analyzeUrl } from '@/engines/url/urlEngine';
import { SYNTHETIC_LEGITIMATE_URLS, SYNTHETIC_SUSPICIOUS_URLS } from '@/data/samples';
import { useAppStore } from '@/store/useAppStore';
import { PageHeader } from '@/components/common/PageHeader';
import { RiskGauge } from '@/components/common/RiskGauge';
import type { UrlAnalysisResult } from '@/types';

export function LinkIntelligencePage() {
  const expLang = useAppStore((s) => s.preferences.explanationLanguage);
  const [urlInput, setUrlInput] = useState('');
  const [result, setResult] = useState<UrlAnalysisResult | null>(null);

  const runInspect = (val: string) => {
    if (!val.trim()) return;
    setResult(analyzeUrl(val.trim()));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module 02 · Safe Local Inspection"
        title="Suspicious Link Intelligence"
        subtitle="Inspect URL structure locally without opening, fetching, or executing anything from the destination website."
      />

      {/* Safety guarantee banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        <div>
          <strong>Zero-Navigation Protection Active:</strong> Submitted links are parsed purely as text strings on
          your device. Kadan Kavalan never follows redirects, downloads web pages, or verifies TLS live. Note that{' '}
          <strong>HTTPS does NOT prove a site is legitimate</strong>.
        </div>
      </div>

      {/* Input box */}
      <div className="panel-card p-5 sm:p-6">
        <label htmlFor="url-check-input" className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Paste URL to Inspect
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="url-check-input"
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="e.g., https://sbi-instant-loan-verify.xyz/apply?fee=999"
            className="input-field flex-1 font-mono"
          />
          <button
            type="button"
            onClick={() => runInspect(urlInput)}
            disabled={!urlInput.trim()}
            className="btn-primary shrink-0"
          >
            <Link2 className="h-4 w-4" />
            Inspect Safely
          </button>
        </div>

        {/* Synthetic samples */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-rose-700">
              <span className="badge-synthetic">Synthetic</span> 10 Suspicious URL Examples
            </p>
            <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
              {SYNTHETIC_SUSPICIOUS_URLS.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setUrlInput(u);
                    runInspect(u);
                  }}
                  className="block w-full truncate rounded-lg border border-rose-100 bg-rose-50/40 px-3 py-1.5 text-left font-mono text-[11px] text-rose-900 transition hover:bg-rose-100/70"
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <span className="badge-synthetic">Synthetic</span> 10 Reference Official-Style URLs
            </p>
            <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
              {SYNTHETIC_LEGITIMATE_URLS.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setUrlInput(u);
                    runInspect(u);
                  }}
                  className="block w-full truncate rounded-lg border border-emerald-100 bg-emerald-50/40 px-3 py-1.5 text-left font-mono text-[11px] text-emerald-900 transition hover:bg-emerald-100/70"
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="panel-card flex flex-col items-center justify-center p-6 lg:col-span-4">
            <RiskGauge score={result.riskScore} level={result.riskLevel} label="Structural Risk" />
            <div className="mt-4 w-full space-y-2 rounded-xl bg-slate-50 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Protocol</span>
                <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-900">
                  {result.hasHttps ? (
                    <Lock className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <ShieldOff className="h-3.5 w-3.5 text-amber-600" />
                  )}
                  {result.protocol.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">TLD</span>
                <code className="font-mono font-bold text-slate-900">{result.tld ? `.${result.tld}` : '—'}</code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">IP Host?</span>
                <strong className={result.isIpAddress ? 'text-rose-600' : 'text-slate-700'}>
                  {result.isIpAddress ? 'YES' : 'No'}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">URL Shortener?</span>
                <strong className={result.isShortener ? 'text-amber-700' : 'text-slate-700'}>
                  {result.isShortener ? 'YES' : 'No'}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Punycode / Unicode?</span>
                <strong className={result.hasPunycodeOrUnicode ? 'text-rose-600' : 'text-slate-700'}>
                  {result.hasPunycodeOrUnicode ? 'YES' : 'No'}
                </strong>
              </div>
            </div>
          </div>

          <div className="panel-card space-y-5 p-6 lg:col-span-8">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Globe className="h-4 w-4 text-electric-600" />
                Structural Decomposition
              </h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3 text-xs">
                  <span className="text-slate-500">Hostname (True Destination Host)</span>
                  <p className="mt-1 break-all font-mono font-bold text-slate-900">{result.hostname || '—'}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-xs">
                  <span className="text-slate-500">Subdomains</span>
                  <p className="mt-1 break-all font-mono font-semibold text-slate-800">
                    {result.subdomains.length > 0 ? result.subdomains.join(' . ') : 'None'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-xs">
                  <span className="text-slate-500">Path</span>
                  <p className="mt-1 break-all font-mono text-slate-800">{result.pathname || '/'}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-xs">
                  <span className="text-slate-500">Query String</span>
                  <p className="mt-1 break-all font-mono text-slate-800">{result.search || 'None'}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">Generated Structural Warnings ({result.flags.length})</h3>
              {result.flags.length === 0 ? (
                <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs text-emerald-900">
                  No structural anomalies were detected by offline inspection. Remember: structural cleanliness is not a
                  guarantee that a webpage is safe — verify ownership independently.
                </div>
              ) : (
                <div className="mt-2 space-y-2.5">
                  {result.flags.map((flag) => (
                    <div
                      key={flag.code}
                      className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-bold text-slate-900">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                          {flag.title[expLang]}
                        </span>
                        <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                          {flag.severity} · +{flag.weight}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-700">{flag.detail[expLang]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] text-slate-600">
              <strong className="text-slate-800">Inspection Limitations:</strong>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {result.limitations.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
