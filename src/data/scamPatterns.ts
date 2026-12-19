import type { BilingualText } from '@/types';

export interface ScamPatternRecord {
  patternId: string;
  campaignId: string;
  name: string;
  keywords: string[];
  urlHints: string[];
  languageTags: string[];
  description: BilingualText;
  synthetic: true;
}

export const SYNTHETIC_SCAM_PATTERNS: ScamPatternRecord[] = [
  {
    patternId: 'PAT-SYN-001',
    campaignId: 'CMP-SYN-AF01',
    name: 'Advance Processing / Security Deposit Template',
    keywords: ['processing fee', 'security deposit', 'refundable', 'gst fee', 'release loan', 'செயலாக்க கட்டணம்', 'வைப்புத்தொகை', 'mudhala', 'processing'],
    urlHints: ['.xyz', '.top', 'bit.ly', 'tiny.one'],
    languageTags: ['en', 'ta', 'tanglish'],
    description: {
      en: 'Synthetic pattern cluster depicting pre-approved loan messages requesting upfront fees before disbursement.',
      ta: 'கடன் வழங்குவதற்கு முன் செயலாக்க கட்டணம் அல்லது வைப்புத்தொகை கேட்கும் போலி செய்திகளின் மாதிரி தொகுப்பு.',
    },
    synthetic: true,
  },
  {
    patternId: 'PAT-SYN-002',
    campaignId: 'CMP-SYN-OTP02',
    name: 'Loan KYC OTP / PIN Harvesting Template',
    keywords: ['otp', 'atm pin', 'upi pin', 'verification code', 'kyc update', 'account will be blocked', 'பகிரவும்', 'sollunga'],
    urlHints: ['otp=', 'verify', 'kyc', '198.51.100'],
    languageTags: ['en', 'ta', 'tanglish'],
    description: {
      en: 'Synthetic pattern cluster attempting to collect one-time passcodes or PINs under loan KYC urgency.',
      ta: 'கடன் KYC அவசரத்தின் பெயரில் OTP அல்லது PIN எண்களை சேகரிக்கும் மாதிரி செய்தித் தொகுப்பு.',
    },
    synthetic: true,
  },
  {
    patternId: 'PAT-SYN-003',
    campaignId: 'CMP-SYN-ZINT03',
    name: 'Guaranteed 0% Interest No-CIBIL Lure',
    keywords: ['0% interest', 'zero interest', '100% guaranteed', 'no cibil', 'no documents', '0% வட்டி', 'சிபில் ஸ்கோர் தேவையில்லை'],
    urlHints: ['.click', '.zip', '.loan', 'free'],
    languageTags: ['en', 'ta', 'tanglish'],
    description: {
      en: 'Synthetic pattern advertising unrealistic zero-interest loans without eligibility checks to lure clicks.',
      ta: 'சிபில் சோதனை அல்லது வட்டி இல்லாமல் 100% கடன் என நம்பமுடியாத வாக்குறுதி அளிக்கும் மாதிரி.',
    },
    synthetic: true,
  },
  {
    patternId: 'PAT-SYN-004',
    campaignId: 'CMP-SYN-THR04',
    name: 'Contact-List Harassment & Legal Threat Template',
    keywords: ['contacts list', 'legal notice', 'police complaint', 'photos', 'family', 'final warning', 'தொடர்பு பட்டியல்', 'புகைப்படங்கள்', 'kattala na'],
    urlHints: ['pay', 'penalty', '198.51.100'],
    languageTags: ['en', 'ta', 'tanglish'],
    description: {
      en: 'Synthetic coercion pattern threatening defamation or police action within hours to force payment.',
      ta: 'தொடர்பு பட்டியலுக்கு செய்தி அனுப்புவோம் அல்லது காவல் புகார் என மிரட்டி பணம் வசூலிக்கும் மாதிரி.',
    },
    synthetic: true,
  },
  {
    patternId: 'PAT-SYN-005',
    campaignId: 'CMP-SYN-APK05',
    name: 'Sideloaded APK & Excessive Permission Trap',
    keywords: ['apk', 'download apk', 'allow contacts', 'sms permission', 'install app', 'பதிவிறக்கம்'],
    urlHints: ['.apk', '.click', '.tk'],
    languageTags: ['en', 'ta', 'tanglish'],
    description: {
      en: 'Synthetic pattern pushing direct APK downloads outside official app stores while requesting invasive permissions.',
      ta: 'அதிகாரப்பூர்வ ஆப் ஸ்டோருக்கு வெளியே APK பதிவிறக்கம் செய்யச் சொல்லி அதிக அனுமதிகளைக் கோரும் மாதிரி.',
    },
    synthetic: true,
  },
];
