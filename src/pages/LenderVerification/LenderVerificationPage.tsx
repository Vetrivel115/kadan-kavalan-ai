import { useState } from 'react';
import { AlertTriangle, BadgeCheck, Database, HelpCircle, Search, ShieldAlert } from 'lucide-react';
import { lookupLender } from '@/engines/lender/lenderEngine';
import { LENDER_REFERENCE_DATA, LENDER_REFERENCE_META } from '@/data/lenders';
import { useAppStore } from '@/store/useAppStore';
import { PageHeader } from '@/components/common/PageHeader';
import { cn } from '@/utils/cn';
import type { LenderLookupResult } from '@/types';

const QUICK_CHECKS = [
  'State Bank of India',
  'SBI Instant Cash Loan',
  'BajajFastLoan',
  'HDFC Bank',
  'HDFC-KYC Verify',
  'QuickRupee Demo Finance',
];

export function LenderVerificationPage() {
  const expLang = useAppStore((s) => s.preferences.explanationLanguage);
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<LenderLookupResult | null>(null);

  const runCheck = (val: string) => {
    setResult(lookupLender(val));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module 11 · Local Static Reference Snapshot"
        title="Legitimate Lender Verification"
        subtitle="Normalize and compare a lender name against our locally stored reference directory to spot lookalike impersonations."
      />

      {/* Transparent limitation banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
        <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <strong>Offline Static Reference — Not Real-Time RBI Verification:</strong>{' '}
          {LENDER_REFERENCE_META.disclaimer}
        </div>
      </div>

      {/* Search card */}
      <div className="panel-card space-y-4 p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter bank, NBFC, or app name (e.g., SBI, BajajFastLoan, HDFC Bank)..."
            className="input-field flex-1"
          />
          <button type="button" onClick={() => runCheck(query)} className="btn-primary shrink-0">
            <Search className="h-4 w-4" />
            Check Reference Data
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Quick tests:</span>
          {QUICK_CHECKS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setQuery(q);
                runCheck(q);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-royal-300 hover:bg-indigo-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Result card */}
      {result && (
        <div
          className={cn(
            'panel-card space-y-4 border p-6',
            result.status === 'MATCH FOUND IN REFERENCE DATA'
              ? 'border-emerald-200 bg-emerald-50/30'
              : result.status === 'POSSIBLE NAME IMPERSONATION'
              ? 'border-rose-200 bg-rose-50/40'
              : 'border-slate-200 bg-white'
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold ring-1 ring-slate-200">
              {result.status === 'MATCH FOUND IN REFERENCE DATA' ? (
                <BadgeCheck className="h-4 w-4 text-emerald-600" />
              ) : result.status === 'POSSIBLE NAME IMPERSONATION' ? (
                <ShieldAlert className="h-4 w-4 text-rose-600" />
              ) : result.status === 'NO MATCH FOUND' ? (
                <HelpCircle className="h-4 w-4 text-amber-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-slate-500" />
              )}
              {result.status}
            </span>
            {result.similarityScore !== undefined && (
              <span className="font-mono text-xs text-slate-600">
                Similarity: {Math.round(result.similarityScore * 100)}%
              </span>
            )}
          </div>

          <p className="text-sm leading-relaxed text-slate-800">{result.explanation[expLang]}</p>

          {result.matchedRecord && (
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="text-slate-500">Reference Entity</span>
                <p className="mt-0.5 font-bold text-slate-900">{result.matchedRecord.canonicalName}</p>
              </div>
              <div>
                <span className="text-slate-500">Category</span>
                <p className="mt-0.5 font-semibold text-slate-800">{result.matchedRecord.category}</p>
              </div>
              <div>
                <span className="text-slate-500">Official Reference Domain</span>
                <p className="mt-0.5 font-mono font-bold text-electric-700">{result.matchedRecord.officialDomain}</p>
              </div>
              <div>
                <span className="text-slate-500">Snapshot Updated</span>
                <p className="mt-0.5 font-mono text-slate-700">{result.matchedRecord.lastUpdated}</p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500">Verification Note</span>
                <p className="mt-0.5 text-slate-700">{result.matchedRecord.registrationNote}</p>
              </div>
            </div>
          )}

          <div className="rounded-xl bg-slate-100/80 p-3 text-[11px] text-slate-600">
            <strong>Source:</strong> {result.referenceSource} (Updated: {result.lastUpdated}).{' '}
            {LENDER_REFERENCE_META.officialVerificationGuidance}
          </div>
        </div>
      )}

      {/* Reference table preview */}
      <div className="panel-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">
            Local Reference Directory ({LENDER_REFERENCE_DATA.length} Major Institutions)
          </h2>
          <span className="text-[11px] font-medium text-slate-500">Updated {LENDER_REFERENCE_META.lastUpdated}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-2.5">Institution</th>
                <th className="px-5 py-2.5">Category</th>
                <th className="px-5 py-2.5">Reference Domain</th>
                <th className="px-5 py-2.5">Aliases</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {LENDER_REFERENCE_DATA.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-2.5 font-semibold text-slate-900">{rec.canonicalName}</td>
                  <td className="px-5 py-2.5 text-slate-600">{rec.category}</td>
                  <td className="px-5 py-2.5 font-mono text-electric-700">{rec.officialDomain}</td>
                  <td className="px-5 py-2.5 text-slate-500">{rec.aliases.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
