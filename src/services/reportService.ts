import { jsPDF } from 'jspdf';
import type { ScanAnalysisResult, StoredReport } from '@/types';
import { maskSensitiveInfo } from '@/utils/cn';

export function buildReportFromScan(scan: ScanAnalysisResult, masked = true): StoredReport {
  const excerptSource = scan.originalText.slice(0, 400);
  return {
    reportId: `RPT-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    scanId: scan.scanId,
    inputType: scan.inputType,
    riskLevel: scan.riskLevel,
    riskScore: scan.riskScore,
    masked,
    excerpt: masked ? maskSensitiveInfo(excerptSource) : excerptSource,
    indicators: scan.indicators
      .filter((i) => !i.isPositiveSignal)
      .map((i) => ({
        title: i.title.en,
        severity: i.severity,
        matchedPhrase: masked ? maskSensitiveInfo(i.matchedPhrase) : i.matchedPhrase,
        explanation: i.explanation.en,
      })),
    recommendations: scan.recommendations.map((r) => r.detail.en),
    disclaimer:
      'Generated locally on-device by Kadan Kavalan. A risk assessment is an advisory indicator, NOT legal proof of fraud. Sensitive identifiers are masked by default.',
  };
}

export function exportReportAsJson(report: StoredReport): void {
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${report.reportId}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportReportAsPdf(report: StoredReport): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  const maxWidth = 595 - margin * 2;
  let y = 52;

  const ensurePage = (needed = 40) => {
    if (y + needed > 790) {
      doc.addPage();
      y = 48;
    }
  };

  // Header bar
  doc.setFillColor(11, 17, 32);
  doc.rect(0, 0, 595, 76, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('Kadan Kavalan — Local Safety Report', margin, 36);
  doc.setFontSize(10);
  doc.setTextColor(196, 208, 232);
  doc.text(`Report ID: ${report.reportId}   |   Scan Ref: ${report.scanId}   |   Generated locally on-device`, margin, 56);

  y = 104;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text(`Assessment: ${report.riskLevel}  (Score: ${report.riskScore}/100)`, margin, y);
  y += 18;
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Date: ${new Date(report.createdAt).toLocaleString()}   |   Input Type: ${report.inputType}   |   Sensitive Data Masked: ${report.masked ? 'YES' : 'NO'}`,
    margin,
    y
  );

  y += 28;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text('Submitted Excerpt:', margin, y);
  y += 16;
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const excerptLines = doc.splitTextToSize(report.excerpt || '(empty)', maxWidth);
  doc.text(excerptLines, margin, y);
  y += excerptLines.length * 13 + 18;

  ensurePage(60);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(`Detected Warning Indicators (${report.indicators.length}):`, margin, y);
  y += 16;

  if (report.indicators.length === 0) {
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text('No negative warning indicators matched.', margin, y);
    y += 18;
  } else {
    for (const ind of report.indicators) {
      ensurePage(54);
      doc.setFontSize(10);
      doc.setTextColor(190, 18, 60);
      doc.text(`• [${ind.severity}] ${ind.title}`, margin, y);
      y += 13;
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      const phraseLines = doc.splitTextToSize(`Matched: "${ind.matchedPhrase}"`, maxWidth - 12);
      doc.text(phraseLines, margin + 10, y);
      y += phraseLines.length * 12;
      const expLines = doc.splitTextToSize(ind.explanation, maxWidth - 12);
      doc.text(expLines, margin + 10, y);
      y += expLines.length * 12 + 8;
    }
  }

  ensurePage(50);
  y += 8;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text('Recommended Safety Actions:', margin, y);
  y += 16;
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  for (const rec of report.recommendations) {
    ensurePage(28);
    const lines = doc.splitTextToSize(`- ${rec}`, maxWidth - 8);
    doc.text(lines, margin + 4, y);
    y += lines.length * 13 + 4;
  }

  ensurePage(48);
  y += 18;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, 595 - margin, y);
  y += 14;
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const discLines = doc.splitTextToSize(report.disclaimer, maxWidth);
  doc.text(discLines, margin, y);

  doc.save(`${report.reportId}.pdf`);
}

export function buildFamilySafetyAlert(scan: ScanAnalysisResult): string {
  const topReasons = scan.indicators
    .filter((i) => !i.isPositiveSignal)
    .slice(0, 3)
    .map((i) => `- ${i.title.en}`)
    .join('\n');

  return [
    'Kadan Kavalan — Family Safety Warning (Redacted)',
    `Assessment: ${scan.riskLevel} (${scan.riskScore}/100)`,
    `Scan Ref: ${scan.scanId}`,
    '',
    'Please stay cautious about a suspicious loan message I checked:',
    topReasons || '- Unverified or ambiguous loan-related request',
    '',
    'Safety reminder: Never share OTP/PINs, never pay advance processing fees via UPI, and do not open unknown links.',
    'Official India cybercrime helpline if money is lost: 1930 / cybercrime.gov.in',
    '',
    '(Redacted automatically on-device; personal numbers/OTPs removed.)',
  ].join('\n');
}
