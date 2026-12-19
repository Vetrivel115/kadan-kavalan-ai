import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { runHybridAnalysis } from '@/engines/scoring/analysisPipeline';
import { analyzeUrl, extractUrlsFromText } from '@/engines/url/urlEngine';
import { detectLanguage, normalizeText } from '@/engines/language/languageEngine';
import { lookupLender } from '@/engines/lender/lenderEngine';
import { analyzeLoanTerms, calculateLoanMetrics } from '@/engines/loan/loanEngine';
import { analyzePermissions } from '@/engines/permission/permissionEngine';
import { evaluateModelInBrowser, predictWithLocalMl, setModelArtifactForTest } from '@/engines/ml/mlEngine';
import { maskSensitiveInfo, validateImageFile, validateTextDocFile } from '@/utils/cn';
import type { ModelArtifact, SyntheticMessageSample } from '@/types';

const root = path.resolve(__dirname, '../..');
const modelArtifact = JSON.parse(
  readFileSync(path.join(root, 'public/models/scam_classifier_v1.json'), 'utf-8')
) as ModelArtifact;
const syntheticDataset = JSON.parse(
  readFileSync(path.join(root, 'public/datasets/synthetic_messages.json'), 'utf-8')
) as SyntheticMessageSample[];

function calcMetrics(rows: Array<{ actual: boolean; pred: boolean }>) {
  let tp = 0, tn = 0, fp = 0, fn = 0;
  for (const r of rows) {
    if (r.actual && r.pred) tp++;
    else if (!r.actual && !r.pred) tn++;
    else if (!r.actual && r.pred) fp++;
    else fn++;
  }
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  const fpr = fp + tn ? fp / (fp + tn) : 0;
  return { total: rows.length, tp, tn, fp, fn, precision, recall, f1, fpr };
}

describe('QA Comprehensive Suite — Messages, URLs, Language, Risk, Safety', () => {
  it('MSG-007/008/009/010/011/015: handles long input, Unicode, XSS, multi-URL, dedup, and isolation', () => {
    setModelArtifactForTest(modelArtifact);
    // Long input
    const longMsg = 'Dear customer please review your loan statement. '.repeat(220);
    const rLong = runHybridAnalysis(longMsg);
    expect(rLong.riskScore).toBeGreaterThanOrEqual(0);
    expect(rLong.riskScore).toBeLessThanOrEqual(100);

    // XSS payload treated strictly as plain text
    const xss = `<script>alert('xss')</script><img src=x onerror=alert(1)> Pay Rs.999 processing fee immediately`;
    const rXss = runHybridAnalysis(xss);
    expect(rXss.riskLevel).toBe('HIGH RISK');
    expect(rXss.originalText).toContain('<script>');

    // Multiple URLs extracted cleanly
    const multi = 'Check http://bit.ly/a-syn and https://sbi-instant.xyz/pay?fee=999 now';
    expect(extractUrlsFromText(multi).length).toBe(2);

    // Duplicate rule triggers are NOT double-counted
    const dup =
      'Pay Rs.999 processing fee now! Pay Rs.1499 registration fee now! Pay Rs.2000 security deposit now!';
    const rDup = runHybridAnalysis(dup);
    const afRules = rDup.indicators.filter((i) => i.ruleId === 'RULE-AF-01');
    expect(afRules.length).toBe(1);

    // Scan isolation: second clean scan must not inherit first scan indicators
    const clean = runHybridAnalysis('Hi, please check your inquiry update tomorrow.');
    expect(clean.indicators.length).toBe(0);
    expect(clean.riskLevel).toBe('INCONCLUSIVE');
  });

  it('URL-001..015: comprehensive structural URL checks without fetching', () => {
    expect(analyzeUrl('https://www.sbi.co.in/web/personal-banking/loans').riskLevel).toBe('LOW RISK');
    // Plain HTTP alone is MEDIUM/LOW, not auto-classified HIGH/malicious!
    expect(analyzeUrl('http://example.com/info').riskLevel).not.toBe('HIGH RISK');
    expect(analyzeUrl('http://198.51.100.44/loan-kyc?otp=verify').isIpAddress).toBe(true);
    expect(analyzeUrl('http://bit.ly/demo-loan').isShortener).toBe(true);
    expect(analyzeUrl('https://xn--sb-loan-check-9ib.xyz/verify').hasPunycodeOrUnicode).toBe(true);
    expect(analyzeUrl('https://hdfcbank.com.instant-verify.top/login').subdomains.length).toBeGreaterThanOrEqual(2);
    expect(analyzeUrl('https://example.com/a%20%21%22%23%24%25').flags.some((f) => f.code === 'HEAVY_ENCODING')).toBe(true);
    expect(analyzeUrl('https://example.com/loan?otp=123&redirect=http://203.0.113.1').suspiciousParams.length).toBeGreaterThan(0);
    expect(analyzeUrl('https://example.com:8443/pay').flags.some((f) => f.code === 'NON_STANDARD_PORT')).toBe(true);
    expect(analyzeUrl('https://trusted.com@evil.xyz/login').hasAtSymbol).toBe(true);
    expect(analyzeUrl('https://loan-free.click/app.apk').flags.some((f) => f.code === 'APK_DOWNLOAD')).toBe(true);
    expect(analyzeUrl('http://[::1]/x').isIpAddress).toBe(true);
    expect(analyzeUrl('not a valid url ://').riskLevel).toBe('INCONCLUSIVE');
    expect(analyzeUrl('').isValidSyntax).toBe(false);
    expect(analyzeUrl('https://example.com/' + 'a'.repeat(1200)).isValidSyntax).toBe(true);
  });

  it('LANG-001..015: language detection, Tanglish normalization & obfuscation', () => {
    expect(detectLanguage('வணக்கம் உங்கள் கடன் கணக்கு விவரம்').language).toBe('ta');
    expect(detectLanguage('Dear customer your statement is ready').language).toBe('en');
    expect(detectLanguage('Unga loan EMI udane kattunga bro').language).toBe('tanglish');
    expect(detectLanguage('URGENT கடன் அறிவிப்பு: processing fee Rs.999 pay pannunga').language).toBe('mixed');
    expect(detectLanguage('12345 !!!').language).toBe('unknown');
    expect(normalizeText('O.T.P  P*I*N  K_Y_C  ungalku panunga')).toContain('otp');
    expect(normalizeText('₹999 rs.500')).toContain('rs 999');
  });

  it('SAFE-001..007: tailored recommendations and official reporting channels', () => {
    setModelArtifactForTest(modelArtifact);
    const res = runHybridAnalysis(
      'Final warning! Share your OTP and pay Rs.999 processing fee immediately or legal notice will be sent: http://198.51.100.44/pay'
    );
    const ids = res.recommendations.map((r) => r.id);
    expect(ids).toContain('REC-OTP');
    expect(ids).toContain('REC-FEE');
    expect(ids).toContain('REC-URL');
    expect(ids).toContain('REC-THR');
    expect(ids).toContain('REC-EMRG');
    expect(res.recommendations.some((r) => r.isOfficialChannel && r.detail.en.includes('1930'))).toBe(true);
  });

  it('LENDER-001..010: generic stems do not trigger false impersonation warnings', () => {
    expect(lookupLender('State Bank of India').status).toBe('MATCH FOUND IN REFERENCE DATA');
    expect(lookupLender('HDFC-KYC Verify').status).toBe('POSSIBLE NAME IMPERSONATION');
    expect(lookupLender('BajajFastLoan').status).toBe('POSSIBLE NAME IMPERSONATION');
    expect(lookupLender('Unknown Regional Credit Co').status).toBe('NO MATCH FOUND');
    expect(lookupLender('Cooperative State Savings').status).toBe('NO MATCH FOUND');
    expect(lookupLender('A').status).toBe('INSUFFICIENT INFORMATION');
    expect(lookupLender('').status).toBe('INSUFFICIENT INFORMATION');
  });

  it('LOAN-001..015: independent EMI verification and boundary cases', () => {
    // Independent hand formula check: P=100,000, r=12% p.a. (1%/mo), n=12 months -> EMI = 8884.88 ≈ 8885
    const exact = calculateLoanMetrics({ principalAmount: 100000, annualInterestRate: 12, tenureMonths: 12 });
    expect(exact?.monthlyEmi).toBe(8885);
    expect(exact?.totalRepayment).toBe(Math.round(8884.8788678 * 12));

    // Zero interest: P=120,000, 0%, 12 mo -> EMI = 10,000
    const zero = calculateLoanMetrics({ principalAmount: 120000, annualInterestRate: 0, tenureMonths: 12 });
    expect(zero?.monthlyEmi).toBe(10000);
    expect(zero?.totalInterest).toBe(0);

    // Negative / zero principal returns null (no NaN/Infinity!)
    expect(calculateLoanMetrics({ principalAmount: -50000, annualInterestRate: 10, tenureMonths: 12 })).toBeNull();
    expect(calculateLoanMetrics({ principalAmount: 50000, annualInterestRate: 10, tenureMonths: 0 })).toBeNull();

    // Contradiction check: stated EMI way off
    const mismatch = analyzeLoanTerms({
      principalAmount: 150000,
      annualInterestRate: 10,
      tenureMonths: 12,
      statedEmi: 16500,
    });
    expect(mismatch.findings.some((f) => f.id === 'LN-EMI-MISMATCH')).toBe(true);

    // Insufficient fields -> INCONCLUSIVE
    const sparse = analyzeLoanTerms({ rawOfferText: 'Call us for quick funds.' });
    expect(sparse.riskLevel).toBe('INCONCLUSIVE');
  });

  it('PERM-001..010: empty permissions return INCONCLUSIVE and disclaimer mentions browser PWA limit', () => {
    const empty = analyzePermissions('App', 'Loan', []);
    expect(empty.riskLevel).toBe('INCONCLUSIVE');
    expect(empty.disclaimer.toLowerCase()).toContain('cannot scan');

    const acc = analyzePermissions('BadApp', 'Loan', ['ACCESSIBILITY']);
    expect(acc.riskLevel).toBe('HIGH RISK');
  });

  it('SEC-005/006/007/011: file validation & sensitive info masking', () => {
    const badImg = new File(['abc'], 'exploit.svg', { type: 'image/svg+xml' });
    expect(validateImageFile(badImg)).not.toBeNull();
    const bigImg = new File([new Uint8Array(9 * 1024 * 1024)], 'huge.png', { type: 'image/png' });
    expect(validateImageFile(bigImg)).not.toBeNull();
    const okImg = new File(['png'], 'shot.png', { type: 'image/png' });
    expect(validateImageFile(okImg)).toBeNull();

    const badDoc = new File(['mz'], 'malware.exe', { type: 'application/octet-stream' });
    expect(validateTextDocFile(badDoc)).not.toBeNull();
    const okDoc = new File(['loan 100000'], 'offer.txt', { type: 'text/plain' });
    expect(validateTextDocFile(okDoc)).toBeNull();

    const masked = maskSensitiveInfo('Acc 123456789012, Phone 9876543210, UPI raj.demo@okaxis, OTP 654321');
    expect(masked).not.toContain('123456789012');
    expect(masked).not.toContain('9876543210');
    expect(masked).not.toContain('654321');
    expect(masked).toContain('ra***@okaxis');
  });

  it('REGRESSION BUG-001/002/003: Tamil UPI PIN gap, Tanglish code gap, and Tamil conditional verb', () => {
    setModelArtifactForTest(null); // Verify rule engine itself catches all 3 without ML masking
    const taPin =
      'உடனடி கடன் ஒப்புதலுக்கு உங்கள் UPI PIN எண்ணை +91-90000-00234 எண்ணில் உள்ள அதிகாரியிடம் தெரிவிக்கவும்.';
    const tanglishCode =
      'Sir, verification code SMS vandhirukkum, adha +91-90000-00234 ku send pannunga appo dhan money release aagum.';
    const taDeposit =
      'அவசரம்! உங்கள் ரூ.5,00,000 லோன் தயாராக உள்ளது. ரூ.999 பாதுகாப்பு வைப்புத்தொகை செலுத்தினால் 10 நிமிடத்தில் வங்கிக் கணக்கில் வரும்.';

    expect(runHybridAnalysis(taPin).indicators.some((i) => i.ruleId === 'RULE-OTP-01')).toBe(true);
    expect(runHybridAnalysis(tanglishCode).indicators.some((i) => i.ruleId === 'RULE-OTP-01')).toBe(true);
    expect(runHybridAnalysis(taDeposit).indicators.some((i) => i.ruleId === 'RULE-AF-01')).toBe(true);
  });

  it('ML Comparison & PERF: Rule-Only vs ML-Only vs Hybrid on held-out test split + latency', () => {
    const testSamples = syntheticDataset.filter((s) => s.split === 'test');

    // 1. Rule-only
    setModelArtifactForTest(null);
    const ruleRows = testSamples.map((s) => {
      const r = runHybridAnalysis(s.text);
      return { actual: s.label === 'suspicious', pred: r.riskLevel === 'HIGH RISK' || r.riskLevel === 'MEDIUM RISK' };
    });
    const ruleMetrics = calcMetrics(ruleRows);

    // 2. ML-only
    const mlRows = testSamples.map((s) => {
      const p = predictWithLocalMl(s.text, modelArtifact);
      return { actual: s.label === 'suspicious', pred: p.probabilitySuspicious >= modelArtifact.threshold };
    });
    const mlMetrics = calcMetrics(mlRows);

    // 3. Hybrid
    setModelArtifactForTest(modelArtifact);
    const latencies: number[] = [];
    const hybridRows = testSamples.map((s) => {
      const t0 = performance.now();
      const r = runHybridAnalysis(s.text);
      latencies.push(performance.now() - t0);
      return { actual: s.label === 'suspicious', pred: r.riskLevel === 'HIGH RISK' || r.riskLevel === 'MEDIUM RISK' };
    });
    const hybridMetrics = calcMetrics(hybridRows);

    // Per-language Hybrid breakdown
    const byLang: Record<string, ReturnType<typeof calcMetrics>> = {};
    for (const lang of ['en', 'ta', 'tanglish', 'mixed']) {
      const sub = testSamples.filter((s) => s.language === lang);
      byLang[lang] = calcMetrics(
        sub.map((s) => {
          const r = runHybridAnalysis(s.text);
          return { actual: s.label === 'suspicious', pred: r.riskLevel === 'HIGH RISK' || r.riskLevel === 'MEDIUM RISK' };
        })
      );
    }

    latencies.sort((a, b) => a - b);
    const medianMs = latencies[Math.floor(latencies.length / 2)];
    const p95Ms = latencies[Math.floor(latencies.length * 0.95)];

    console.log('\n=== QA HELD-OUT TEST COMPARISON (N=' + testSamples.length + ') ===');
    console.log('RULE-ONLY:', JSON.stringify(ruleMetrics));
    console.log('ML-ONLY:  ', JSON.stringify(mlMetrics));
    console.log('HYBRID:   ', JSON.stringify(hybridMetrics));
    console.log('HYBRID BY LANG:', JSON.stringify(byLang));
    console.log(`PERF HYBRID LATENCY: median=${medianMs.toFixed(3)}ms, p95=${p95Ms.toFixed(3)}ms`);

    // Assert real held-out evaluation sanity
    expect(evaluateModelInBrowser(syntheticDataset, modelArtifact).total).toBe(testSamples.length);
    expect(hybridMetrics.f1).toBeGreaterThan(0.85);
    expect(p95Ms).toBeLessThan(50);
  });
});
