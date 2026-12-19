import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Cpu,
  GraduationCap,
  Image as ImageIcon,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '@/store/useAppStore';
import { LEARNING_SCENARIOS } from '@/data/learningScenarios';
import { RiskBadge } from '@/components/common/RiskBadge';
import { riskColorHex } from '@/utils/cn';

export function DashboardPage() {
  const navigate = useNavigate();
  const { isOnline, scans, model, modelStatus, learningProgress, preferences, setPendingScannerText } =
    useAppStore();
  const [quickText, setQuickText] = useState('');

  const highRiskCount = scans.filter((s) => s.riskLevel === 'HIGH RISK').length;
  const mediumRiskCount = scans.filter((s) => s.riskLevel === 'MEDIUM RISK').length;
  const lowRiskCount = scans.filter((s) => s.riskLevel === 'LOW RISK').length;
  const inconclusiveCount = scans.filter((s) => s.riskLevel === 'INCONCLUSIVE').length;

  const completedCount = learningProgress.completedScenarioIds.length;
  const learningPct = Math.round((completedCount / LEARNING_SCENARIOS.length) * 100);

  // Donut data: real IndexedDB scan distribution when available; otherwise synthetic benchmark test split (labeled)
  const usingBenchmarkDonut = scans.length === 0 && Boolean(model);
  const donutLegendData = useMemo(() => {
    if (scans.length > 0) {
      return [
        { name: 'High Risk', value: highRiskCount, color: '#E879F9' },
        { name: 'Medium Risk', value: mediumRiskCount, color: '#A855F7' },
        { name: 'Low Risk', value: lowRiskCount, color: '#34D399' },
        { name: 'Inconclusive', value: inconclusiveCount, color: '#6366F1' },
      ];
    }
    if (model) {
      return [
        { name: 'True Pos', value: model.metrics.test.tp, color: '#E879F9' },
        { name: 'True Neg', value: model.metrics.test.tn, color: '#6366F1' },
        { name: 'False Pos', value: model.metrics.test.fp, color: '#A855F7' },
        { name: 'False Neg', value: model.metrics.test.fn, color: '#FB7185' },
      ];
    }
    return [];
  }, [scans.length, highRiskCount, mediumRiskCount, lowRiskCount, inconclusiveCount, model]);

  const donutData = useMemo(() => donutLegendData.filter((d) => d.value > 0), [donutLegendData]);

  const donutTotal = donutData.reduce((acc, d) => acc + d.value, 0);

  // Area chart: live risk scores from recent scans (oldest → newest), or synthetic test metric profile
  const usingBenchmarkChart = scans.length < 2;
  const trendData = useMemo(() => {
    if (scans.length >= 2) {
      return [...scans]
        .slice(0, 14)
        .reverse()
        .map((s, idx) => ({
          label: `#${idx + 1}`,
          score: s.riskScore,
          rule: s.ruleScore,
        }));
    }
    if (model) {
      return [
        { label: 'Acc', score: Number((model.metrics.test.accuracy * 100).toFixed(1)), rule: Number((model.metrics.validation.accuracy * 100).toFixed(1)) },
        { label: 'Prec', score: Number((model.metrics.test.precision * 100).toFixed(1)), rule: Number((model.metrics.validation.precision * 100).toFixed(1)) },
        { label: 'Recall', score: Number((model.metrics.test.recall * 100).toFixed(1)), rule: Number((model.metrics.validation.recall * 100).toFixed(1)) },
        { label: 'F1', score: Number((model.metrics.test.f1 * 100).toFixed(1)), rule: Number((model.metrics.validation.f1 * 100).toFixed(1)) },
        { label: '1-FPR', score: Number(((1 - model.metrics.test.falsePositiveRate) * 100).toFixed(1)), rule: Number(((1 - model.metrics.validation.falsePositiveRate) * 100).toFixed(1)) },
      ];
    }
    return [];
  }, [scans, model]);

  const handleQuickScan = () => {
    if (!quickText.trim()) {
      navigate('/scanner');
      return;
    }
    setPendingScannerText(quickText.trim());
    navigate('/scanner');
  };

  return (
    <div className="space-y-5">
      {/* Page title row matching Orca header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard</h1>
            <span className="rounded-full border border-royal-400/25 bg-royal-500/10 px-2.5 py-0.5 text-[11px] font-medium text-royal-300">
              {isOnline ? 'Local Engine · Online' : 'Local Engine · Offline'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            DETECT → ANALYZE → EXPLAIN → VERIFY → PROTECT → EDUCATE · Zero cloud uploads
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/screenshot" className="btn-secondary text-xs py-2">
            <ImageIcon className="h-3.5 w-3.5 text-royal-300" />
            OCR Screenshot
          </Link>
          <Link to="/demo" className="btn-primary text-xs py-2">
            <Sparkles className="h-3.5 w-3.5" />
            Judge Demo Mode
          </Link>
        </div>
      </div>

      {/* 4 Orca-style radiant KPI tiles */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="kpi-card">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-royal-300">
            <MessageSquareWarning className="h-4 w-4" />
          </div>
          <p className="mt-3 text-xs font-medium text-slate-400">Total Local Scans</p>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold tabular-nums text-white">{scans.length}</span>
            <span className="pill-up">IndexedDB</span>
          </div>
        </div>

        <div className="kpi-card bg-kpi-gradient-pink">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-fuchsia-300">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <p className="mt-3 text-xs font-medium text-slate-400">High-Risk Warnings</p>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold tabular-nums text-white">{highRiskCount}</span>
            <span className={highRiskCount > 0 ? 'pill-down' : 'pill-up'}>
              {scans.length > 0 ? `${Math.round((highRiskCount / scans.length) * 100)}%` : '0%'}
            </span>
          </div>
        </div>

        <div className="kpi-card bg-kpi-gradient-indigo">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-indigo-300">
            <Cpu className="h-4 w-4" />
          </div>
          <p className="mt-3 text-xs font-medium text-slate-400">ML F1 (Synthetic Test)</p>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold tabular-nums text-white">
              {model ? `${(model.metrics.test.f1 * 100).toFixed(1)}%` : '—'}
            </span>
            <span className="pill-up">{modelStatus === 'ready' ? 'Loaded' : 'Rules'}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-emerald-300">
            <GraduationCap className="h-4 w-4" />
          </div>
          <p className="mt-3 text-xs font-medium text-slate-400">Learning Progress</p>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold tabular-nums text-white">{learningPct}%</span>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-medium text-slate-300">
              {completedCount}/{LEARNING_SCENARIOS.length}
            </span>
          </div>
        </div>
      </section>

      {/* Main Orca visualization row: Donut + Glowing Area Chart */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Donut card */}
        <div className="panel-card p-5 lg:col-span-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                {usingBenchmarkDonut ? 'Test Confusion Breakdown' : 'Alerts by Severity'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {usingBenchmarkDonut ? 'SYNTHETIC held-out test split (run a scan for live data)' : 'Live local IndexedDB scans'}
              </p>
            </div>
            <span className="badge-synthetic">{usingBenchmarkDonut ? 'Synthetic' : 'Live'}</span>
          </div>

          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    stroke="none"
                    paddingAngle={2}
                  >
                    {donutData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#181429',
                      border: '1px solid rgba(167,139,250,0.3)',
                      borderRadius: 12,
                      color: '#F1F5F9',
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] text-slate-400">Total</span>
                <span className="text-2xl font-extrabold tabular-nums text-white">{donutTotal}</span>
              </div>
            </div>

            <div className="w-full space-y-2.5 text-xs">
              {donutLegendData.map((d) => (
                <div key={d.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: d.color, boxShadow: `0 0 8px ${d.color}aa` }}
                    />
                    {d.name}
                  </span>
                  <span className="font-mono font-bold text-white">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Glowing violet trend / benchmark area chart */}
        <div className="panel-card p-5 lg:col-span-7">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">
                {usingBenchmarkChart ? 'Validation vs Held-Out Test Metrics (%)' : 'Recent Scan Risk Score Trend'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {usingBenchmarkChart
                  ? 'Actual scikit-learn TF-IDF + LR metrics (grouped synthetic split — not real-world accuracy)'
                  : 'Hybrid risk score vs explainable rule score across latest local scans'}
              </p>
            </div>
            <Link
              to="/intelligence"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-royal-300 transition hover:bg-white/[0.08]"
            >
              <Activity className="h-3 w-3" /> Details
            </Link>
          </div>

          <div className="mt-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 24, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="orcaVioletGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="orcaPinkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E879F9" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#E879F9" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#8B8AA3', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={usingBenchmarkChart ? [85, 100] : [0, 100]} tick={{ fill: '#8B8AA3', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#181429',
                    border: '1px solid rgba(167,139,250,0.3)',
                    borderRadius: 12,
                    color: '#F1F5F9',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  name={usingBenchmarkChart ? 'Held-Out Test %' : 'Hybrid Risk'}
                  stroke="#A855F7"
                  strokeWidth={2.5}
                  fill="url(#orcaVioletGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="rule"
                  name={usingBenchmarkChart ? 'Validation %' : 'Rule Score'}
                  stroke="#E879F9"
                  strokeWidth={1.8}
                  fill="url(#orcaPinkGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Bottom Orca row: Recent Scans Table + Quick On-Device Scan */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="panel-card overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <h2 className="text-base font-semibold text-white">Recent Analyzed Messages</h2>
            <Link to="/privacy" className="text-xs font-medium text-royal-300 hover:text-royal-200">
              Manage Data →
            </Link>
          </div>

          {scans.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-10 text-center">
              <ShieldCheck className="h-9 w-9 text-royal-400/70" />
              <p className="mt-2.5 text-sm font-semibold text-slate-200">No scans stored locally yet</p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Use the Quick Scan box on the right or launch Demo Mode to populate live on-device detections.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-2.5">Message Excerpt</th>
                    <th className="px-3 py-2.5">Lang</th>
                    <th className="px-3 py-2.5">Score</th>
                    <th className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {scans.slice(0, 6).map((s) => (
                    <tr key={s.scanId} className="transition hover:bg-white/[0.03]">
                      <td className="max-w-[260px] truncate px-5 py-3 text-slate-200">{s.originalText}</td>
                      <td className="px-3 py-3 font-mono text-[11px] uppercase text-royal-300">
                        {s.detectedLanguage}
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-white" style={{ color: riskColorHex(s.riskLevel) }}>
                        {s.riskScore}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <RiskBadge level={s.riskLevel} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Scan card */}
        <div className="panel-card flex flex-col justify-between bg-kpi-gradient-indigo p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Quick On-Device Scan</h2>
              <span className="font-mono text-[10px] text-slate-400">{preferences.rulesetVersion}</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Paste any SMS or WhatsApp loan offer in English, தமிழ், or Tanglish. Never leaves your device.
            </p>
            <textarea
              rows={4}
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              placeholder="Paste suspicious loan message here..."
              className="input-field mt-3 resize-none"
            />
          </div>
          <button type="button" onClick={handleQuickScan} className="btn-primary mt-3 w-full">
            Analyze Locally
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
