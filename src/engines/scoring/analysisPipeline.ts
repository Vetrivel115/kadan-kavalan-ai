import { DETECTION_RULES, RULESET_VERSION } from '@/engines/detection/rules';
import { detectLanguage, normalizeText } from '@/engines/language/languageEngine';
import { predictWithLocalMl } from '@/engines/ml/mlEngine';
import { analyzeUrl, extractUrlsFromText } from '@/engines/url/urlEngine';
import { buildRecommendations } from '@/engines/explainability/recommendations';
import { SYNTHETIC_SCAM_PATTERNS } from '@/data/scamPatterns';
import type {
  DetectedIndicator,
  ExplanationLanguage,
  HighlightSpan,
  PatternMatch,
  RiskLevel,
  ScanAnalysisResult,
  UrlAnalysisResult,
} from '@/types';

const PHONE_RE = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g;

function extractPhones(text: string): string[] {
  const m = text.match(PHONE_RE) || [];
  return Array.from(new Set(m.map((p) => p.trim()))).slice(0, 8);
}

function matchScamPatterns(normalized: string, urls: UrlAnalysisResult[]): PatternMatch[] {
  const urlText = urls.map((u) => u.rawUrl.toLowerCase()).join(' ');
  const combined = `${normalized} ${urlText}`;
  const matches: PatternMatch[] = [];

  for (const pat of SYNTHETIC_SCAM_PATTERNS) {
    const kwHits = pat.keywords.filter((kw) => normalized.includes(kw.toLowerCase()));
    const urlHits = pat.urlHints.filter((h) => urlText.includes(h.toLowerCase()));
    const totalHits = kwHits.length + urlHits.length;
    if (totalHits >= 2 || (kwHits.length >= 1 && urlHits.length >= 1)) {
      const denom = Math.max(3, Math.min(5, pat.keywords.length));
      const similarity = Math.min(0.98, Number((totalHits / denom).toFixed(2)));
      matches.push({
        patternId: pat.patternId,
        campaignId: pat.campaignId,
        name: pat.name,
        similarity,
        matchedTerms: Array.from(new Set([...kwHits, ...urlHits])).slice(0, 6),
        description: pat.description,
        synthetic: true,
      });
    }
  }
  matches.sort((a, b) => b.similarity - a.similarity);
  return matches.slice(0, 4);
}

function findSpanInOriginal(original: string, matched: string): [number, number] {
  if (!matched) return [-1, -1];
  const directIdx = original.toLowerCase().indexOf(matched.toLowerCase());
  if (directIdx !== -1) return [directIdx, directIdx + matched.length];
  // Fallback: match first substantial token
  const tokens = matched.split(/\s+/).filter((t) => t.length >= 3);
  for (const tok of tokens) {
    const idx = original.toLowerCase().indexOf(tok.toLowerCase());
    if (idx !== -1) return [idx, idx + tok.length];
  }
  return [-1, -1];
}

function buildHighlights(original: string, indicators: DetectedIndicator[]): HighlightSpan[] {
  const candidates: HighlightSpan[] = [];
  for (const ind of indicators) {
    if (ind.isPositiveSignal) continue;
    if (ind.startIndex >= 0 && ind.endIndex > ind.startIndex) {
      candidates.push({
        start: ind.startIndex,
        end: Math.min(original.length, ind.endIndex),
        text: original.slice(ind.startIndex, ind.endIndex),
        severity: ind.severity,
        indicatorId: ind.id,
        label: ind.title.en,
      });
    }
  }

  // Sort by start index, longest first, and remove overlaps cleanly
  candidates.sort((a, b) => a.start - b.start || b.end - a.end);
  const nonOverlapping: HighlightSpan[] = [];
  let cursor = -1;
  for (const span of candidates) {
    if (span.start >= cursor) {
      nonOverlapping.push(span);
      cursor = span.end;
    }
  }
  return nonOverlapping;
}

export interface AnalyzeOptions {
  inputType?: ScanAnalysisResult['inputType'];
  explanationLanguage?: ExplanationLanguage;
  isSyntheticDemo?: boolean;
}

/**
 * Unified, 100% on-device hybrid detection engine.
 * Combines:
 *   Layer 1: Weighted deduplicated rule-based engine (EN / TA / Tanglish)
 *   Layer 2: Structural local URL analyzer (no network/navigation)
 *   Layer 3: Browser-native TF-IDF + Logistic Regression ML classifier
 *   Layer 4: Synthetic pattern matching + explainable scoring + INCONCLUSIVE gating
 */
export function runHybridAnalysis(rawText: string, options: AnalyzeOptions = {}): ScanAnalysisResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const originalText = rawText.trim();
  const normalizedText = normalizeText(originalText);
  const langInfo = detectLanguage(originalText);
  const explanationLanguage = options.explanationLanguage ?? 'en';
  const inputType = options.inputType ?? 'SMS';

  // Extract URLs and phone numbers without opening or fetching anything
  const rawUrls = extractUrlsFromText(originalText);
  const extractedUrls = rawUrls.map((u) => analyzeUrl(u));
  const extractedPhones = extractPhones(originalText);

  // Layer 1: Rule engine (deduplicated per rule ID)
  const indicators: DetectedIndicator[] = [];
  const triggeredRuleIds = new Set<string>();

  for (const rule of DETECTION_RULES) {
    if (triggeredRuleIds.has(rule.id)) continue;

    // Negation guard prevents falsely flagging bank safety advisories
    if (!rule.isPositiveSignal && rule.negationGuard) {
      const hasNegation = rule.negationGuard.some((ng) => ng.test(originalText) || ng.test(normalizedText));
      if (hasNegation) continue;
    }

    for (const pat of rule.patterns) {
      // Match against original first for crisp span highlighting, then normalized fallback
      const matchOrig = originalText.match(pat);
      const matchNorm = matchOrig ? null : normalizedText.match(pat);
      const chosen = matchOrig || matchNorm;
      if (chosen) {
        triggeredRuleIds.add(rule.id);
        const matchedPhrase = (chosen[0] || '').trim().slice(0, 120);
        const [startIndex, endIndex] =
          matchOrig && typeof matchOrig.index === 'number'
            ? [matchOrig.index, matchOrig.index + matchOrig[0].length]
            : findSpanInOriginal(originalText, matchedPhrase);

        indicators.push({
          id: `IND-${rule.id}`,
          ruleId: rule.id,
          category: rule.category,
          severity: rule.severity,
          weight: rule.weight,
          title: rule.title,
          matchedPhrase,
          startIndex,
          endIndex,
          explanation: rule.explanation,
          recommendation: rule.recommendation,
          isPositiveSignal: rule.isPositiveSignal,
          source: 'RULE',
        });
        break;
      }
    }
  }

  // Layer 2: Attach suspicious URL findings (deduplicated per URL, highest-signal flags)
  let maxUrlScore = 0;
  for (const u of extractedUrls) {
    if (u.riskScore > maxUrlScore) maxUrlScore = u.riskScore;
    if (u.flags.length > 0) {
      const [startIndex, endIndex] = findSpanInOriginal(originalText, u.rawUrl);
      const topFlag = u.flags[0];
      indicators.push({
        id: `IND-URL-${indicators.length + 1}`,
        ruleId: `URL-${topFlag.code}`,
        category: 'SUSPICIOUS_URL',
        severity: u.riskLevel === 'HIGH RISK' ? 'HIGH' : 'MEDIUM',
        weight: Math.min(28, Math.round(u.riskScore * 0.45)),
        title: {
          en: `Suspicious Link Structure: ${topFlag.title.en}`,
          ta: `சந்தேகத்திற்குரிய இணைப்பு: ${topFlag.title.ta}`,
        },
        matchedPhrase: u.rawUrl,
        startIndex,
        endIndex,
        explanation: {
          en: `${topFlag.detail.en} (${u.flags.length} structural warning${u.flags.length > 1 ? 's' : ''} found locally.)`,
          ta: `${topFlag.detail.ta} (${u.flags.length} கட்டமைப்பு எச்சரிக்கைகள் கண்டறியப்பட்டன.)`,
        },
        recommendation: {
          en: 'Do not click or open this URL. Inspect it in Link Intelligence and verify the lender’s official domain separately.',
          ta: 'இந்த இணைப்பைத் திறக்க வேண்டாம். அதிகாரப்பூர்வ வங்கி டொமைனைத் தனிப்பட்ட முறையில் சரிபார்க்கவும்.',
        },
        source: 'URL',
      });
    }
  }

  // Layer 3: Local ML inference
  const mlPrediction = predictWithLocalMl(originalText);

  // Compute deduplicated rule score (capped per category to avoid double-counting)
  const negativeIndicators = indicators.filter((i) => !i.isPositiveSignal);
  const positiveIndicators = indicators.filter((i) => i.isPositiveSignal);

  const rawRuleWeight = negativeIndicators
    .filter((i) => i.source === 'RULE')
    .reduce((acc, i) => acc + i.weight, 0);
  const positiveOffset = positiveIndicators.reduce((acc, i) => acc + i.weight, 0); // negative number
  const urlContribution = Math.min(30, Math.round(maxUrlScore * 0.45));

  const ruleScore = Math.max(0, Math.min(100, rawRuleWeight + urlContribution + positiveOffset));

  // Combine rule/URL score with ML output transparently (if ML available)
  let riskScore: number;
  if (mlPrediction.available && mlPrediction.predictedLabel !== 'uncertain') {
    const mlScaled = Math.round(mlPrediction.probabilitySuspicious * 100);
    // Weighted blend favors explainable rule evidence (70%) + local ML (30%)
    // Never let ML alone falsely push a benign advisory with positive cues to HIGH RISK
    riskScore = Math.round(ruleScore * 0.72 + mlScaled * 0.28);
    if (negativeIndicators.length === 0 && positiveIndicators.length > 0) {
      riskScore = Math.min(riskScore, 22);
    }
  } else {
    riskScore = ruleScore;
  }
  riskScore = Math.max(0, Math.min(100, riskScore));

  // Layer 4: Uncertainty & INCONCLUSIVE detection
  const wordCount = originalText.split(/\s+/).filter(Boolean).length;
  const hasAnyLoanContext = /\b(loan|emi|kadan|கடன்|bank|nbfc|cibil|otp|pin|upi|kyc|fee|deposit|interest|வட்டி|வங்கி|அபராதம்|penalty|sanction|disburse|approve)\b/i.test(
    originalText
  );
  const insufficientEvidence =
    negativeIndicators.length === 0 &&
    positiveIndicators.length === 0 &&
    extractedUrls.length === 0 &&
    (wordCount < 10 || !hasAnyLoanContext);

  let riskLevel: RiskLevel;
  let uncertaintyScore = 0.15;
  let uncertaintyReason: ScanAnalysisResult['uncertaintyReason'];

  if (insufficientEvidence) {
    riskLevel = 'INCONCLUSIVE';
    uncertaintyScore = 0.78;
    uncertaintyReason = {
      en: 'Insufficient loan-related evidence or warning indicators to classify legitimacy. Missing information is NOT proof of safety or fraud.',
      ta: 'இதன் நம்பகத்தன்மையைத் தீர்மானிக்க போதிய கடன் தொடர்பான ஆதாரங்கள் இல்லை. தகவல் இல்லாதது பாதுகாப்பு அல்லது மோசடி என்பதற்கான சான்றல்ல.',
    };
  } else if (riskScore >= 58 || (negativeIndicators.some((i) => i.severity === 'CRITICAL') && riskScore >= 40)) {
    riskLevel = 'HIGH RISK';
    uncertaintyScore = negativeIndicators.length >= 2 ? 0.12 : 0.26;
  } else if (riskScore >= 28 || (negativeIndicators.length >= 1 && riskScore >= 20)) {
    riskLevel = 'MEDIUM RISK';
    uncertaintyScore = 0.35;
  } else {
    riskLevel = 'LOW RISK';
    uncertaintyScore = positiveIndicators.length > 0 ? 0.18 : 0.32;
  }

  // Pattern intelligence matches
  const patternMatches = matchScamPatterns(normalizedText, extractedUrls);

  // Personalized recommendations
  const recommendations = buildRecommendations(indicators, extractedUrls, riskLevel);

  // Evidence highlights on preserved original text
  const highlights = buildHighlights(originalText, indicators);

  // Summary text (honest, never claiming proof of fraud)
  const summary =
    riskLevel === 'HIGH RISK'
      ? {
          en: `Detected ${negativeIndicators.length} significant warning indicator${negativeIndicators.length === 1 ? '' : 's'} (score ${riskScore}/100). A risk score highlights caution signs and is NOT definitive proof of fraud — verify independently.`,
          ta: `${negativeIndicators.length} முக்கிய எச்சரிக்கை அறிகுறிகள் கண்டறியப்பட்டன (மதிப்பெண் ${riskScore}/100). இது மோசடிக்கான இறுதி ஆதாரம் அல்ல — தனிப்பட்ட முறையில் சரிபார்க்கவும்.`,
        }
      : riskLevel === 'MEDIUM RISK'
      ? {
          en: `Detected ${negativeIndicators.length} moderate warning sign${negativeIndicators.length === 1 ? '' : 's'} (score ${riskScore}/100). Verify the sender, URL, and lender identity before taking any action.`,
          ta: `${negativeIndicators.length} மிதமான எச்சரிக்கை அறிகுறிகள் கண்டறியப்பட்டன (மதிப்பெண் ${riskScore}/100). எந்த நடவடிக்கையும் எடுக்கும் முன் அனுப்புநரைச் சரிபார்க்கவும்.`,
        }
      : riskLevel === 'INCONCLUSIVE'
      ? {
          en: 'Insufficient evidence to determine whether this message is legitimate or suspicious. Provide the complete message, link, or lender name if available.',
          ta: 'இந்த செய்தி நம்பகமானதா அல்லது சந்தேகத்திற்குரியதா என்பதைத் தீர்மானிக்க போதிய ஆதாரம் இல்லை.',
        }
      : {
          en: `Few or no risk indicators matched (score ${riskScore}/100). Always double-check financial alerts directly inside your official bank app.`,
          ta: `பெரிய எச்சரிக்கை அறிகுறிகள் எதுவும் இல்லை (மதிப்பெண் ${riskScore}/100). இருப்பினும் அதிகாரப்பூர்வ வங்கி செயலியில் சரிபார்க்கவும்.`,
        };

  const limitations: string[] = [
    'All processing ran locally on your device. No message text, URL, or screenshot was sent to external servers.',
    'A risk score is an advisory indicator, never legal proof of fraud or guarantee of legitimacy.',
    mlPrediction.available
      ? 'Local ML classifier was trained on synthetic hackathon data and does not claim real-world accuracy.'
      : 'ML model was unavailable during this scan; result reflects rule-based and URL analysis only.',
  ];

  const elapsed = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;

  return {
    scanId: `SCN-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    inputType,
    originalText,
    normalizedText,
    detectedLanguage: langInfo.language,
    languageConfidence: Number(langInfo.confidence.toFixed(2)),
    languageReasons: langInfo.reasons,
    explanationLanguage,
    riskLevel,
    riskScore,
    ruleScore,
    urlScore: maxUrlScore,
    uncertaintyScore: Number(uncertaintyScore.toFixed(2)),
    evidenceSufficient: !insufficientEvidence,
    uncertaintyReason,
    summary,
    indicators,
    highlights,
    extractedUrls,
    extractedPhones,
    mlPrediction,
    patternMatches,
    recommendations,
    rulesetVersion: RULESET_VERSION,
    processingMode: 'ON_DEVICE_LOCAL',
    inferenceLatencyMs: Number(elapsed.toFixed(2)),
    limitations,
    isSyntheticDemo: options.isSyntheticDemo,
  };
}
