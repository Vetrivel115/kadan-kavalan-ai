import type { LanguageCode } from '@/types';

// Unicode ranges for extensible Indian language architecture
export const LANGUAGE_ADAPTERS = [
  { code: 'en', name: 'English', nativeName: 'English', status: 'ACTIVE' as const },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', status: 'ACTIVE' as const },
  { code: 'tanglish', name: 'Tanglish', nativeName: 'Tanglish (Tamil in Latin)', status: 'ACTIVE' as const },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', status: 'PLANNED' as const },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', status: 'PLANNED' as const },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', status: 'PLANNED' as const },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', status: 'PLANNED' as const },
];

const TANGLISH_LEXICON = new Set([
  'unga', 'ungalukku', 'ungaluku', 'ungal', 'kidaika', 'kidaikum', 'mudhala', 'mudhal',
  'pannunga', 'pannala', 'pannuvom', 'panniten', 'pannathinga', 'panna', 'panni',
  'udane', 'ippo', 'ippove', 'illana', 'illama', 'illa', 'iruku', 'irukku', 'kattunga',
  'kattala', 'anuppunga', 'anupuna', 'anuppuvom', 'sollunga', 'vandha', 'vandhirukkum',
  'varum', 'kadan', 'vatti', 'panam', 'kudunga', 'kelunga', 'indha', 'adha', 'appo',
  'dhan', 'aayiduchu', 'aagum', 'aayidum', 'apram', 'matrum', 'ellarukum', 'ellarum',
  'nalaiku', 'innaiku', 'yaarkitayum', 'vendam', 'munnadi', 'thanga', 'macha', 'anru',
  'venuma', 'poduvom', 'kooda', 'kuda', 'vachikonga', 'vachirunga', 'paathukonga',
  'pannidunga', 'pannikalam', 'pannikonga', 'varavum',
]);

// Common Tanglish spelling variations mapped to canonical forms for matching
const TANGLISH_VARIANTS: Array<[RegExp, string]> = [
  [/\b(ungalku|ungaluku|ungaluk)\b/gi, 'ungalukku'],
  [/\b(pannuga|panunga|panungga)\b/gi, 'pannunga'],
  [/\b(anupunga|anupungga|anupuga)\b/gi, 'anuppunga'],
  [/\b(kattuga|katunga)\b/gi, 'kattunga'],
  [/\b(udaney|udanee|oodane)\b/gi, 'udane'],
  [/\b(mudhalil|muthala|muthal)\b/gi, 'mudhala'],
  [/\b(aayidichi|aiduchu|ayiduchu)\b/gi, 'aayiduchu'],
  [/\b(soluga|solungga)\b/gi, 'sollunga'],
  [/\b(illaina|illati|ilana)\b/gi, 'illana'],
  [/\b(kuduga|kudungga)\b/gi, 'kudunga'],
  [/\b(rs\.?|inr)\s*/gi, 'rs '],
  [/₹\s*/g, 'rs '],
  [/\b0\s*percent\b/gi, '0%'],
];

const ZERO_WIDTH_RE = /[\u200B-\u200D\uFEFF\u00AD]/g;
const TAMIL_CHAR_RE = /[\u0B80-\u0BFF]/g;
const LATIN_WORD_RE = /[a-zA-Z]{2,}/g;

/**
 * Normalizes text for rule matching while NEVER discarding original text.
 */
export function normalizeText(raw: string): string {
  let out = raw.normalize('NFKC').replace(ZERO_WIDTH_RE, '');
  // Normalize smart quotes and dashes
  out = out.replace(/[“”‘’]/g, "'").replace(/[–—]/g, '-');
  // Collapse excessive whitespace
  out = out.replace(/\s+/g, ' ').trim();
  // Apply Tanglish variant canonicalization on a lowercased copy
  let canon = out.toLowerCase();
  for (const [pattern, replacement] of TANGLISH_VARIANTS) {
    canon = canon.replace(pattern, replacement);
  }
  // Remove simple obfuscation dots/stars inside suspicious keywords like o.t.p or f*e*e
  canon = canon.replace(/\bo[\s.*_-]+t[\s.*_-]+p\b/gi, 'otp');
  canon = canon.replace(/\bp[\s.*_-]+i[\s.*_-]+n\b/gi, 'pin');
  canon = canon.replace(/\bk[\s.*_-]+y[\s.*_-]+c\b/gi, 'kyc');
  return canon.replace(/\s+/g, ' ').trim();
}

export interface LanguageDetectionOutput {
  language: LanguageCode;
  confidence: number;
  reasons: string[];
  tamilRatio: number;
  tanglishHits: string[];
}

export function detectLanguage(text: string): LanguageDetectionOutput {
  const clean = text.replace(ZERO_WIDTH_RE, '').trim();
  if (!clean) {
    return { language: 'unknown', confidence: 0, reasons: ['Empty text'], tamilRatio: 0, tanglishHits: [] };
  }

  const letters = clean.replace(/[\s\d\p{P}\p{S}]/gu, '');
  const tamilMatches = clean.match(TAMIL_CHAR_RE) || [];
  const tamilCount = tamilMatches.length;
  const tamilRatio = letters.length > 0 ? tamilCount / letters.length : 0;

  const latinWords = (clean.toLowerCase().match(LATIN_WORD_RE) || []);
  const tanglishHits = Array.from(new Set(latinWords.filter((w) => TANGLISH_LEXICON.has(w))));
  const tanglishRatio = latinWords.length > 0 ? tanglishHits.length / latinWords.length : 0;

  const reasons: string[] = [];

  if (tamilRatio >= 0.45) {
    reasons.push(`Tamil Unicode script share is ${(tamilRatio * 100).toFixed(0)}%.`);
    if (latinWords.length >= 3 && tamilRatio < 0.72) {
      reasons.push(`Contains ${latinWords.length} Latin-script terms (code-mixed).`);
      return {
        language: 'mixed',
        confidence: 0.88,
        reasons,
        tamilRatio,
        tanglishHits,
      };
    }
    return {
      language: 'ta',
      confidence: Math.min(0.98, 0.72 + tamilRatio * 0.28),
      reasons,
      tamilRatio,
      tanglishHits,
    };
  }

  if (tamilCount >= 2 && latinWords.length >= 2) {
    reasons.push(`Detected both Tamil script (${tamilCount} chars) and Latin script (${latinWords.length} words).`);
    if (tanglishHits.length > 0) {
      reasons.push(`Tanglish terms matched: ${tanglishHits.slice(0, 4).join(', ')}.`);
    }
    return {
      language: 'mixed',
      confidence: 0.9,
      reasons,
      tamilRatio,
      tanglishHits,
    };
  }

  if (tanglishHits.length >= 2 || (tanglishHits.length >= 1 && tanglishRatio >= 0.12)) {
    reasons.push(`Matched Tanglish lexicon words: ${tanglishHits.slice(0, 5).join(', ')}.`);
    return {
      language: 'tanglish',
      confidence: Math.min(0.95, 0.62 + tanglishRatio * 0.9),
      reasons,
      tamilRatio,
      tanglishHits,
    };
  }

  if (latinWords.length >= 1) {
    reasons.push('Dominantly Latin script without Tamil/Tanglish markers.');
    return {
      language: 'en',
      confidence: Math.min(0.92, 0.65 + (latinWords.length / (latinWords.length + 4)) * 0.3),
      reasons,
      tamilRatio,
      tanglishHits,
    };
  }

  return {
    language: 'unknown',
    confidence: 0.2,
    reasons: ['Insufficient linguistic characters to determine language reliably.'],
    tamilRatio,
    tanglishHits,
  };
}
