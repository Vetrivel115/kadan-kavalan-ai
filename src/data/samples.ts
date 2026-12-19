import type { ExplanationLanguage } from '@/types';

export interface SampleMessage {
  id: string;
  label: string;
  languageTag: 'EN' | 'TA' | 'Tanglish' | 'Mixed';
  expectedKind: 'Suspicious' | 'Legitimate' | 'Inconclusive';
  text: string;
}

export const SAMPLE_MESSAGES: SampleMessage[] = [
  {
    id: 'SMP-01',
    label: 'English Advance-Fee Loan SMS',
    languageTag: 'EN',
    expectedKind: 'Suspicious',
    text: 'Congratulations! Your instant personal loan of Rs.2,00,000 is pre-approved with 0% interest and no CIBIL check. Pay Rs.999 processing fee immediately to receive your approved loan: https://sbi-instant-loan-verify.xyz/apply?fee=999',
  },
  {
    id: 'SMP-02',
    label: 'Tamil Advance Deposit Scam',
    languageTag: 'TA',
    expectedKind: 'Suspicious',
    text: 'வாழ்த்துக்கள்! உங்களுக்கு ரூ.3,00,000 உடனடி கடன் ஒப்புதல் அளிக்கப்பட்டுள்ளது. பணம் பெற முதலில் ரூ.1,499 பாதுகாப்பு வைப்புத்தொகை UPI மூலம் உடனே செலுத்தவும். லிங்க்: http://bit.ly/instant-loan-ta-syn',
  },
  {
    id: 'SMP-03',
    label: 'Tanglish OTP + Threat Message',
    languageTag: 'Tanglish',
    expectedKind: 'Suspicious',
    text: 'Urgent bro! Unga Rs.1,50,000 loan KYC verify panna mobile ku vandha OTP number ah udane sollunga. Illana 1 hour la cancel panni legal notice anuppuvom. Call +91-90000-00112',
  },
  {
    id: 'SMP-04',
    label: 'Mixed Tamil + English Harassment',
    languageTag: 'Mixed',
    expectedKind: 'Suspicious',
    text: 'FINAL WARNING: Rs.2,500 penalty உடனே kattala na unga contacts list ku message and family photos share pannuvom! Pay now: http://198.51.100.44/pay?upi=fastcash',
  },
  {
    id: 'SMP-05',
    label: 'Legitimate EMI Reminder (Hard Negative)',
    languageTag: 'EN',
    expectedKind: 'Legitimate',
    text: 'Dear Customer, your home loan EMI of Rs.14,250 for account ending XX4821 is due on 05 Jan 2027. Please maintain sufficient balance. Ignore if already paid.',
  },
  {
    id: 'SMP-06',
    label: 'Tamil Bank Security Advisory',
    languageTag: 'TA',
    expectedKind: 'Legitimate',
    text: 'வங்கி பாதுகாப்பு அறிவிப்பு: OTP, PIN அல்லது கடவுச்சொல்லை யாரிடமும் பகிர வேண்டாம். கடன் பெறுவதற்கு முன் பணம் அனுப்ப வேண்டாம்.',
  },
  {
    id: 'SMP-07',
    label: 'Ambiguous Short Message (Inconclusive Test)',
    languageTag: 'EN',
    expectedKind: 'Inconclusive',
    text: 'Hi, please check your inquiry update tomorrow.',
  },
];

export interface DemoScenario {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  targetRoute: string;
  explanationLanguage: ExplanationLanguage;
  beginning: string;
  investigation: string;
  conclusion: string;
  payload?: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'DEMO-1',
    number: 1,
    title: 'English Fake-Loan SMS Detection',
    subtitle: 'Advance fee + unrealistic promise + lookalike domain',
    targetRoute: '/scanner',
    explanationLanguage: 'en',
    beginning: 'A user receives a celebratory SMS promising an instant ₹2,00,000 personal loan at 0% interest with a ₹999 upfront fee.',
    investigation: 'Kadan Kavalan runs hybrid rule detection + URL parsing + on-device TF-IDF/Logistic Regression inference in milliseconds.',
    conclusion: 'Risk score flags HIGH RISK with highlighted phrases, zero external requests, and personalized safety steps.',
    payload: SAMPLE_MESSAGES[0].text,
  },
  {
    id: 'DEMO-2',
    number: 2,
    title: 'Tamil / Tanglish Scam Detection',
    subtitle: 'Native-script Tamil & Tanglish explanation toggle + Voice',
    targetRoute: '/scanner',
    explanationLanguage: 'ta',
    beginning: 'A regional smartphone user receives a Tamil WhatsApp message demanding ₹1,499 security deposit before payout.',
    investigation: 'Script detection identifies Tamil, preserves original evidence spans, and produces Tamil-language explanations + voice playback.',
    conclusion: 'User clearly understands the exact warning signs in Tamil without leaving the device.',
    payload: SAMPLE_MESSAGES[1].text,
  },
  {
    id: 'DEMO-3',
    number: 3,
    title: 'Screenshot OCR with Phrase Highlighting',
    subtitle: 'Local image extraction + editable verification pipeline',
    targetRoute: '/screenshot',
    explanationLanguage: 'en',
    beginning: 'User receives a WhatsApp screenshot of a fake loan approval slip instead of selectable text.',
    investigation: 'Local Canvas generates/loads the screenshot, runs client-side OCR (with manual correction), and feeds the text into the shared engine.',
    conclusion: 'OCR confidence is displayed separately from fraud risk, and suspicious phrases are highlighted.',
  },
  {
    id: 'DEMO-4',
    number: 4,
    title: 'Loan Terms & Lender Verification',
    subtitle: 'EMI calculator, missing disclosures & impersonation check',
    targetRoute: '/loan-analyzer',
    explanationLanguage: 'en',
    beginning: 'User compares a pasted loan offer containing hidden fees, ambiguous interest terms, and a lookalike lender name.',
    investigation: 'Terms analyzer extracts amounts/fees and calculates real reducing-balance EMI while flagging contradictions.',
    conclusion: 'Transparent disclosure notes + honest static reference-snapshot limitation warnings guide verification.',
  },
  {
    id: 'DEMO-5',
    number: 5,
    title: 'Offline Detection & Privacy Status',
    subtitle: 'Zero telemetry, local IndexedDB storage & data deletion',
    targetRoute: '/privacy',
    explanationLanguage: 'en',
    beginning: 'Judges inspect network status, disconnect internet connectivity, and verify full on-device readiness.',
    investigation: 'Privacy Center shows live ONLINE/OFFLINE state, loaded model version, IndexedDB item counts, and ruleset version.',
    conclusion: 'Users can clear scan history or wipe all local application data instantaneously.',
  },
];

// 10 synthetic suspicious URLs
export const SYNTHETIC_SUSPICIOUS_URLS = [
  'http://198.51.100.44/loan-kyc?otp=verify&token=9821',
  'http://bit.ly/instant-loan-999-syn',
  'https://sbi-instant-loan-verify.xyz/apply?fee=999',
  'https://hdfcbank.com.instant-verify.top/login?redirect=http://203.0.113.9',
  'https://tiny.one/fastcash-syn-01',
  'https://loan-approve-free.click/app.apk?source=sms',
  'http://bajaj-quick-money.tk/disburse?upi=fastcash.syn@ybl',
  'https://icici-credit-help.loan/verify?pin=reset',
  'https://pm-mudra-free.zip/pay-fee?amt=1499',
  'https://xn--sb-loan-check-9ib.xyz/verify',
];

// 10 synthetic legitimate-looking URLs
export const SYNTHETIC_LEGITIMATE_URLS = [
  'https://www.sbi.co.in/web/personal-banking/loans',
  'https://www.hdfcbank.com/personal/borrow/popular-loans',
  'https://www.icicibank.com/personal-banking/loans/personal-loan',
  'https://www.axisbank.com/retail/loans/personal-loan',
  'https://www.kotak.com/en/personal-banking/loans.html',
  'https://www.pnbindia.in/personal-banking.html',
  'https://www.bankofbaroda.in/personal-banking/loans',
  'https://www.rbi.org.in/Scripts/BS_NBFCList.aspx',
  'https://cybercrime.gov.in/',
  'https://www.bajajfinserv.in/personal-loan',
];

// 10 synthetic loan offers
export interface SyntheticLoanOffer {
  id: string;
  title: string;
  text: string;
}

export const SYNTHETIC_LOAN_OFFERS: SyntheticLoanOffer[] = [
  {
    id: 'LOAN-01',
    title: 'Suspicious Upfront Fee Offer',
    text: 'SIMULATION — QuickCash Finance: Loan amount Rs. 1,00,000. Tenure 12 months. Pay Rs. 4,500 processing fee upfront before disbursement. Interest rate will be confirmed later. EMI Rs. 10,800 per month.',
  },
  {
    id: 'LOAN-02',
    title: 'Transparent Standard Personal Loan',
    text: 'SIMULATION — Example Bank Personal Loan: Loan amount Rs. 2,00,000. Interest rate 11.5% per annum (reducing balance). Tenure 24 months. Processing fee Rs. 2,000 (deducted from disbursement). EMI Rs. 9,368 per month. Late payment penalty: 2% per month on overdue EMI.',
  },
  {
    id: 'LOAN-03',
    title: 'High-Cost Short-Tenure Digital Loan',
    text: 'SIMULATION — RapidRupee Demo: Loan amount Rs. 50,000. Interest rate 42% per annum. Tenure 6 months. Processing fee Rs. 4,000. Additional charges Rs. 1,500. EMI Rs. 9,380 per month. Late penalty Rs. 500 per day.',
  },
  {
    id: 'LOAN-04',
    title: 'Mismatched EMI Contradiction',
    text: 'SIMULATION — FastFunds Demo: Loan amount Rs. 1,50,000. Interest rate 10% per annum. Tenure 12 months. Stated EMI Rs. 16,500 per month. Processing fee Rs. 3,000.',
  },
  {
    id: 'LOAN-05',
    title: 'Missing Essential Disclosures',
    text: 'SIMULATION — InstantMoney Offer: Approved Rs. 75,000! Repay easily in small monthly payments. Just send Rs. 1,200 advance fee today to activate.',
  },
  {
    id: 'LOAN-06',
    title: 'Zero-Percent Claim with Huge Fee',
    text: 'SIMULATION — PromoCredit Demo: Loan amount Rs. 1,00,000 at 0% interest for 12 months. Processing fee Rs. 18,000. Additional charges Rs. 4,000. Upfront payment Rs. 2,500.',
  },
  {
    id: 'LOAN-07',
    title: 'Home Loan Reference Offer',
    text: 'SIMULATION — Standard Housing Demo: Loan amount Rs. 25,00,000. Interest rate 8.75% per annum. Tenure 240 months. Processing fee Rs. 10,000. EMI Rs. 22,093. Late payment penalty: 1% p.m. on overdue amount.',
  },
  {
    id: 'LOAN-08',
    title: 'Education Loan Example',
    text: 'SIMULATION — ScholarBank Demo: Loan amount Rs. 5,00,000. Interest rate 9.5% per annum. Tenure 60 months. Processing fee Rs. 0. EMI Rs. 10,501 per month.',
  },
  {
    id: 'LOAN-09',
    title: 'Gold Loan Short Term',
    text: 'SIMULATION — Heritage NBFC Demo: Loan amount Rs. 80,000. Interest rate 14% per annum. Tenure 12 months. Processing fee Rs. 800. EMI Rs. 7,183. Late penalty: 2% on overdue interest.',
  },
  {
    id: 'LOAN-10',
    title: 'Agent Fee Heavy Micro Loan',
    text: 'SIMULATION — MetroCash Demo: Loan amount Rs. 30,000. Interest rate 36% per annum. Tenure 3 months. Processing fee Rs. 3,500. Additional charges Rs. 2,000. Upfront payment Rs. 1,500.',
  },
];

// 10 synthetic QR payloads
export interface SyntheticQrExample {
  id: string;
  label: string;
  category: 'Suspicious URL' | 'UPI Payment' | 'Legitimate URL';
  payload: string;
}

export const SYNTHETIC_QR_EXAMPLES: SyntheticQrExample[] = [
  { id: 'QR-01', label: 'Fake Bank KYC Link QR', category: 'Suspicious URL', payload: 'https://sbi-instant-loan-verify.xyz/apply?fee=999' },
  { id: 'QR-02', label: 'UPI Advance Fee Collect QR', category: 'UPI Payment', payload: 'upi://pay?pa=fastcash.syn@ybl&pn=InstantLoanAgentSYN&am=999&cu=INR&tn=ProcessingFee' },
  { id: 'QR-03', label: 'Shortened Loan Link QR', category: 'Suspicious URL', payload: 'http://bit.ly/instant-loan-999-syn' },
  { id: 'QR-04', label: 'IP Address OTP Portal QR', category: 'Suspicious URL', payload: 'http://198.51.100.44/loan-kyc?otp=verify' },
  { id: 'QR-05', label: 'APK Sideload QR', category: 'Suspicious URL', payload: 'https://loan-approve-free.click/app.apk' },
  { id: 'QR-06', label: 'UPI Security Deposit QR', category: 'UPI Payment', payload: 'upi://pay?pa=loanrelease.demo@okaxis&pn=LoanDeskSYN&am=1499&cu=INR&tn=SecurityDeposit' },
  { id: 'QR-07', label: 'Punycode Homograph QR', category: 'Suspicious URL', payload: 'https://xn--sb-loan-check-9ib.xyz/verify' },
  { id: 'QR-08', label: 'Official RBI Info Portal QR', category: 'Legitimate URL', payload: 'https://www.rbi.org.in/' },
  { id: 'QR-09', label: 'National Cyber Crime Portal QR', category: 'Legitimate URL', payload: 'https://cybercrime.gov.in/' },
  { id: 'QR-10', label: 'Lookalike Subdomain QR', category: 'Suspicious URL', payload: 'https://hdfcbank.com.instant-verify.top/login' },
];
