import { LENDER_REFERENCE_DATA, LENDER_REFERENCE_META } from '@/data/lenders';
import { levenshteinDistance } from '@/engines/url/urlEngine';
import type { LenderLookupResult, LenderRecord } from '@/types';

const NOISE_WORDS = /\b(limited|ltd|private|pvt|india|financial|services|corporation|corp|inc|co|official|instant|loans?|fast|credit|kyc|helpdesk|portal)\b/gi;

export function normalizeLenderName(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[.,&'’\-_/()]/g, ' ')
    .replace(NOISE_WORDS, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  const dist = levenshteinDistance(a, b);
  return Math.max(0, 1 - dist / maxLen);
}

export function lookupLender(query: string): LenderLookupResult {
  const trimmed = query.trim();
  const normalizedQuery = normalizeLenderName(trimmed);
  const rawLower = trimmed.toLowerCase().trim();

  const limitations = [
    LENDER_REFERENCE_META.disclaimer,
    LENDER_REFERENCE_META.officialVerificationGuidance,
  ];

  if (!trimmed || normalizedQuery.length < 2) {
    return {
      query: trimmed,
      normalizedQuery,
      status: 'INSUFFICIENT INFORMATION',
      explanation: {
        en: 'Enter a full bank, NBFC, or lending company name (at least 2 meaningful characters) to check against the local reference snapshot.',
        ta: 'உள்ளூர் குறிப்பு தரவில் சரிபார்க்க குறைந்தது 2 எழுத்துகள் கொண்ட வங்கி அல்லது NBFC பெயரை உள்ளிடவும்.',
      },
      limitations,
      referenceSource: LENDER_REFERENCE_META.source,
      lastUpdated: LENDER_REFERENCE_META.lastUpdated,
    };
  }

  let bestRecord: LenderRecord | undefined;
  let bestSim = 0;
  let exactMatch = false;
  let containsBrandToken = false;

  for (const record of LENDER_REFERENCE_DATA) {
    const candidates = [record.canonicalName, ...record.aliases];
    for (const c of candidates) {
      const nc = normalizeLenderName(c);
      const cl = c.toLowerCase();
      if (rawLower === cl || (normalizedQuery && normalizedQuery === nc)) {
        exactMatch = true;
        bestRecord = record;
        bestSim = 1;
        break;
      }
      const sim = Math.max(similarity(normalizedQuery, nc), similarity(rawLower, cl));
      if (sim > bestSim) {
        bestSim = sim;
        bestRecord = record;
      }
      // Impersonation pattern: e.g. "SBI Instant Cash Loan" or "BajajFastLoan"
      const GENERIC_STEMS = new Set(['state', 'bank', 'union', 'indian', 'federal', 'national', 'central', 'punjab', 'housing', 'credit', 'finance']);
      const compactRaw = rawLower.replace(/[^a-z0-9]/g, '');
      const brandStem = nc.split(' ')[0] || '';
      if (
        (nc.length >= 3 && rawLower.includes(nc) && rawLower !== cl) ||
        (brandStem.length >= 5 && !GENERIC_STEMS.has(brandStem) && compactRaw.includes(brandStem) && compactRaw !== nc.replace(/\s+/g, ''))
      ) {
        containsBrandToken = true;
        if (bestSim < 0.85) {
          bestRecord = record;
          bestSim = Math.max(bestSim, 0.78);
        }
      }
    }
    if (exactMatch) break;
  }

  if (exactMatch && bestRecord) {
    return {
      query: trimmed,
      normalizedQuery,
      status: 'MATCH FOUND IN REFERENCE DATA',
      matchedRecord: bestRecord,
      similarityScore: 1,
      explanation: {
        en: `Exact match found for "${bestRecord.canonicalName}" in the static local reference snapshot. IMPORTANT: A name match does NOT prove that a specific SMS, caller, or website genuinely represents ${bestRecord.canonicalName}.`,
        ta: `"${bestRecord.canonicalName}" என்ற பெயர் உள்ளூர் குறிப்பு தரவில் உள்ளது. முக்கியம்: பெயர் பொருந்துவதால் மட்டுமே அந்த செய்தி அல்லது அழைப்பு உண்மையானது என்று நிரூபிக்க முடியாது.`,
      },
      limitations,
      referenceSource: LENDER_REFERENCE_META.source,
      lastUpdated: LENDER_REFERENCE_META.lastUpdated,
    };
  }

  if (bestRecord && (bestSim >= 0.72 || containsBrandToken)) {
    return {
      query: trimmed,
      normalizedQuery,
      status: 'POSSIBLE NAME IMPERSONATION',
      matchedRecord: bestRecord,
      similarityScore: Number(bestSim.toFixed(2)),
      explanation: {
        en: `"${trimmed}" closely resembles "${bestRecord.canonicalName}" (${Math.round(bestSim * 100)}% name similarity) but does not match its official reference name. Verify domain (${bestRecord.officialDomain}) and spelling carefully.`,
        ta: `"${trimmed}" என்ற பெயர் "${bestRecord.canonicalName}" பெயரைப் போல தோன்றுகிறது, ஆனால் சரியாகப் பொருந்தவில்லை. அதிகாரப்பூர்வ டொமைனை (${bestRecord.officialDomain}) கவனமாகச் சரிபார்க்கவும்.`,
      },
      limitations,
      referenceSource: LENDER_REFERENCE_META.source,
      lastUpdated: LENDER_REFERENCE_META.lastUpdated,
    };
  }

  return {
    query: trimmed,
    normalizedQuery,
    status: 'NO MATCH FOUND',
    similarityScore: Number(bestSim.toFixed(2)),
    explanation: {
      en: `No match found for "${trimmed}" in this small offline reference snapshot. This does NOT mean the lender is fraudulent — smaller regulated NBFCs and cooperative banks may not appear in this demo list. Verify on rbi.org.in.`,
      ta: `"${trimmed}" என்ற பெயர் இந்த சிறிய உள்ளூர் குறிப்பு பட்டியலில் இல்லை. இதனாலேயே அந்த நிறுவனம் மோசடி என்று அர்த்தமல்ல; rbi.org.in தளத்தில் சரிபார்க்கவும்.`,
    },
    limitations,
    referenceSource: LENDER_REFERENCE_META.source,
    lastUpdated: LENDER_REFERENCE_META.lastUpdated,
  };
}
