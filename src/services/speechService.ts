import type { ExplanationLanguage } from '@/types';

export interface SpeechStatus {
  supported: boolean;
  hasTamilVoice: boolean;
  hasEnglishVoice: boolean;
  speaking: boolean;
  paused: boolean;
}

export function getSpeechCapabilities(): Pick<SpeechStatus, 'supported' | 'hasTamilVoice' | 'hasEnglishVoice'> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, hasTamilVoice: false, hasEnglishVoice: false };
  }
  const voices = window.speechSynthesis.getVoices();
  const hasTamilVoice = voices.some((v) => v.lang.toLowerCase().startsWith('ta'));
  const hasEnglishVoice = voices.some((v) => v.lang.toLowerCase().startsWith('en'));
  return { supported: true, hasTamilVoice, hasEnglishVoice };
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function pauseSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume();
  }
}

export function speakExplanation(
  text: string,
  lang: ExplanationLanguage,
  rate = 1,
  onEnd?: () => void
): { started: boolean; fallbackNotice?: string } {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {
      started: false,
      fallbackNotice: 'Browser speech synthesis is unavailable on this device. Please read the on-screen explanation.',
    };
  }

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = Math.max(0.6, Math.min(1.6, rate));
  utter.pitch = 1;

  const voices = window.speechSynthesis.getVoices();
  let fallbackNotice: string | undefined;

  if (lang === 'ta') {
    const taVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ta'));
    if (taVoice) {
      utter.voice = taVoice;
      utter.lang = taVoice.lang;
    } else {
      utter.lang = 'ta-IN';
      fallbackNotice =
        'No dedicated Tamil voice pack was detected in your browser; using system default speech fallback. Install a Tamil OS voice for best pronunciation.';
    }
  } else {
    const enVoice =
      voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (enVoice) {
      utter.voice = enVoice;
      utter.lang = enVoice.lang;
    } else {
      utter.lang = 'en-IN';
    }
  }

  if (onEnd) {
    utter.onend = onEnd;
    utter.onerror = onEnd;
  }

  window.speechSynthesis.speak(utter);
  return { started: true, fallbackNotice };
}
