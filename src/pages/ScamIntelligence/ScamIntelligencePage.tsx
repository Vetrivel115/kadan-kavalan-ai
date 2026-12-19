import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, CheckCircle2, Cpu, Play, ShieldCheck } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { SYNTHETIC_SCAM_PATTERNS } from '@/data/scamPatterns';
import { evaluateModelInBrowser } from '@/engines/ml/mlEngine';
import { PageHeader } from '@/components/common/PageHeader';
import type { EvaluationMetrics, SyntheticMessageSample } from '@/types';

export function ScamIntelligencePage() {
  const { model, preferences } = useAppStore();
  const expLang = preferences.explanationLanguage;

  const [liveMetrics, setLiveMetrics] = useState<EvaluationMetrics | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [bundleText, setBundleText] = useState('');
  const [bundleResult, setBundleResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const activeMetrics = liveMetrics ?? model?.metrics.test ?? null;

  const handleRunLiveEval = async () => {
    if (!model) {
      setEvalError('Local ML model artifact not loaded.');
      return;
    }
    setEvaluating(true);
    setEvalError(null);
    try {
      const res = await fetch('/datasets/synthetic_messages.json', { cache: 'force-cache' });
      const dataset = (await res.json()) as SyntheticMessageSample[];
      const computed = evaluateModelInBrowser(dataset, model);
      setLiveMetrics(computed);
    } catch {
      setEvalError('Could not load local synthetic test dataset.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleValidateBundle = () => {
    try {
      const parsed = JSON.parse(bundleText) as Record<string, unknown>;
      const required = ['version', 'rules', 'signature', 'algorithm'];
      const missing = required.filter((k) => !(k in parsed));
      if (missing.length > 0) {
        setBundleResult({ ok: false, msg: `Invalid signed bundle: missing field(s): ${missing.join(', ')}.` });
      } else {
        setBundleResult({
          ok: true,
          msg: `Bundle structure valid (version: ${String(parsed.version)}, algorithm: ${String(parsed.algorithm)}). Note: cryptographic signature verification requires a pinned public key in production.`,
        });
      }
    } catch {
      setBundleResult({ ok: false, msg: 'Invalid JSON syntax.' });
    }
  };

  const metricChartData = activeMetrics
    ? [
        { metric: 'Accuracy', value: Number((activeMetrics.accuracy * 100).toFixed(1)), fill: '#6366F1' },
        { metric: 'Precision', value: Number((activeMetrics.precision * 100).toFixed(1)), fill: '#A855F7' },
        { metric: 'Recall', value: Number((activeMetrics.recall * 100).toFixed(1)), fill: '#E879F9' },
        { metric: 'F1 Score', value: Number((activeMetrics.f1 * 100).toFixed(1)), fill: '#34D399' },
        { metric: 'FPR', value: Number((activeMetrics.falsePositiveRate * 100).toFixed(1)), fill: '#FB7185' },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Scam Intelligence & ML Evaluation"
        title="Scam Pattern Intelligence & Performance"
        subtitle="Real metrics computed on the held-out unseen-template synthetic test split, plus local scam pattern clusters and signed ruleset validation."
        actions={
          <button
            type="button"
            onClick={() => void handleRunLiveEval()}
            disabled={evaluating || !model}
            className="btn-primary text-xs"
          >
            <Play className="h-3.5 w-3.5" />
            {evaluating ? 'Running Test Split...' : 'Re-Run Evaluation in Browser'}
          </button>
        }
      />

      {/* Honesty banner */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/60 px-4 py-3 text-xs text-indigo-950">
        <span className="badge-synthetic">Synthetic Evaluation</span>
        <span>
          Metrics are computed from <strong>strictly separated template groups</strong> (zero template leakage between
          train/val/test). Do not interpret synthetic metrics as real-world fraud-detection accuracy.
        </span>
      </div>

      {evalError && <p className="text-xs text-rose-600">{evalError}</p>}

      {activeMetrics && (
        <>
          {/* Metric cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="panel-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Test Samples</p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">{activeMetrics.total}</p>
              <p className="text-[11px] text-slate-500">{liveMetrics ? 'Live browser run' : 'Python export run'}</p>
            </div>
            <div className="panel-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Precision</p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-royal-600">
                {(activeMetrics.precision * 100).toFixed(1)}%
              </p>
            </div>
            <div className="panel-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Recall</p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-electric-600">
                {(activeMetrics.recall * 100).toFixed(1)}%
              </p>
            </div>
            <div className="panel-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">F1 Score</p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-600">
                {(activeMetrics.f1 * 100).toFixed(1)}%
              </p>
            </div>
            <div className="panel-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Avg Latency</p>
              <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-cyan-700">
                {(activeMetrics.avgLatencyMs ?? 0).toFixed(3)}
                <span className="text-xs font-medium text-slate-500"> ms</span>
              </p>
            </div>
          </div>

          {/* Chart + Confusion Matrix */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="panel-card p-5 lg:col-span-7">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Activity className="h-4 w-4 text-royal-600" />
                Held-Out Test Metrics & False Positive Rate (%)
              </h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metricChartData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="metric" tick={{ fill: '#8B8AA3', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#8B8AA3', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(val: number) => `${val}%`}
                      contentStyle={{
                        backgroundColor: '#181429',
                        border: '1px solid rgba(167,139,250,0.3)',
                        borderRadius: 12,
                        color: '#F1F5F9',
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {metricChartData.map((entry) => (
                        <Cell key={entry.metric} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel-card p-5 lg:col-span-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Cpu className="h-4 w-4 text-electric-600" />
                Confusion Matrix (Held-Out Test)
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-[11px] font-bold uppercase text-emerald-800">True Positive (TP)</p>
                  <p className="mt-1 text-3xl font-extrabold tabular-nums text-emerald-900">{activeMetrics.tp}</p>
                  <p className="text-[11px] text-emerald-700">Suspicious caught</p>
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
                  <p className="text-[11px] font-bold uppercase text-rose-800">False Negative (FN)</p>
                  <p className="mt-1 text-3xl font-extrabold tabular-nums text-rose-900">{activeMetrics.fn}</p>
                  <p className="text-[11px] text-rose-700">Suspicious missed</p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-[11px] font-bold uppercase text-amber-800">False Positive (FP)</p>
                  <p className="mt-1 text-3xl font-extrabold tabular-nums text-amber-900">{activeMetrics.fp}</p>
                  <p className="text-[11px] text-amber-700">Benign flagged</p>
                </div>
                <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
                  <p className="text-[11px] font-bold uppercase text-sky-800">True Negative (TN)</p>
                  <p className="mt-1 text-3xl font-extrabold tabular-nums text-sky-900">{activeMetrics.tn}</p>
                  <p className="text-[11px] text-sky-700">Benign cleared</p>
                </div>
              </div>
              {model && (
                <p className="mt-4 text-[11px] text-slate-500">
                  Algorithm: <strong>{model.algorithm}</strong> · Threshold: <code>{model.threshold}</code> · Split:{' '}
                  {model.splitCounts.train}/{model.splitCounts.val}/{model.splitCounts.test}
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {/* Synthetic scam pattern database */}
      <div className="panel-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">Local Synthetic Scam Pattern Catalog</h2>
          <span className="badge-synthetic">Synthetic Campaigns Only</span>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {SYNTHETIC_SCAM_PATTERNS.map((p) => (
            <div key={p.patternId} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">{p.name}</span>
                <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] text-indigo-700 ring-1 ring-indigo-100">
                  {p.campaignId}
                </span>
              </div>
              <p className="mt-1 text-slate-600">{p.description[expLang]}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {p.keywords.slice(0, 6).map((kw) => (
                  <span key={kw} className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700 ring-1 ring-slate-200">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Signed rule update validator */}
      <div className="panel-card space-y-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Signed Detection-Rule Bundle Validator
          </h2>
          <button
            type="button"
            onClick={() =>
              setBundleText(
                JSON.stringify(
                  {
                    version: '2026.12.2-syn',
                    algorithm: 'Ed25519',
                    signature: 'DEMO_SIGNATURE_PLACEHOLDER_NOT_PRODUCTION',
                    rules: [{ id: 'RULE-DEMO-01', weight: 20 }],
                  },
                  null,
                  2
                )
              )
            }
            className="text-xs font-semibold text-royal-600 hover:underline"
          >
            Load Sample Bundle
          </button>
        </div>
        <textarea
          rows={5}
          value={bundleText}
          onChange={(e) => setBundleText(e.target.value)}
          placeholder='Paste a signed JSON rule-update release payload to validate schema locally...'
          className="input-field font-mono text-xs"
        />
        <button type="button" onClick={handleValidateBundle} disabled={!bundleText.trim()} className="btn-secondary text-xs">
          Validate Bundle Schema
        </button>
        {bundleResult && (
          <p className={`flex items-center gap-1.5 text-xs ${bundleResult.ok ? 'text-emerald-700' : 'text-rose-700'}`}>
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {bundleResult.msg}
          </p>
        )}
      </div>
    </div>
  );
}
