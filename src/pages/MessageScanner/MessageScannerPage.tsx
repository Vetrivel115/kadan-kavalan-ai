import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ClipboardPaste,
  Cpu,
  FileDown,
  HelpCircle,
  Info,
  Link2,
  PhoneCall,
  ScanSearch,
  Share2,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { SAMPLE_MESSAGES } from '@/data/samples';
import { LANGUAGE_ADAPTERS } from '@/engines/language/languageEngine';
import { buildFamilySafetyAlert, buildReportFromScan, exportReportAsJson, exportReportAsPdf } from '@/services/reportService';
import { PageHeader } from '@/components/common/PageHeader';
import { RiskGauge } from '@/components/common/RiskGauge';
import { HighlightedText } from '@/components/common/HighlightedText';
import { VoiceControls } from '@/components/common/VoiceControls';
import { RiskBadge } from '@/components/common/RiskBadge';
import { cn } from '@/utils/cn';
import type { ExplanationLanguage, ScanAnalysisResult } from '@/types';

export function MessageScannerPage() {
  const {
    preferences,
    setExplanationLanguage,
    updatePreferences,
    analyzeMessage,
    pendingScannerText,
    setPendingScannerText,
    addReport,
  } = useAppStore();

  const [inputText, setInputText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ScanAnalysisResult | null>(null);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertConsent, setAlertConsent] = useState(false);
  const [copiedAlert, setCopiedAlert] = useState(false);

  const expLang: ExplanationLanguage = preferences.explanationLanguage;

  // Handle text routed from Dashboard quick-scan, OCR, or Demo Mode
  useEffect(() => {
    if (pendingScannerText) {
      setInputText(pendingScannerText);
      setPendingScannerText(null);
      void runScan(pendingScannerText, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingScannerText]);

  const runScan = async (textToScan: string, isDemo = false) => {
    const cleaned = textToScan.trim();
    if (!cleaned) return;
    setAnalyzing(true);
    // Tiny visual yield so progress indicator renders cleanly while local analysis finishes in <5ms
    await new Promise((r) => setTimeout(r, 120));
    const res = await analyzeMessage(cleaned, {
      inputType: isDemo ? 'DEMO' : 'SMS',
      explanationLanguage: expLang,
      isSyntheticDemo: isDemo,
    });
    setResult(res);
    setAnalyzing(false);
  };

  const handlePaste = async () => {
    setPasteNotice(null);
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setInputText(clip);
        setPasteNotice('Pasted from clipboard locally.');
      } else {
        setPasteNotice('Clipboard is empty.');
      }
    } catch {
      setPasteNotice('Clipboard permission blocked by browser. Use Ctrl+V / long-press Paste inside the box.');
    }
  };

  const handleSavePdf = async () => {
    if (!result) return;
    const report = buildReportFromScan(result, preferences.autoMaskReports);
    await addReport(report);
    exportReportAsPdf(report);
  };

  const handleSaveJson = async () => {
    if (!result) return;
    const report = buildReportFromScan(result, preferences.autoMaskReports);
    await addReport(report);
    exportReportAsJson(report);
  };

  // Speech text reads ONLY the explanation & recommendations by default (privacy-first)
  const speechText = useMemo(() => {
    if (!result) return '';
    const parts = [result.summary[expLang]];
    const negs = result.indicators.filter((i) => !i.isPositiveSignal).slice(0, 3);
    for (const n of negs) {
      parts.push(`${n.title[expLang]}. ${n.explanation[expLang]}`);
    }
    if (result.recommendations.length > 0) {
      parts.push(result.recommendations[0].detail[expLang]);
    }
    return parts.join(' ');
  }, [result, expLang]);

  const familyAlertText = useMemo(() => (result ? buildFamilySafetyAlert(result) : ''), [result]);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Modules 01 · 03 · 04 · 05 · 07 · 08"
        title="Smart Message Scanner"
        subtitle="Paste any SMS or WhatsApp loan message in Tamil, English, or Tanglish. Analysis runs 100% on your device with explainable highlights."
        actions={
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold shadow-sm">
            <button
              type="button"
              onClick={() => setExplanationLanguage('en')}
              className={cn(
                'rounded-lg px-3 py-1.5 transition',
                expLang === 'en' ? 'bg-royal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              Explain in English
            </button>
            <button
              type="button"
              onClick={() => setExplanationLanguage('ta')}
              className={cn(
                'rounded-lg px-3 py-1.5 transition',
                expLang === 'ta' ? 'bg-royal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              தமிழில் விளக்கம்
            </button>
          </div>
        }
      />

      {/* Input card */}
      <div className="panel-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span>Input auto-detected (supports Tamil, English, Tanglish & Mixed)</span>
          </div>
          <span className="font-mono text-xs text-slate-400">{inputText.length} / 4000 chars</span>
        </div>

        <textarea
          rows={5}
          maxLength={4000}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste or type an SMS / WhatsApp loan message here (never uploaded anywhere)..."
          className="input-field mt-2 resize-y text-[15px] leading-relaxed"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void runScan(inputText)}
            disabled={analyzing || !inputText.trim()}
            className="btn-primary"
          >
            <ScanSearch className="h-4 w-4" />
            {analyzing ? 'Analyzing Locally...' : 'Analyze Message'}
          </button>
          <button type="button" onClick={() => void handlePaste()} className="btn-secondary">
            <ClipboardPaste className="h-4 w-4" />
            Paste
          </button>
          <button
            type="button"
            onClick={() => {
              setInputText('');
              setResult(null);
              setPasteNotice(null);
            }}
            className="btn-ghost"
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </button>
          {pasteNotice && <span className="text-xs text-slate-500">{pasteNotice}</span>}
        </div>

        {/* One-click sample library */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-2 flex items-center gap-2">
            <span className="badge-synthetic">Synthetic Sample Library</span>
            <span className="text-xs text-slate-500">Click any fictional scenario to inspect instantly</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_MESSAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setInputText(s.text);
                  void runScan(s.text, true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-royal-300 hover:bg-indigo-50"
              >
                <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-royal-700 ring-1 ring-slate-200">
                  {s.languageTag}
                </span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Analysis results */}
      {result && (
        <div className="space-y-6">
          {/* Summary + Risk Gauge */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="panel-card flex flex-col items-center justify-center p-6 lg:col-span-4">
              <RiskGauge
                score={result.riskScore}
                level={result.riskLevel}
                uncertaintyScore={result.uncertaintyScore}
              />
              <div className="mt-4 w-full space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Detected Input Language:</span>
                  <strong className="uppercase text-slate-900">
                    {result.detectedLanguage} ({Math.round(result.languageConfidence * 100)}%)
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Rule + URL Score:</span>
                  <strong className="text-slate-900">{result.ruleScore}/100</strong>
                </div>
                <div className="flex justify-between">
                  <span>Local ML Probability:</span>
                  <strong className="text-slate-900">
                    {result.mlPrediction.available
                      ? `${(result.mlPrediction.probabilitySuspicious * 100).toFixed(1)}%`
                      : 'Unavailable'}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>On-device Latency:</span>
                  <strong className="font-mono text-emerald-700">{result.inferenceLatencyMs} ms</strong>
                </div>
              </div>
            </div>

            <div className="panel-card space-y-4 p-6 lg:col-span-8">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">{result.scanId}</span>
                    {result.isSyntheticDemo && <span className="badge-synthetic">Simulation</span>}
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      ON_DEVICE_LOCAL
                    </span>
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">{result.summary[expLang]}</h2>
                </div>
              </div>

              {result.uncertaintyReason && (
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs text-slate-700">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                  <p>{result.uncertaintyReason[expLang]}</p>
                </div>
              )}

              {/* Voice playback */}
              <VoiceControls
                text={speechText}
                language={expLang}
                rate={preferences.speechRate}
                onRateChange={(r) => updatePreferences({ speechRate: r })}
              />

              {/* Highlighted original message */}
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Original Message with Evidence Highlighting (Preserved)
                </h3>
                <HighlightedText originalText={result.originalText} highlights={result.highlights} />
              </div>

              {/* Action buttons: PDF / JSON / Family Alert */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button type="button" onClick={() => void handleSavePdf()} className="btn-secondary text-xs py-2">
                  <FileDown className="h-3.5 w-3.5" />
                  Export PDF Report (Masked)
                </button>
                <button type="button" onClick={() => void handleSaveJson()} className="btn-secondary text-xs py-2">
                  <FileDown className="h-3.5 w-3.5" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAlertConsent(false);
                    setCopiedAlert(false);
                    setAlertModalOpen(true);
                  }}
                  className="btn-secondary text-xs py-2"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Family Safety Alert
                </button>
              </div>
            </div>
          </div>

          {/* Detailed Explainable Indicators */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="panel-card p-6 lg:col-span-7">
              <h3 className="text-base font-bold text-slate-900">
                Explainable Evidence Breakdown ({result.indicators.length})
              </h3>
              {result.indicators.length === 0 ? (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  <p>
                    No specific suspicious or benign rules triggered. Missing evidence does not guarantee safety or
                    prove fraud.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {result.indicators.map((ind) => (
                    <div
                      key={ind.id}
                      className={cn(
                        'rounded-xl border p-4',
                        ind.isPositiveSignal
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : ind.severity === 'CRITICAL' || ind.severity === 'HIGH'
                          ? 'border-rose-200 bg-rose-50/40'
                          : 'border-amber-200 bg-amber-50/40'
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{ind.title[expLang]}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                            {ind.source} · {ind.isPositiveSignal ? `${ind.weight}` : `+${ind.weight}`}
                          </span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700 ring-1 ring-slate-200">
                            {ind.isPositiveSignal ? 'OFFSET' : ind.severity}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600">
                        <strong>Matched phrase:</strong>{' '}
                        <code className="rounded bg-white/80 px-1.5 py-0.5 text-slate-900 ring-1 ring-slate-200">
                          {ind.matchedPhrase}
                        </code>
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{ind.explanation[expLang]}</p>
                      <p className="mt-1.5 text-xs font-medium text-indigo-800">
                        → {ind.recommendation[expLang]}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Extracted URLs (never opened) */}
              {result.extractedUrls.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                      <Link2 className="h-3.5 w-3.5" /> Extracted URLs (Never Opened Automatically)
                    </h4>
                    <Link to="/links" className="text-xs font-semibold text-royal-600 hover:underline">
                      Open Link Intelligence
                    </Link>
                  </div>
                  <div className="space-y-2">
                    {result.extractedUrls.map((u) => (
                      <div key={u.rawUrl} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <code className="break-all font-mono text-slate-900">{u.rawUrl}</code>
                          <RiskBadge level={u.riskLevel} />
                        </div>
                        <p className="mt-1 text-slate-500">
                          Host: <strong>{u.hostname}</strong> · HTTPS: {u.hasHttps ? 'Yes (not proof of legitimacy)' : 'No'} ·{' '}
                          Flags: {u.flags.length}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Extracted Phone numbers */}
              {result.extractedPhones.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <PhoneCall className="h-3.5 w-3.5 text-slate-500" />
                  <span className="font-semibold">Detected phone patterns:</span>
                  {result.extractedPhones.map((p) => (
                    <code key={p} className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-800">
                      {p}
                    </code>
                  ))}
                  <span className="text-[11px] text-slate-400">(Not labeled as a scammer number)</span>
                </div>
              )}
            </div>

            {/* Right column: Safety recommendations + Local ML + Pattern matches */}
            <div className="space-y-6 lg:col-span-5">
              <div className="panel-card p-6">
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <ShieldAlert className="h-4 w-4 text-royal-600" />
                  Personalized Safety Recommendations
                </h3>
                <div className="mt-4 space-y-2.5">
                  {result.recommendations.map((rec) => (
                    <div
                      key={rec.id}
                      className={cn(
                        'rounded-xl border p-3.5 text-xs',
                        rec.isOfficialChannel
                          ? 'border-blue-200 bg-blue-50/70'
                          : rec.priority === 'URGENT'
                          ? 'border-rose-200 bg-rose-50/60'
                          : 'border-slate-200 bg-slate-50/70'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">{rec.title[expLang]}</span>
                        {rec.isOfficialChannel && (
                          <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            OFFICIAL
                          </span>
                        )}
                      </div>
                      <p className="mt-1 leading-relaxed text-slate-700">{rec.detail[expLang]}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Local ML details */}
              <div className="panel-card p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Cpu className="h-4 w-4 text-electric-600" />
                  Layer 2: On-Device ML Classifier
                </h3>
                <div className="mt-3 space-y-2 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Model:</span>
                    <span className="font-mono text-slate-800">{result.mlPrediction.modelVersion}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Classification:</span>
                    <strong className="uppercase text-slate-900">{result.mlPrediction.predictedLabel}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Raw Suspicious Score:</span>
                    <strong>{(result.mlPrediction.probabilitySuspicious * 100).toFixed(1)}%</strong>
                  </div>
                  {result.mlPrediction.topFeatures.length > 0 && (
                    <div className="pt-2">
                      <p className="mb-1 font-semibold text-slate-700">Top contributing n-grams:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {result.mlPrediction.topFeatures.map((f) => (
                          <span
                            key={f.term}
                            className={cn(
                              'rounded-md px-2 py-0.5 font-mono text-[11px]',
                              f.contribution > 0
                                ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                                : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            )}
                          >
                            {f.term} ({f.contribution > 0 ? '+' : ''}
                            {f.contribution.toFixed(2)})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <p className="pt-1 text-[11px] text-slate-500">{result.mlPrediction.note}</p>
                </div>
              </div>

              {/* Pattern intelligence matches */}
              {result.patternMatches.length > 0 && (
                <div className="panel-card p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Synthetic Scam Pattern Match</h3>
                    <span className="badge-synthetic">Synthetic</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {result.patternMatches.map((pm) => (
                      <div key={pm.patternId} className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 text-xs">
                        <div className="flex items-center justify-between font-semibold text-slate-900">
                          <span>{pm.name}</span>
                          <span className="font-mono text-royal-700">{Math.round(pm.similarity * 100)}%</span>
                        </div>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-500">Campaign: {pm.campaignId}</p>
                        <p className="mt-1 text-slate-600">{pm.description[expLang]}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Limitations */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                <p className="flex items-center gap-1.5 font-bold text-slate-800">
                  <AlertCircle className="h-3.5 w-3.5" /> Evidence Limitations
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px]">
                  {result.limitations.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                  <li>
                    Language adapters active:{' '}
                    {LANGUAGE_ADAPTERS.filter((a) => a.status === 'ACTIVE')
                      .map((a) => a.name)
                      .join(', ')}{' '}
                    (extensible architecture ready for Hindi, Telugu, Malayalam & Kannada).
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Family Safety Alert consent modal */}
      {alertModalOpen && result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Create Family Safety Alert (Redacted)</h3>
            <p className="mt-1 text-xs text-slate-500">
              Kadan Kavalan never silently sends messages. Review the redacted summary and confirm before copying.
            </p>
            <textarea
              readOnly
              rows={9}
              value={familyAlertText}
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800"
            />
            <label className="mt-3 flex items-start gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={alertConsent}
                onChange={(e) => setAlertConsent(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 accent-royal-600"
              />
              <span>I have reviewed this redacted warning and explicitly confirm copying it to share manually.</span>
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setAlertModalOpen(false)} className="btn-ghost text-xs">
                Cancel
              </button>
              <button
                type="button"
                disabled={!alertConsent}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(familyAlertText);
                    setCopiedAlert(true);
                  } catch {
                    setCopiedAlert(false);
                  }
                }}
                className="btn-primary text-xs"
              >
                {copiedAlert ? 'Copied to Clipboard!' : 'Copy Redacted Alert'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
