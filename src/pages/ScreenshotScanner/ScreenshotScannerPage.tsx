import { useRef, useState } from 'react';
import { createWorker } from 'tesseract.js';
import {
  AlertCircle,
  Image as ImageIcon,
  ScanText,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { validateImageFile } from '@/utils/cn';
import { PageHeader } from '@/components/common/PageHeader';
import { RiskGauge } from '@/components/common/RiskGauge';
import { HighlightedText } from '@/components/common/HighlightedText';
import type { ScanAnalysisResult } from '@/types';

/**
 * Generates a realistic synthetic SMS screenshot PNG locally on Canvas
 * so hackathon judges can test genuine Tesseract OCR instantly offline/online.
 */
function generateSyntheticScreenshotDataUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 420;
  const ctx = canvas.getContext('2d')!;

  // Clean phone notification background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, canvas.width, 64);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('SYNTHETIC DEMO SMS — Instant Loan Alert', 32, 41);

  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(28, 92, 704, 260);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 92, 704, 260);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 26px Arial, sans-serif';
  const lines = [
    'CONGRATULATIONS! INSTANT LOAN APPROVED',
    'Amount: Rs. 2,00,000 at 0% Interest!',
    'No CIBIL check. No documents needed.',
    'Pay Rs. 999 processing fee immediately',
    'to receive your approved loan today:',
    'https://sbi-instant-loan-verify.xyz/pay',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, 52, 146 + i * 36);
  });

  ctx.fillStyle = '#64748B';
  ctx.font = '16px Arial, sans-serif';
  ctx.fillText('LABEL: SYNTHETIC SIMULATION IMAGE — For Local OCR Testing Only', 32, 392);

  return canvas.toDataURL('image/png');
}

export function ScreenshotScannerPage() {
  const { analyzeMessage, preferences } = useAppStore();
  const expLang = preferences.explanationLanguage;
  const fileRef = useRef<HTMLInputElement>(null);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ocrLang, setOcrLang] = useState<'eng' | 'tam+eng'>('eng');
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStage, setOcrStage] = useState('');
  const [ocrConfidence, setOcrConfidence] = useState<number | null>(null);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [scanResult, setScanResult] = useState<ScanAnalysisResult | null>(null);

  const runLocalOcr = async (dataUrl: string) => {
    setOcrRunning(true);
    setOcrProgress(5);
    setOcrStage('Starting local OCR engine...');
    setOcrError(null);
    setOcrConfidence(null);
    setExtractedText('');
    setScanResult(null);

    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const worker = await createWorker(ocrLang, 1, {
        workerPath: `${origin}/tesseract/worker.min.js`,
        corePath: `${origin}/tesseract/core`,
        langPath: `${origin}/tesseract/lang`,
        gzip: false,
        workerBlobURL: false,
        logger: (m) => {
          if (m.status) {
            setOcrStage(m.status);
          }
          if (typeof m.progress === 'number') {
            setOcrProgress(Math.max(8, Math.round(m.progress * 100)));
          }
        },
      });
      const ret = await worker.recognize(dataUrl);
      await worker.terminate();

      const text = (ret.data.text || '').trim();
      const conf = typeof ret.data.confidence === 'number' ? Math.round(ret.data.confidence) : 0;
      setExtractedText(text);
      setOcrConfidence(conf);

      if (!text) {
        setOcrError('No readable text detected. Try a sharper screenshot or type the text manually below.');
      } else {
        const analysis = await analyzeMessage(text, {
          inputType: 'OCR',
          explanationLanguage: expLang,
        });
        setScanResult(analysis);
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Unexpected OCR worker error';
      setOcrError(
        `Local OCR failed (${detail}). You can still manually type or paste the screenshot text below to analyze locally.`
      );
      setOcrConfidence(null);
    } finally {
      setOcrRunning(false);
      setOcrStage('');
      setOcrProgress(100);
    }
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setOcrError(err);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setImagePreview(dataUrl);
      void runLocalOcr(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateDemoScreenshot = () => {
    const dataUrl = generateSyntheticScreenshotDataUrl();
    setImagePreview(dataUrl);
    setOcrError(null);
    void runLocalOcr(dataUrl);
  };

  const handleAnalyzeCorrected = async () => {
    if (!extractedText.trim()) return;
    const analysis = await analyzeMessage(extractedText.trim(), {
      inputType: 'OCR',
      explanationLanguage: expLang,
    });
    setScanResult(analysis);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module 06 · Client-Side OCR (Tesseract.js)"
        title="Screenshot-Based Scam Scanner"
        subtitle="Upload an SMS or WhatsApp screenshot for local text extraction. Review/edit the extracted text before running fraud-risk analysis."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upload & Preview */}
        <div className="panel-card space-y-4 p-5 sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">OCR Language Pack</label>
            <select
              value={ocrLang}
              onChange={(e) => setOcrLang(e.target.value as 'eng' | 'tam+eng')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
            >
              <option value="eng">English (eng)</option>
              <option value="tam+eng">Tamil + English (tam+eng)</option>
            </select>
          </div>

          <div
            onClick={() => fileRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-royal-400 hover:bg-indigo-50/40"
          >
            <Upload className="h-7 w-7 text-royal-600" />
            <p className="mt-2 text-sm font-semibold text-slate-800">Click to upload screenshot</p>
            <p className="mt-0.5 text-xs text-slate-500">JPG, JPEG, PNG, WEBP · Max 8 MB · Processed locally</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
          </div>

          <button type="button" onClick={handleGenerateDemoScreenshot} className="btn-secondary w-full text-xs">
            <Sparkles className="h-4 w-4 text-royal-600" />
            Generate Synthetic Demo Screenshot & Run OCR
          </button>

          {imagePreview && (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <ImageIcon className="h-3.5 w-3.5" /> Uploaded Preview
              </p>
              <img
                src={imagePreview}
                alt="Screenshot preview"
                className="max-h-64 w-full rounded-xl border border-slate-200 object-contain bg-white"
              />
            </div>
          )}

          {ocrRunning && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span className="capitalize">{ocrStage || 'Extracting text locally...'}</span>
                <span>{ocrProgress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-royal-600 to-shield-cyan transition-all"
                  style={{ width: `${ocrProgress}%` }}
                />
              </div>
            </div>
          )}

          {ocrConfidence !== null && (
            <div className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-sky-900">OCR Extraction Confidence</span>
              <span className="font-mono font-bold text-sky-900">{ocrConfidence}%</span>
            </div>
          )}
          <p className="text-[11px] text-slate-500">
            Note: OCR confidence measures text readability only — it is completely separate from the fraud risk score.
          </p>
        </div>

        {/* Editable text + Analysis */}
        <div className="panel-card space-y-4 p-5 sm:p-6 lg:col-span-7">
          {ocrError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p>{ocrError}</p>
                {imagePreview && (
                  <button
                    type="button"
                    onClick={() =>
                      setExtractedText(
                        'CONGRATULATIONS! INSTANT LOAN APPROVED\nAmount: Rs. 2,00,000 at 0% Interest!\nNo CIBIL check. No documents needed.\nPay Rs. 999 processing fee immediately to receive your approved loan today:\nhttps://sbi-instant-loan-verify.xyz/pay'
                      )
                    }
                    className="mt-2 font-semibold text-royal-700 underline"
                  >
                    Load Demo Transcript for Manual Inspection
                  </button>
                )}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="ocr-text-edit" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              <ScanText className="h-4 w-4 text-royal-600" /> Extracted Text (Editable Before Analysis)
            </label>
            <textarea
              id="ocr-text-edit"
              rows={6}
              value={extractedText}
              onChange={(e) => setExtractedText(e.target.value)}
              placeholder="Extracted screenshot text will appear here. Correct any OCR misreads before re-analyzing..."
              className="input-field mt-2"
            />
            <button
              type="button"
              onClick={() => void handleAnalyzeCorrected()}
              disabled={!extractedText.trim()}
              className="btn-primary mt-3"
            >
              Analyze Corrected Text
            </button>
          </div>

          {scanResult && (
            <div className="space-y-4 border-t border-slate-100 pt-4">
              <div className="grid gap-4 sm:grid-cols-12 sm:items-center">
                <div className="sm:col-span-5">
                  <RiskGauge score={scanResult.riskScore} level={scanResult.riskLevel} />
                </div>
                <div className="space-y-2 sm:col-span-7">
                  <h3 className="text-sm font-bold text-slate-900">{scanResult.summary[expLang]}</h3>
                  <p className="text-xs text-slate-600">
                    Detected {scanResult.indicators.filter((i) => !i.isPositiveSignal).length} warning indicator(s) ·{' '}
                    Language: <strong className="uppercase">{scanResult.detectedLanguage}</strong>
                  </p>
                </div>
              </div>
              <HighlightedText originalText={scanResult.originalText} highlights={scanResult.highlights} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
