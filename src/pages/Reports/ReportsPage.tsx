import { FileDown, FileJson, FileText } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { buildReportFromScan, exportReportAsJson, exportReportAsPdf } from '@/services/reportService';
import { PageHeader } from '@/components/common/PageHeader';
import { RiskBadge } from '@/components/common/RiskBadge';

export function ReportsPage() {
  const { scans, reports, preferences, updatePreferences, addReport } = useAppStore();

  const handleGeneratePdf = async (scanId: string) => {
    const scan = scans.find((s) => s.scanId === scanId);
    if (!scan) return;
    const report = buildReportFromScan(scan, preferences.autoMaskReports);
    await addReport(report);
    exportReportAsPdf(report);
  };

  const handleGenerateJson = async (scanId: string) => {
    const scan = scans.find((s) => s.scanId === scanId);
    if (!scan) return;
    const report = buildReportFromScan(scan, preferences.autoMaskReports);
    await addReport(report);
    exportReportAsJson(report);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Fraud Report Generator"
        title="Local Safety Reports"
        subtitle="Generate redacted PDF or JSON reports directly on your device for documentation or sharing with trusted contacts."
        actions={
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm">
            <input
              type="checkbox"
              checked={preferences.autoMaskReports}
              onChange={(e) => updatePreferences({ autoMaskReports: e.target.checked })}
              className="rounded accent-royal-600"
            />
            Mask sensitive phone / OTP / UPI data
          </label>
        }
      />

      {/* Generate from recent scans */}
      <div className="panel-card p-5 sm:p-6">
        <h2 className="text-base font-bold text-slate-900">Generate Report from Local Scans ({scans.length})</h2>
        {scans.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
            No scans yet. Analyze a message or screenshot first to generate a report.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {scans.slice(0, 12).map((s) => (
              <div key={s.scanId} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-700">{s.scanId}</span>
                    <RiskBadge level={s.riskLevel} />
                    <span className="text-xs text-slate-500">{new Date(s.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-600">{s.originalText}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => void handleGeneratePdf(s.scanId)} className="btn-primary text-xs py-1.5">
                    <FileDown className="h-3.5 w-3.5" />
                    PDF
                  </button>
                  <button type="button" onClick={() => void handleGenerateJson(s.scanId)} className="btn-secondary text-xs py-1.5">
                    <FileJson className="h-3.5 w-3.5" />
                    JSON
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Saved report history */}
      <div className="panel-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <FileText className="h-4 w-4 text-royal-600" />
          Exported Report Log ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">Generated reports will appear here locally.</p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {reports.map((r) => (
              <div key={r.reportId} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-mono text-xs font-bold text-slate-800">{r.reportId}</p>
                  <p className="text-[11px] text-slate-500">
                    Scan {r.scanId} · {new Date(r.createdAt).toLocaleString()} · Masked: {r.masked ? 'Yes' : 'No'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => exportReportAsPdf(r)} className="btn-secondary text-xs py-1.5">
                    Re-Download PDF
                  </button>
                  <button type="button" onClick={() => exportReportAsJson(r)} className="btn-ghost text-xs py-1.5">
                    JSON
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
