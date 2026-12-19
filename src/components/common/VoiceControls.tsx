import { useEffect, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import type { ExplanationLanguage } from '@/types';
import {
  getSpeechCapabilities,
  pauseSpeaking,
  resumeSpeaking,
  speakExplanation,
  stopSpeaking,
} from '@/services/speechService';

interface VoiceControlsProps {
  text: string;
  language: ExplanationLanguage;
  rate: number;
  onRateChange: (rate: number) => void;
}

export function VoiceControls({ text, language, rate, onRateChange }: VoiceControlsProps) {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [notice, setNotice] = useState<string | null>(null);
  const [caps, setCaps] = useState(() => getSpeechCapabilities());

  useEffect(() => {
    setCaps(getSpeechCapabilities());
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const handler = () => setCaps(getSpeechCapabilities());
      window.speechSynthesis.onvoiceschanged = handler;
    }
    return () => {
      stopSpeaking();
    };
  }, []);

  const handlePlay = () => {
    if (status === 'paused') {
      resumeSpeaking();
      setStatus('playing');
      return;
    }
    const res = speakExplanation(text, language, rate, () => setStatus('idle'));
    if (res.fallbackNotice) setNotice(res.fallbackNotice);
    else setNotice(null);
    setStatus(res.started ? 'playing' : 'idle');
  };

  const handlePause = () => {
    pauseSpeaking();
    setStatus('paused');
  };

  const handleStop = () => {
    stopSpeaking();
    setStatus('idle');
  };

  return (
    <div className="rounded-xl border border-royal-400/25 bg-royal-500/10 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-royal-200">
          <Volume2 className="h-4 w-4 text-royal-300" />
          <span>Voice Explanation ({language === 'ta' ? 'தமிழ்' : 'English'})</span>
          <span className="hidden rounded-full border border-white/10 bg-black/25 px-2 py-0.5 text-[10px] font-medium text-slate-300 sm:inline">
            Reads explanation only
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {status !== 'playing' ? (
            <button
              type="button"
              onClick={handlePlay}
              disabled={!caps.supported || !text}
              className="inline-flex items-center gap-1 rounded-lg bg-royal-500 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-royal-400 disabled:opacity-40"
            >
              <Play className="h-3.5 w-3.5" />
              {status === 'paused' ? 'Resume' : 'Play'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePause}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
            >
              <Pause className="h-3.5 w-3.5" />
              Pause
            </button>
          )}
          <button
            type="button"
            onClick={handleStop}
            disabled={status === 'idle'}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.12] disabled:opacity-40"
          >
            <Square className="h-3 w-3" />
            Stop
          </button>
          <label className="ml-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
            <span>{rate.toFixed(1)}×</span>
            <input
              type="range"
              min="0.7"
              max="1.4"
              step="0.1"
              value={rate}
              onChange={(e) => onRateChange(Number(e.target.value))}
              className="h-1.5 w-16 accent-royal-400"
              aria-label="Speech rate"
            />
          </label>
        </div>
      </div>

      {!caps.supported && (
        <p className="mt-2 text-[11px] text-amber-300">
          Text-to-speech is not supported in this browser. Explanations remain readable on screen.
        </p>
      )}
      {notice && <p className="mt-2 text-[11px] text-amber-300">{notice}</p>}
    </div>
  );
}
