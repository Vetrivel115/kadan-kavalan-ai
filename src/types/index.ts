export type LanguageCode = 'en' | 'ta' | 'tanglish' | 'mixed' | 'unknown';
export type ExplanationLanguage = 'en' | 'ta';
export type RiskLevel = 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK' | 'INCONCLUSIVE';
export type IndicatorSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type IndicatorCategory =
  | 'ADVANCE_FEE'
  | 'OTP_PIN_REQUEST'
  | 'UNREALISTIC_PROMISE'
  | 'URGENCY_PRESSURE'
  | 'THREAT_HARASSMENT'
  | 'SUSPICIOUS_URL'
  | 'UNVERIFIED_LENDER'
  | 'PHONE_CONTACT_PATTERN'
  | 'MISLEADING_TERMS'
  | 'IMPERSONATION_RISK'
  | 'EXCESSIVE_PERMISSIONS'
  | 'SUSPICIOUS_QR'
  | 'LEGITIMATE_SIGNAL';

export interface BilingualText {
  en: string;
  ta: string;
}

export interface DetectedIndicator {
  id: string;
  ruleId: string;
  category: IndicatorCategory;
  severity: IndicatorSeverity;
  weight: number;
  title: BilingualText;
  matchedPhrase: string;
  startIndex: number;
  endIndex: number;
  explanation: BilingualText;
  recommendation: BilingualText;
  isPositiveSignal?: boolean;
  source: 'RULE' | 'URL' | 'PATTERN' | 'ML' | 'LOAN' | 'PERMISSION' | 'QR';
}

export interface HighlightSpan {
  start: number;
  end: number;
  text: string;
  severity: IndicatorSeverity;
  indicatorId: string;
  label: string;
}

export interface UrlFlag {
  code: string;
  severity: IndicatorSeverity;
  weight: number;
  title: BilingualText;
  detail: BilingualText;
}

export interface UrlAnalysisResult {
  rawUrl: string;
  normalizedUrl: string;
  isValidSyntax: boolean;
  protocol: string;
  hostname: string;
  pathname: string;
  search: string;
  tld: string;
  subdomains: string[];
  hasHttps: boolean;
  isIpAddress: boolean;
  isShortener: boolean;
  hasPunycodeOrUnicode: boolean;
  hasAtSymbol: boolean;
  encodedRatio: number;
  lookalikeTarget?: string;
  suspiciousParams: string[];
  riskScore: number;
  riskLevel: RiskLevel;
  flags: UrlFlag[];
  limitations: string[];
  analyzedAt: string;
  source: 'LOCAL_PARSER';
}

export interface MlPrediction {
  available: boolean;
  modelVersion: string;
  predictedLabel: 'suspicious' | 'benign' | 'uncertain';
  probabilitySuspicious: number;
  calibratedConfidence: number;
  topFeatures: Array<{ term: string; contribution: number }>;
  latencyMs: number;
  note: string;
}

export interface RecommendationItem {
  id: string;
  priority: 'URGENT' | 'HIGH' | 'STANDARD';
  title: BilingualText;
  detail: BilingualText;
  category: 'ACTION' | 'VERIFY' | 'PRIVACY' | 'EMERGENCY';
  isOfficialChannel?: boolean;
}

export interface PatternMatch {
  patternId: string;
  campaignId: string;
  name: string;
  similarity: number;
  matchedTerms: string[];
  description: BilingualText;
  synthetic: true;
}

export interface ScanAnalysisResult {
  scanId: string;
  timestamp: string;
  inputType: 'SMS' | 'OCR' | 'URL' | 'QR' | 'LOAN_OFFER' | 'DEMO';
  originalText: string;
  normalizedText: string;
  detectedLanguage: LanguageCode;
  languageConfidence: number;
  languageReasons: string[];
  explanationLanguage: ExplanationLanguage;
  riskLevel: RiskLevel;
  riskScore: number;
  ruleScore: number;
  urlScore: number;
  uncertaintyScore: number;
  evidenceSufficient: boolean;
  uncertaintyReason?: BilingualText;
  summary: BilingualText;
  indicators: DetectedIndicator[];
  highlights: HighlightSpan[];
  extractedUrls: UrlAnalysisResult[];
  extractedPhones: string[];
  mlPrediction: MlPrediction;
  patternMatches: PatternMatch[];
  recommendations: RecommendationItem[];
  rulesetVersion: string;
  processingMode: 'ON_DEVICE_LOCAL';
  inferenceLatencyMs: number;
  limitations: string[];
  isSyntheticDemo?: boolean;
}

export interface LenderRecord {
  id: string;
  canonicalName: string;
  aliases: string[];
  category: 'Public Sector Bank' | 'Private Sector Bank' | 'NBFC' | 'Digital Lending Platform';
  officialDomain: string;
  customerCareHint: string;
  referenceStatus: 'REFERENCE_RECORD_LOCAL';
  registrationNote: string;
  lastUpdated: string;
  source: string;
}

export type LenderVerificationStatus =
  | 'MATCH FOUND IN REFERENCE DATA'
  | 'NO MATCH FOUND'
  | 'POSSIBLE NAME IMPERSONATION'
  | 'INSUFFICIENT INFORMATION';

export interface LenderLookupResult {
  query: string;
  normalizedQuery: string;
  status: LenderVerificationStatus;
  matchedRecord?: LenderRecord;
  similarityScore?: number;
  explanation: BilingualText;
  limitations: string[];
  referenceSource: string;
  lastUpdated: string;
}

export interface LoanTermsInput {
  lenderName?: string;
  principalAmount?: number;
  annualInterestRate?: number;
  tenureMonths?: number;
  processingFeeAmount?: number;
  processingFeePercent?: number;
  statedEmi?: number;
  latePaymentPenalty?: string;
  upfrontPaymentRequested?: number;
  additionalCharges?: number;
  rawOfferText?: string;
}

export interface LoanCalculation {
  principalAmount: number;
  annualInterestRate: number;
  tenureMonths: number;
  monthlyEmi: number;
  totalInterest: number;
  totalRepayment: number;
  totalDisclosedCharges: number;
  effectiveOutflow: number;
  assumptions: string[];
}

export interface LoanFinding {
  id: string;
  severity: IndicatorSeverity;
  type: 'MISSING_DISCLOSURE' | 'FEE_WARNING' | 'CONSISTENCY_WARNING' | 'UPFRONT_REQUEST' | 'TERM_NOTE';
  title: BilingualText;
  detail: BilingualText;
}

export interface LoanAnalysisResult {
  extracted: LoanTermsInput;
  calculation: LoanCalculation | null;
  findings: LoanFinding[];
  riskLevel: RiskLevel;
  riskScore: number;
  extractedFieldsCount: number;
  limitations: string[];
}

export type PermissionKey =
  | 'CONTACTS'
  | 'SMS'
  | 'CALL_LOGS'
  | 'LOCATION'
  | 'CAMERA'
  | 'MICROPHONE'
  | 'STORAGE'
  | 'ACCESSIBILITY'
  | 'NOTIFICATIONS'
  | 'OVERLAY'
  | 'PHONE_STATE'
  | 'CALENDAR';

export interface PermissionDefinition {
  key: PermissionKey;
  label: BilingualText;
  defaultRisk: IndicatorSeverity;
  weight: number;
  typicallyNeededForLoanApp: boolean;
  privacyImpact: BilingualText;
  legitimateUseCase: BilingualText;
}

export interface PermissionAnalysisResult {
  appName: string;
  statedPurpose: string;
  selectedPermissions: PermissionKey[];
  riskLevel: RiskLevel;
  riskScore: number;
  excessivePermissions: PermissionDefinition[];
  proportionatePermissions: PermissionDefinition[];
  recommendations: BilingualText[];
  disclaimer: string;
}

export interface LearningScenario {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  language: LanguageCode;
  channel: 'SMS' | 'WhatsApp' | 'Link' | 'Loan Offer' | 'QR / Payment';
  message: string;
  correctLabel: 'SUSPICIOUS' | 'LEGITIMATE';
  options: Array<{
    id: string;
    label: string;
    isCorrect: boolean;
  }>;
  explanation: BilingualText;
  keyIndicators: string[];
  synthetic: true;
}

export interface SyntheticMessageSample {
  id: string;
  text: string;
  label: 'suspicious' | 'benign';
  language: 'en' | 'ta' | 'tanglish' | 'mixed';
  category: string;
  split: 'train' | 'val' | 'test';
  synthetic: true;
}

export interface ModelArtifact {
  modelVersion: string;
  algorithm: string;
  trainedAt: string;
  syntheticDataNotice: string;
  splitCounts: { train: number; val: number; test: number };
  classes: ['benign', 'suspicious'];
  vocab: string[];
  idf: number[];
  weights: number[];
  intercept: number;
  ngramRange: [number, number];
  threshold: number;
  metrics: {
    validation: EvaluationMetrics;
    test: EvaluationMetrics;
  };
}

export interface EvaluationMetrics {
  total: number;
  tp: number;
  tn: number;
  fp: number;
  fn: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  falsePositiveRate: number;
  avgLatencyMs?: number;
}

export interface LearningProgress {
  completedScenarioIds: string[];
  correctScenarioIds: string[];
  totalAttempts: number;
  streak: number;
  lastUpdated: string;
}

export interface AppPreferences {
  explanationLanguage: ExplanationLanguage;
  speechRate: number;
  readOriginalMessageAllowed: boolean;
  autoMaskReports: boolean;
  demoModeEnabled: boolean;
  lastRuleUpdate: string;
  rulesetVersion: string;
}

export interface StoredReport {
  reportId: string;
  createdAt: string;
  scanId: string;
  inputType: ScanAnalysisResult['inputType'];
  riskLevel: RiskLevel;
  riskScore: number;
  masked: boolean;
  excerpt: string;
  indicators: Array<{
    title: string;
    severity: IndicatorSeverity;
    matchedPhrase: string;
    explanation: string;
  }>;
  recommendations: string[];
  disclaimer: string;
}
