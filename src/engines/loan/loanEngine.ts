import type { LoanAnalysisResult, LoanCalculation, LoanFinding, LoanTermsInput, RiskLevel } from '@/types';

function parseAmount(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/[,₹\s]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export function extractLoanTermsFromText(text: string): LoanTermsInput {
  const out: LoanTermsInput = { rawOfferText: text };

  const amtMatch = text.match(/(?:loan amount|approved|sanctioned|amount)\s*(?:of|:|is)?\s*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d+)?)/i);
  if (amtMatch) out.principalAmount = parseAmount(amtMatch[1]);

  const rateMatch = text.match(/(?:interest rate|interest|roi|apr)\s*(?:of|:|at|is)?\s*(\d+(?:\.\d+)?)\s*%/i) || text.match(/\b(\d+(?:\.\d+)?)\s*%\s*(?:interest|p\.?a\.?|per annum)/i);
  if (rateMatch) out.annualInterestRate = Number(rateMatch[1]);

  const tenureMonthsMatch = text.match(/(?:tenure|period|repayment)\s*(?:of|:|is|for)?\s*(\d+)\s*months?/i) || text.match(/\bfor\s+(\d+)\s*months?\b/i);
  const tenureYearsMatch = text.match(/(?:tenure|period|repayment)\s*(?:of|:|is|for)?\s*(\d+)\s*years?/i);
  if (tenureMonthsMatch) out.tenureMonths = Number(tenureMonthsMatch[1]);
  else if (tenureYearsMatch) out.tenureMonths = Number(tenureYearsMatch[1]) * 12;

  const feeMatch = text.match(/(?:processing fee|admin fee)\s*(?:of|:|is)?\s*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d+)?)/i);
  if (feeMatch) out.processingFeeAmount = parseAmount(feeMatch[1]);

  const emiMatch = text.match(/\bemi\s*(?:of|:|is)?\s*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d+)?)/i);
  if (emiMatch) out.statedEmi = parseAmount(emiMatch[1]);

  const upfrontMatch = text.match(/(?:pay|send|upfront payment|advance fee|upfront)\s*(?:of|:|is)?\s*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d+)?)\s*(?:processing|advance|upfront|fee|deposit)?/i);
  if (upfrontMatch && /(upfront|advance|before disbursement|today to activate)/i.test(text)) {
    out.upfrontPaymentRequested = parseAmount(upfrontMatch[1]);
  }

  const addMatch = text.match(/(?:additional charges?|other charges?)\s*(?:of|:|is)?\s*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d+)?)/i);
  if (addMatch) out.additionalCharges = parseAmount(addMatch[1]);

  const lateMatch = text.match(/(?:late\s*(?:payment)?\s*penalt(?:y|ies))\s*[:\-]?\s*([^\n.]+)/i);
  if (lateMatch) out.latePaymentPenalty = lateMatch[1].trim();

  const lenderMatch = text.match(/SIMULATION\s*[—–-]\s*([^:]+):/i);
  if (lenderMatch) out.lenderName = lenderMatch[1].trim();

  return out;
}

export function calculateLoanMetrics(input: LoanTermsInput): LoanCalculation | null {
  const P = input.principalAmount;
  const rAnnual = input.annualInterestRate;
  const n = input.tenureMonths;
  if (P === undefined || P <= 0 || rAnnual === undefined || rAnnual < 0 || n === undefined || n <= 0) {
    return null;
  }

  const rMonthly = rAnnual / 12 / 100;
  let monthlyEmi: number;
  if (rMonthly === 0) {
    monthlyEmi = P / n;
  } else {
    const pow = Math.pow(1 + rMonthly, n);
    monthlyEmi = (P * rMonthly * pow) / (pow - 1);
  }

  const totalRepayment = monthlyEmi * n;
  const totalInterest = Math.max(0, totalRepayment - P);
  const feeAmt =
    input.processingFeeAmount !== undefined
      ? input.processingFeeAmount
      : input.processingFeePercent !== undefined
      ? (P * input.processingFeePercent) / 100
      : 0;
  const addCharges = input.additionalCharges ?? 0;
  const upfront = input.upfrontPaymentRequested ?? 0;
  const totalDisclosedCharges = feeAmt + addCharges + upfront;

  return {
    principalAmount: Math.round(P),
    annualInterestRate: rAnnual,
    tenureMonths: n,
    monthlyEmi: Math.round(monthlyEmi),
    totalInterest: Math.round(totalInterest),
    totalRepayment: Math.round(totalRepayment),
    totalDisclosedCharges: Math.round(totalDisclosedCharges),
    effectiveOutflow: Math.round(totalRepayment + totalDisclosedCharges),
    assumptions: [
      'Uses standard monthly reducing-balance EMI formula: EMI = P × r × (1+r)^n / ((1+r)^n - 1).',
      'Assumes fixed interest rate across the full tenure and equal monthly installments.',
      'Excludes taxes (GST on fees), insurance bundles, or variable late-payment penalties unless explicitly entered.',
    ],
  };
}

export function analyzeLoanTerms(input: LoanTermsInput): LoanAnalysisResult {
  const merged: LoanTermsInput = input.rawOfferText
    ? { ...extractLoanTermsFromText(input.rawOfferText), ...stripUndefined(input) }
    : { ...input };

  const calculation = calculateLoanMetrics(merged);
  const findings: LoanFinding[] = [];
  let score = 0;

  // Check essential missing disclosures
  if (merged.annualInterestRate === undefined) {
    score += 22;
    findings.push({
      id: 'LN-MISS-INT',
      severity: 'HIGH',
      type: 'MISSING_DISCLOSURE',
      title: { en: 'Missing Interest Rate Disclosure', ta: 'வட்டி விகித விவரம் இல்லை' },
      detail: {
        en: 'No clear annual interest rate (APR / % p.a.) was disclosed. Always demand the Key Fact Statement before agreeing to any loan.',
        ta: 'ஆண்டு வட்டி விகிதம் (APR) தெளிவாகக் குறிப்பிடப்படவில்லை. ஒப்புக்கொள்ளும் முன் Key Fact Statement கேளுங்கள்.',
      },
    });
  }

  if (merged.tenureMonths === undefined) {
    score += 12;
    findings.push({
      id: 'LN-MISS-TEN',
      severity: 'MEDIUM',
      type: 'MISSING_DISCLOSURE',
      title: { en: 'Missing Repayment Tenure', ta: 'திருப்பிச் செலுத்தும் காலம் குறிப்பிடப்படவில்லை' },
      detail: {
        en: 'Repayment period (months) was not stated, making total cost comparison difficult.',
        ta: 'திருப்பிச் செலுத்தும் மாதங்கள் குறிப்பிடப்படாததால் மொத்த செலவைக் கணக்கிட இயலாது.',
      },
    });
  }

  if (!merged.latePaymentPenalty) {
    score += 6;
    findings.push({
      id: 'LN-MISS-LATE',
      severity: 'LOW',
      type: 'MISSING_DISCLOSURE',
      title: { en: 'Late Payment Penalty Not Stated', ta: 'தாமத அபராத விவரம் இல்லை' },
      detail: {
        en: 'Verify exact overdue penalties and grace periods in the written agreement.',
        ta: 'ஒப்பந்தத்தில் தாமத கட்டணம் மற்றும் சலுகை நாட்களைச் சரிபார்க்கவும்.',
      },
    });
  }

  // Upfront payment warning
  if (merged.upfrontPaymentRequested && merged.upfrontPaymentRequested > 0) {
    score += 36;
    findings.push({
      id: 'LN-UPFRONT',
      severity: 'CRITICAL',
      type: 'UPFRONT_REQUEST',
      title: { en: `Upfront Payment Requested (₹${merged.upfrontPaymentRequested.toLocaleString('en-IN')})`, ta: `முன்பணக் கோரிக்கை (₹${merged.upfrontPaymentRequested.toLocaleString('en-IN')})` },
      detail: {
        en: 'Asking borrowers to pay fees BEFORE disbursement is a strong warning sign. Legitimate lenders deduct transparent processing fees directly from disbursement or invoice formally.',
        ta: 'கடன் வழங்கும் முன்பே பணம் செலுத்தக் கேட்பது தீவிர எச்சரிக்கை அறிகுறியாகும்.',
      },
    });
  }

  // High processing fee warning (NOT declared fraudulent on fee alone!)
  const totalFee = (merged.processingFeeAmount ?? 0) + (merged.additionalCharges ?? 0);
  if (merged.principalAmount && merged.principalAmount > 0 && totalFee > 0) {
    const feePct = (totalFee / merged.principalAmount) * 100;
    if (feePct >= 8) {
      score += 20;
      findings.push({
        id: 'LN-FEE-HIGH',
        severity: 'HIGH',
        type: 'FEE_WARNING',
        title: { en: `Unusually High Fees (${feePct.toFixed(1)}% of Principal)`, ta: `மிக அதிக கட்டணங்கள் (${feePct.toFixed(1)}%)` },
        detail: {
          en: `Disclosed fees total ₹${totalFee.toLocaleString('en-IN')} (${feePct.toFixed(1)}% of loan amount). A high fee alone does not prove fraud or a regulatory violation, but it warrants careful comparison.`,
          ta: `மொத்த கட்டணங்கள் கடன் தொகையில் ${feePct.toFixed(1)}% ஆகும். அதிக கட்டணம் மட்டுமே மோசடி ஆதாரம் அல்ல என்றாலும் கவனமாக ஒப்பிடுங்கள்.`,
        },
      });
    } else if (feePct >= 4) {
      score += 10;
      findings.push({
        id: 'LN-FEE-MOD',
        severity: 'MEDIUM',
        type: 'FEE_WARNING',
        title: { en: `Elevated Fee Ratio (${feePct.toFixed(1)}% of Principal)`, ta: `சற்று அதிக கட்டண விகிதம் (${feePct.toFixed(1)}%)` },
        detail: {
          en: 'Compare total effective charges across multiple regulated lenders before proceeding.',
          ta: 'தொடர்வதற்கு முன் பிற வங்கிகளுடன் மொத்த கட்டணங்களை ஒப்பிடவும்.',
        },
      });
    }
  }

  // Contradiction: 0% interest claim + large fee
  if (merged.annualInterestRate === 0 && totalFee > 0 && merged.principalAmount && totalFee / merged.principalAmount >= 0.05) {
    score += 22;
    findings.push({
      id: 'LN-CONTRA-ZERO',
      severity: 'HIGH',
      type: 'CONSISTENCY_WARNING',
      title: { en: '0% Interest Claim Offset by High Fees', ta: '0% வட்டி கூற்றுடன் அதிக மறைமுகக் கட்டணம்' },
      detail: {
        en: 'Advertising 0% interest while charging high upfront/processing fees effectively acts as hidden borrowing cost.',
        ta: '0% வட்டி என்று விளம்பரப்படுத்தி அதிக செயலாக்க கட்டணம் வசூலிப்பது மறைமுக வட்டிச் செலவாகும்.',
      },
    });
  }

  // High interest rate note (carefully distinguishing from fraud)
  if (merged.annualInterestRate !== undefined && merged.annualInterestRate >= 30) {
    score += 14;
    findings.push({
      id: 'LN-RATE-NOTE',
      severity: 'MEDIUM',
      type: 'TERM_NOTE',
      title: { en: `Very High Stated Interest Rate (${merged.annualInterestRate}% p.a.)`, ta: `மிக அதிக வட்டி விகிதம் (${merged.annualInterestRate}%)` },
      detail: {
        en: 'Short-tenure digital loans can carry high APRs. A high interest rate alone is NOT automatically fraud or illegal, so evaluate affordability carefully.',
        ta: 'அதிக வட்டி விகிதம் மட்டுமே மோசடி என்று அர்த்தமல்ல; ஆனால் திருப்பிச் செலுத்தும் திறனைக் கவனமாக மதிப்பிடுங்கள்.',
      },
    });
  }

  // Consistency check: stated EMI vs calculated EMI
  if (calculation && merged.statedEmi !== undefined && merged.statedEmi > 0) {
    const diff = Math.abs(merged.statedEmi - calculation.monthlyEmi);
    const pctDiff = diff / Math.max(1, calculation.monthlyEmi);
    if (pctDiff > 0.06) {
      score += 18;
      findings.push({
        id: 'LN-EMI-MISMATCH',
        severity: 'HIGH',
        type: 'CONSISTENCY_WARNING',
        title: { en: 'EMI Calculation Mismatch Detected', ta: 'EMI கணக்கீட்டு முரண்பாடு' },
        detail: {
          en: `Stated EMI (₹${merged.statedEmi.toLocaleString('en-IN')}) differs from the reducing-balance estimate (₹${calculation.monthlyEmi.toLocaleString('en-IN')}) by ${(pctDiff * 100).toFixed(1)}%. Ask whether flat-rate interest or hidden charges are bundled.`,
          ta: `குறிப்பிடப்பட்ட EMI (₹${merged.statedEmi.toLocaleString('en-IN')}) மதிப்பிடப்பட்ட EMI (₹${calculation.monthlyEmi.toLocaleString('en-IN')}) விட ${(pctDiff * 100).toFixed(1)}% வேறுபடுகிறது.`,
        },
      });
    }
  }

  const extractedFieldsCount = [
    merged.principalAmount,
    merged.annualInterestRate,
    merged.tenureMonths,
    merged.processingFeeAmount ?? merged.processingFeePercent,
    merged.statedEmi,
    merged.latePaymentPenalty,
    merged.upfrontPaymentRequested,
  ].filter((v) => v !== undefined && v !== '').length;

  const riskScore = Math.min(100, score);
  const riskLevel: RiskLevel =
    extractedFieldsCount < 2
      ? 'INCONCLUSIVE'
      : riskScore >= 50
      ? 'HIGH RISK'
      : riskScore >= 22
      ? 'MEDIUM RISK'
      : 'LOW RISK';

  return {
    extracted: merged,
    calculation,
    findings,
    riskLevel,
    riskScore,
    extractedFieldsCount,
    limitations: [
      'A high interest rate or processing fee is flagged as a cost warning — NOT declared illegal or fraudulent.',
      'Automated text extraction handles common English offer formats; always verify extracted numbers manually.',
      'Calculation assumes standard monthly reducing-balance compounding.',
    ],
  };
}

function stripUndefined(obj: LoanTermsInput): Partial<LoanTermsInput> {
  const out: Partial<LoanTermsInput> = {};
  (Object.keys(obj) as Array<keyof LoanTermsInput>).forEach((k) => {
    if (obj[k] !== undefined && obj[k] !== '') {
      // @ts-expect-error dynamic assignment on safe partial
      out[k] = obj[k];
    }
  });
  return out;
}
