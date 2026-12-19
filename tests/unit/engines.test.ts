import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { runHybridAnalysis } from '@/engines/scoring/analysisPipeline';
import { analyzeUrl } from '@/engines/url/urlEngine';
import { detectLanguage, normalizeText } from '@/engines/language/languageEngine';
import { lookupLender } from '@/engines/lender/lenderEngine';
import { analyzeLoanTerms, calculateLoanMetrics } from '@/engines/loan/loanEngine';
import { analyzePermissions } from '@/engines/permission/permissionEngine';
import { evaluateModelInBrowser, setModelArtifactForTest } from '@/engines/ml/mlEngine';
import { maskSensitiveInfo } from '@/utils/cn';
import { LEARNING_SCENARIOS } from '@/data/learningScenarios';
import type { ModelArtifact, SyntheticMessageSample } from '@/types';

const root = path.resolve(__dirname, '../..');
const modelArtifact = JSON.parse(
  readFileSync(path.join(root, 'public/models/scam_classifier_v1.json'), 'utf-8')
) as ModelArtifact;
const syntheticDataset = JSON.parse(
  readFileSync(path.join(root, 'public/datasets/synthetic_messages.json'), 'utf-8')
) as SyntheticMessageSample[];

describe('Kadan Kavalan — Acceptance Tests (Core Engines)', () => {
  it('TEST 01: detects fictional advance-fee loan SMS and highlights the fee demand', () => {
    setModelArtifactForTest(modelArtifact);
    const sms =
      'Congratulations! Your instant personal loan of Rs.2,00,000 is approved. Pay Rs.999 processing fee immediately to receive your approved loan: https://sbi-instant-loan-verify.xyz/apply?fee=999';
    const res = runHybridAnalysis(sms);
    expect(res.riskLevel).toBe('HIGH RISK');
    expect(res.indicators.some((i) => i.category === 'ADVANCE_FEE')).toBe(true);
    expect(res.highlights.length).toBeGreaterThan(0);
    expect(res.processingMode).toBe('ON_DEVICE_LOCAL');
  });

  it('TEST 02: legitimate loan EMI reminder is NOT flagged as high risk', () => {
    setModelArtifactForTest(modelArtifact);
    const sms =
      'Dear Customer, your home loan EMI of Rs.14,250 for account ending XX4821 is due on 05 Jan 2027. Please maintain sufficient balance. Ignore if already paid.';
    const res = runHybridAnalysis(sms);
    expect(res.riskLevel).toBe('LOW RISK');
  });

  it('TEST 02b: bank safety advisory mentioning OTP & advance fee is NOT falsely flagged', () => {
    setModelArtifactForTest(modelArtifact);
    const sms =
      'Safety alert: Our bank never asks for advance processing fees via personal UPI or OTP over phone calls. Report suspicious offers at 1930.';
    const res = runHybridAnalysis(sms);
    expect(res.riskLevel).toBe('LOW RISK');
  });

  it('TEST 03: detects and analyzes Tamil, English, and Tanglish messages', () => {
    setModelArtifactForTest(modelArtifact);
    const ta =
      'வாழ்த்துக்கள்! உங்களுக்கு ரூ.3,00,000 உடனடி கடன் ஒப்புதல். முதலில் ரூ.1,499 செயலாக்க கட்டணம் உடனே செலுத்தவும்.';
    const tanglish =
      'Urgent bro! Unga loan KYC verify panna OTP number ah udane sollunga illana cancel aayidum.';
    const en = 'Please share your ATM PIN to release Rs.50,000 loan immediately.';

    expect(detectLanguage(ta).language).toBe('ta');
    expect(detectLanguage(tanglish).language).toBe('tanglish');
    expect(detectLanguage(en).language).toBe('en');

    expect(runHybridAnalysis(ta).riskLevel).toBe('HIGH RISK');
    expect(runHybridAnalysis(tanglish).riskLevel).toBe('HIGH RISK');
    expect(runHybridAnalysis(en).riskLevel).toBe('HIGH RISK');

    // Variant normalization preserves meaningful canonical form
    expect(normalizeText('O.T.P panunga')).toContain('otp');
  });

  it('TEST 04: inspects suspicious URLs structurally without fetching', () => {
    const ipUrl = analyzeUrl('http://198.51.100.44/loan-kyc?otp=verify');
    expect(ipUrl.isIpAddress).toBe(true);
    expect(ipUrl.riskLevel).toBe('HIGH RISK');

    const lookalike = analyzeUrl('https://hdfcbank.com.instant-verify.top/login');
    expect(lookalike.hasHttps).toBe(true);
    expect(lookalike.flags.some((f) => f.code === 'BRAND_LOOKALIKE' || f.code === 'EXCESSIVE_SUBDOMAINS')).toBe(true);

    const shortener = analyzeUrl('http://bit.ly/instant-loan-999-syn');
    expect(shortener.isShortener).toBe(true);

    const puny = analyzeUrl('https://xn--sb-loan-check-9ib.xyz/verify');
    expect(puny.hasPunycodeOrUnicode).toBe(true);

    const official = analyzeUrl('https://www.sbi.co.in/web/personal-banking/loans');
    expect(official.riskLevel).toBe('LOW RISK');
  });

  it('TEST 09: lender lookup returns exact match, impersonation, no match, and insufficient info', () => {
    expect(lookupLender('State Bank of India').status).toBe('MATCH FOUND IN REFERENCE DATA');
    expect(lookupLender('BajajFastLoan').status).toBe('POSSIBLE NAME IMPERSONATION');
    expect(lookupLender('Unknown Regional Credit Co').status).toBe('NO MATCH FOUND');
    expect(lookupLender('').status).toBe('INSUFFICIENT INFORMATION');
  });

  it('TEST 10: loan terms analyzer calculates EMI accurately and flags upfront fees & mismatches', () => {
    const calc = calculateLoanMetrics({
      principalAmount: 200000,
      annualInterestRate: 11.5,
      tenureMonths: 24,
      processingFeeAmount: 2000,
    });
    expect(calc).not.toBeNull();
    expect(calc!.monthlyEmi).toBeGreaterThan(9300);
    expect(calc!.monthlyEmi).toBeLessThan(9450);

    const res = analyzeLoanTerms({
      rawOfferText:
        'Loan amount Rs. 1,00,000. Tenure 12 months. Pay Rs. 4,500 processing fee upfront before disbursement. Interest rate will be confirmed later.',
    });
    expect(res.findings.some((f) => f.type === 'UPFRONT_REQUEST')).toBe(true);
    expect(res.findings.some((f) => f.type === 'MISSING_DISCLOSURE')).toBe(true);
  });

  it('TEST 12: permission analyzer identifies excessive vs proportionate permissions', () => {
    const risky = analyzePermissions('QuickLoan', 'Loan', ['CONTACTS', 'SMS', 'ACCESSIBILITY', 'CAMERA']);
    expect(risky.riskLevel).toBe('HIGH RISK');
    expect(risky.excessivePermissions.length).toBe(3);
    expect(risky.proportionatePermissions.length).toBe(1);

    const minimal = analyzePermissions('BankApp', 'Loan', ['CAMERA', 'NOTIFICATIONS']);
    expect(minimal.riskLevel).toBe('LOW RISK');
  });

  it('TEST 15: includes at least 20 synthetic learning scenarios with bilingual explanations', () => {
    expect(LEARNING_SCENARIOS.length).toBeGreaterThanOrEqual(20);
    for (const s of LEARNING_SCENARIOS) {
      expect(s.synthetic).toBe(true);
      expect(s.explanation.en.length).toBeGreaterThan(10);
      expect(s.explanation.ta.length).toBeGreaterThan(10);
      expect(s.options.some((o) => o.isCorrect)).toBe(true);
    }
  });

  it('TEST 16: browser-native ML evaluation matches real held-out test set metrics', () => {
    const metrics = evaluateModelInBrowser(syntheticDataset, modelArtifact);
    expect(metrics.total).toBe(modelArtifact.splitCounts.test);
    expect(metrics.tp + metrics.tn + metrics.fp + metrics.fn).toBe(metrics.total);
    expect(metrics.f1).toBeGreaterThan(0.8);
    expect(metrics.precision).toBeGreaterThan(0.8);
    expect(metrics.recall).toBeGreaterThan(0.8);
  });

  it('TEST 17: returns INCONCLUSIVE when evidence is insufficient', () => {
    setModelArtifactForTest(modelArtifact);
    const res = runHybridAnalysis('Hi, please check your inquiry update tomorrow.');
    expect(res.riskLevel).toBe('INCONCLUSIVE');
    expect(res.evidenceSufficient).toBe(false);
  });

  it('Fallback: rule engine still works when ML model is unavailable', () => {
    setModelArtifactForTest(null);
    const res = runHybridAnalysis(
      'Pay Rs.999 processing fee immediately to receive your approved loan of Rs.2,00,000!'
    );
    expect(res.mlPrediction.available).toBe(false);
    expect(res.riskLevel).toBe('HIGH RISK');
    setModelArtifactForTest(modelArtifact);
  });

  it('Security: masks sensitive phone numbers and UPI IDs in report excerpts', () => {
    const masked = maskSensitiveInfo('Call +91-98765-43210 or pay fastcash@ybl with OTP 482910');
    expect(masked).not.toContain('98765');
    expect(masked).not.toContain('482910');
    expect(masked).toContain('fa***@ybl');
  });
});
