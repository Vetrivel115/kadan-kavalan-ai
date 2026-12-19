import { useRef, useState } from 'react';
import { AlertTriangle, Calculator, FileUp, Info } from 'lucide-react';
import { analyzeLoanTerms } from '@/engines/loan/loanEngine';
import { SYNTHETIC_LOAN_OFFERS } from '@/data/samples';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrencyInr, validateTextDocFile } from '@/utils/cn';
import { PageHeader } from '@/components/common/PageHeader';
import { RiskGauge } from '@/components/common/RiskGauge';
import type { LoanAnalysisResult, LoanTermsInput } from '@/types';

export function LoanAnalyzerPage() {
  const expLang = useAppStore((s) => s.preferences.explanationLanguage);
  const fileRef = useRef<HTMLInputElement>(null);

  const [offerText, setOfferText] = useState('');
  const [form, setForm] = useState<LoanTermsInput>({
    principalAmount: undefined,
    annualInterestRate: undefined,
    tenureMonths: undefined,
    processingFeeAmount: undefined,
    statedEmi: undefined,
    upfrontPaymentRequested: undefined,
    additionalCharges: undefined,
    latePaymentPenalty: '',
  });
  const [docError, setDocError] = useState<string | null>(null);
  const [result, setResult] = useState<LoanAnalysisResult | null>(null);

  const handleAnalyze = (customText?: string, customForm?: LoanTermsInput) => {
    const res = analyzeLoanTerms({
      ...(customForm ?? form),
      rawOfferText: customText !== undefined ? customText : offerText,
    });
    setResult(res);
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const err = validateTextDocFile(file);
    if (err) {
      setDocError(err);
      return;
    }
    setDocError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '').slice(0, 12000);
      setOfferText(content);
      handleAnalyze(content, {});
    };
    reader.readAsText(file);
  };

  const setNum = (key: keyof LoanTermsInput, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val === '' ? undefined : Number(val) }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module 12 · Financial Transparency Engine"
        title="AI Loan Terms Analyzer"
        subtitle="Paste loan offer text, upload a TXT/JSON offer document, or enter figures manually to inspect disclosures and calculate true repayment costs."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Input */}
        <div className="panel-card space-y-5 p-5 sm:p-6 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="loan-offer-text" className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Paste Loan Offer Text
              </label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-royal-600 hover:underline"
              >
                <FileUp className="h-3.5 w-3.5" /> Upload .txt/.json
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.md,.json,.csv,text/plain"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
            </div>
            <textarea
              id="loan-offer-text"
              rows={4}
              value={offerText}
              onChange={(e) => setOfferText(e.target.value)}
              placeholder="Paste loan sanction / offer terms here..."
              className="input-field mt-2"
            />
            {docError && <p className="mt-1 text-xs text-rose-600">{docError}</p>}
          </div>

          {/* Manual calculator inputs */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">
              Or Enter Loan Figures Manually (Overrides Extraction)
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[11px] font-medium text-slate-600">Loan Amount (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.principalAmount ?? ''}
                  onChange={(e) => setNum('principalAmount', e.target.value)}
                  placeholder="200000"
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-600">Annual Interest Rate (%)</label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={form.annualInterestRate ?? ''}
                  onChange={(e) => setNum('annualInterestRate', e.target.value)}
                  placeholder="11.5"
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-600">Tenure (Months)</label>
                <input
                  type="number"
                  min={1}
                  value={form.tenureMonths ?? ''}
                  onChange={(e) => setNum('tenureMonths', e.target.value)}
                  placeholder="24"
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-600">Processing Fee (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.processingFeeAmount ?? ''}
                  onChange={(e) => setNum('processingFeeAmount', e.target.value)}
                  placeholder="2000"
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-600">Stated Monthly EMI (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.statedEmi ?? ''}
                  onChange={(e) => setNum('statedEmi', e.target.value)}
                  placeholder="9368"
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-600">Upfront Fee Demanded (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.upfrontPaymentRequested ?? ''}
                  onChange={(e) => setNum('upfrontPaymentRequested', e.target.value)}
                  placeholder="0"
                  className="input-field mt-1"
                />
              </div>
            </div>
          </div>

          <button type="button" onClick={() => handleAnalyze()} className="btn-primary w-full">
            <Calculator className="h-4 w-4" />
            Analyze Terms & Calculate EMI
          </button>

          {/* 10 Synthetic loan offers */}
          <div className="border-t border-slate-100 pt-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
              <span className="badge-synthetic">Synthetic</span> 10 Sample Loan Offers
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SYNTHETIC_LOAN_OFFERS.map((offer) => (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => {
                    setOfferText(offer.text);
                    setForm({});
                    handleAnalyze(offer.text, {});
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-royal-300 hover:bg-indigo-50"
                >
                  {offer.id}: {offer.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="panel-card space-y-5 p-5 sm:p-6 lg:col-span-6">
          {!result ? (
            <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
              <Calculator className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-600">
                Enter loan figures or pick one of the 10 synthetic offers to calculate EMI and spot hidden warnings.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center justify-around gap-4 rounded-2xl bg-slate-50/80 p-4 sm:flex-row">
                <RiskGauge score={result.riskScore} level={result.riskLevel} label="Term Warning Score" />
                <div className="space-y-1 text-xs text-slate-600">
                  <p>
                    Fields extracted: <strong>{result.extractedFieldsCount}</strong>
                  </p>
                  <p>
                    Lender: <strong>{result.extracted.lenderName || 'Not specified'}</strong>
                  </p>
                  <p>
                    Late penalty: <strong>{result.extracted.latePaymentPenalty || 'Missing disclosure'}</strong>
                  </p>
                </div>
              </div>

              {result.calculation && (
                <div>
                  <h3 className="mb-2 text-sm font-bold text-slate-900">Calculated Cost Breakdown</h3>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
                      <p className="text-[11px] font-medium text-indigo-700">Estimated Monthly EMI</p>
                      <p className="mt-0.5 text-xl font-extrabold tabular-nums text-navy-900">
                        {formatCurrencyInr(result.calculation.monthlyEmi)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <p className="text-[11px] font-medium text-slate-500">Total Interest Payable</p>
                      <p className="mt-0.5 text-xl font-extrabold tabular-nums text-slate-900">
                        {formatCurrencyInr(result.calculation.totalInterest)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <p className="text-[11px] font-medium text-slate-500">Total Disclosed Charges</p>
                      <p className="mt-0.5 text-lg font-bold tabular-nums text-amber-700">
                        {formatCurrencyInr(result.calculation.totalDisclosedCharges)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <p className="text-[11px] font-medium text-slate-500">Total Repayment (P + I)</p>
                      <p className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                        {formatCurrencyInr(result.calculation.totalRepayment)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] text-slate-500">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {result.calculation.assumptions.join(' ')}
                  </p>
                </div>
              )}

              <div>
                <h3 className="mb-2 text-sm font-bold text-slate-900">
                  Disclosure & Consistency Findings ({result.findings.length})
                </h3>
                {result.findings.length === 0 ? (
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs text-emerald-900">
                    No disclosure gaps or contradictions flagged in the supplied figures.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {result.findings.map((f) => (
                      <div key={f.id} className="rounded-xl border border-amber-200 bg-amber-50/40 p-3 text-xs">
                        <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                          <span className="flex items-center gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                            {f.title[expLang]}
                          </span>
                          <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] ring-1 ring-slate-200">
                            {f.severity}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-700">{f.detail[expLang]}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
                <strong>Important Distinction:</strong>{' '}
                {result.limitations.join(' ')}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
