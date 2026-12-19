import { useRef, useState } from 'react';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import { AlertTriangle, QrCode, ShieldCheck, Upload } from 'lucide-react';
import { analyzeUrl } from '@/engines/url/urlEngine';
import { SYNTHETIC_QR_EXAMPLES } from '@/data/samples';
import { useAppStore } from '@/store/useAppStore';
import { validateImageFile } from '@/utils/cn';
import { PageHeader } from '@/components/common/PageHeader';
import { RiskGauge } from '@/components/common/RiskGauge';
import type { UrlAnalysisResult } from '@/types';

interface QrDecodeOutcome {
  rawPayload: string;
  kind: 'URL' | 'UPI_PAYMENT' | 'PLAIN_TEXT';
  upiFields?: { pa?: string; pn?: string; am?: string; tn?: string };
  urlAnalysis?: UrlAnalysisResult;
}

function classifyPayload(rawPayload: string): QrDecodeOutcome {
  const trimmed = rawPayload.trim();
  if (/^upi:\/\/pay/i.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      return {
        rawPayload: trimmed,
        kind: 'UPI_PAYMENT',
        upiFields: {
          pa: u.searchParams.get('pa') ?? undefined,
          pn: u.searchParams.get('pn') ?? undefined,
          am: u.searchParams.get('am') ?? undefined,
          tn: u.searchParams.get('tn') ?? undefined,
        },
      };
    } catch {
      return { rawPayload: trimmed, kind: 'UPI_PAYMENT' };
    }
  }

  if (/^https?:\/\//i.test(trimmed) || /^[a-z0-9-]+\.[a-z]{2,}(\/|$)/i.test(trimmed)) {
    return {
      rawPayload: trimmed,
      kind: 'URL',
      urlAnalysis: analyzeUrl(trimmed),
    };
  }

  return { rawPayload: trimmed, kind: 'PLAIN_TEXT' };
}

export function QRScannerPage() {
  const expLang = useAppStore((s) => s.preferences.explanationLanguage);
  const fileRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<QrDecodeOutcome | null>(null);

  const decodeDataUrl = (dataUrl: string) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imgData.data, imgData.width, imgData.height);
      if (!code || !code.data) {
        setError('Could not detect a readable QR code in this image. Try a clearer, well-lit QR image.');
        setOutcome(null);
      } else {
        setError(null);
        setOutcome(classifyPayload(code.data));
      }
    };
    img.onerror = () => setError('Failed to load image for local decoding.');
    img.src = dataUrl;
  };

  const handleUpload = (file: File | undefined) => {
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setPreviewUrl(dataUrl);
      decodeDataUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateSyntheticQr = async (payload: string) => {
    try {
      const dataUrl = await QRCode.toDataURL(payload, { width: 280, margin: 2 });
      setPreviewUrl(dataUrl);
      decodeDataUrl(dataUrl);
    } catch {
      setError('Unable to generate synthetic QR preview.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module 13 · Local Decoding (jsQR)"
        title="QR Code Scam Detector"
        subtitle="Decode QR images locally and inspect embedded URLs or UPI payment destinations without ever navigating or paying."
      />

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        <div>
          <strong>Never Auto-Navigates:</strong> Decoded URLs are passed directly into the local URL inspector. For{' '}
          <strong>payment QR codes (UPI)</strong>, decoding the destination address does <em>not</em> verify the
          legitimacy of the recipient. Remember: entering your UPI PIN always sends money OUT — never to receive a loan!
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="panel-card space-y-4 p-5 sm:p-6 lg:col-span-5">
          <div
            onClick={() => fileRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-royal-400 hover:bg-indigo-50/40"
          >
            <Upload className="h-7 w-7 text-royal-600" />
            <p className="mt-2 text-sm font-semibold text-slate-800">Upload QR Code Image</p>
            <p className="mt-0.5 text-xs text-slate-500">PNG, JPG, WEBP · Decoded 100% locally via jsQR</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
          </div>

          {previewUrl && (
            <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4">
              <img src={previewUrl} alt="QR preview" className="h-44 w-44 object-contain" />
              <span className="mt-2 text-[11px] text-slate-500">Decoded locally via HTML5 Canvas + jsQR</span>
            </div>
          )}

          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
              <span className="badge-synthetic">Synthetic</span> 10 QR Test Examples (Generated Locally)
            </p>
            <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
              {SYNTHETIC_QR_EXAMPLES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => void handleGenerateSyntheticQr(ex.payload)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs transition hover:border-royal-300 hover:bg-indigo-50"
                >
                  <span className="flex items-center gap-2 font-medium text-slate-800">
                    <QrCode className="h-3.5 w-3.5 text-royal-600" />
                    {ex.label}
                  </span>
                  <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                    {ex.category}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="panel-card space-y-4 p-5 sm:p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900">Decoded Payload Inspection</h2>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{error}</span>
            </div>
          )}

          {!outcome && !error && (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
              <QrCode className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-600">Upload a QR image or choose a synthetic example</p>
            </div>
          )}

          {outcome && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                  {outcome.kind}
                </span>
                <p className="mt-2 break-all font-mono text-xs text-slate-900">{outcome.rawPayload}</p>
              </div>

              {outcome.kind === 'UPI_PAYMENT' && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
                    <p className="flex items-center gap-1.5 font-bold">
                      <AlertTriangle className="h-4 w-4 text-amber-700" />
                      UPI Payment Destination Warning
                    </p>
                    <p className="mt-1">
                      Decoding this payment QR does <strong>NOT</strong> establish the legitimacy of the recipient. If
                      someone tells you to scan this QR and enter your UPI PIN to <strong>receive</strong> an approved
                      loan, STOP — UPI PIN always authorizes outgoing payment!
                    </p>
                  </div>

                  {outcome.upiFields && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="rounded-xl bg-slate-50 p-3 text-xs">
                        <span className="text-slate-500">Payee UPI ID (pa)</span>
                        <p className="mt-0.5 font-mono font-bold text-slate-900">{outcome.upiFields.pa || '—'}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3 text-xs">
                        <span className="text-slate-500">Payee Name (pn)</span>
                        <p className="mt-0.5 font-semibold text-slate-900">{outcome.upiFields.pn || '—'}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3 text-xs">
                        <span className="text-slate-500">Requested Amount (am)</span>
                        <p className="mt-0.5 font-bold text-rose-700">
                          {outcome.upiFields.am ? `₹${outcome.upiFields.am}` : 'Not specified'}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3 text-xs">
                        <span className="text-slate-500">Note (tn)</span>
                        <p className="mt-0.5 text-slate-800">{outcome.upiFields.tn || '—'}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {outcome.urlAnalysis && (
                <div className="space-y-4">
                  <div className="flex flex-col items-center rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:justify-around">
                    <RiskGauge
                      score={outcome.urlAnalysis.riskScore}
                      level={outcome.urlAnalysis.riskLevel}
                      label="Destination Risk"
                    />
                    <div className="mt-3 max-w-xs space-y-1.5 text-xs text-slate-600 sm:mt-0">
                      <p>
                        Host: <strong className="font-mono text-slate-900">{outcome.urlAnalysis.hostname}</strong>
                      </p>
                      <p>HTTPS: {outcome.urlAnalysis.hasHttps ? 'Yes (not proof of legitimacy)' : 'No'}</p>
                      <p>Flags detected: <strong>{outcome.urlAnalysis.flags.length}</strong></p>
                    </div>
                  </div>

                  {outcome.urlAnalysis.flags.map((flag) => (
                    <div key={flag.code} className="rounded-xl border border-rose-200 bg-rose-50/40 p-3 text-xs">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>{flag.title[expLang]}</span>
                        <span className="font-mono text-[10px] text-rose-700">{flag.severity}</span>
                      </div>
                      <p className="mt-1 text-slate-700">{flag.detail[expLang]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
