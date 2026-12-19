import type { DetectedIndicator, RecommendationItem, RiskLevel, UrlAnalysisResult } from '@/types';

export function buildRecommendations(
  indicators: DetectedIndicator[],
  urls: UrlAnalysisResult[],
  riskLevel: RiskLevel
): RecommendationItem[] {
  const recs: RecommendationItem[] = [];
  const cats = new Set(indicators.map((i) => i.category));

  if (cats.has('OTP_PIN_REQUEST')) {
    recs.push({
      id: 'REC-OTP',
      priority: 'URGENT',
      category: 'ACTION',
      title: { en: 'Do Not Share OTPs, PINs, or Passwords', ta: 'OTP, PIN, கடவுச்சொல்லைப் பகிர வேண்டாம்' },
      detail: {
        en: 'Never read out, reply with, or enter OTPs, ATM/UPI PINs, or CVVs sent via SMS or chat links.',
        ta: 'SMS அல்லது இணைப்பில் கேட்கப்படும் OTP, ATM/UPI PIN, CVV எண்களை ஒருபோதும் பகிர வேண்டாம்.',
      },
    });
  }

  if (cats.has('ADVANCE_FEE')) {
    recs.push({
      id: 'REC-FEE',
      priority: 'URGENT',
      category: 'ACTION',
      title: { en: 'Do Not Pay Unverified Advance Fees', ta: 'சரிபார்க்கப்படாத முன்பணம் செலுத்த வேண்டாம்' },
      detail: {
        en: 'Refuse any request to send processing, GST, insurance, or security deposits before loan disbursement.',
        ta: 'கடன் வழங்குவதற்கு முன் செயலாக்க கட்டணம், GST அல்லது வைப்புத்தொகை செலுத்த மறுக்கவும்.',
      },
    });
  }

  if (urls.some((u) => u.riskLevel !== 'LOW RISK') || cats.has('SUSPICIOUS_URL')) {
    recs.push({
      id: 'REC-URL',
      priority: 'HIGH',
      category: 'ACTION',
      title: { en: 'Do Not Open Suspicious Links', ta: 'சந்தேகத்திற்குரிய இணைப்புகளைத் திறக்க வேண்டாம்' },
      detail: {
        en: 'Avoid clicking shortened, IP-based, Punycode, or lookalike URLs. Type official bank addresses manually.',
        ta: 'சுருக்கப்பட்ட அல்லது போலியான இணைப்புகளைத் திறக்காமல் அதிகாரப்பூர்வ வங்கி இணையதளத்தை நீங்களே தட்டச்சு செய்யவும்.',
      },
    });
  }

  if (cats.has('EXCESSIVE_PERMISSIONS')) {
    recs.push({
      id: 'REC-PERM',
      priority: 'HIGH',
      category: 'PRIVACY',
      title: { en: 'Never Sideload Unknown Loan APKs', ta: 'தெரியாத APK செயலிகளை நிறுவ வேண்டாம்' },
      detail: {
        en: 'Do not install apps sent via SMS/WhatsApp and never grant Contacts, SMS, Call Logs, or Accessibility access for loans.',
        ta: 'SMS/WhatsApp வழியாக வரும் APK கோப்புகளை நிறுவ வேண்டாம்; Contacts, SMS, Accessibility அனுமதிகளை வழங்க வேண்டாம்.',
      },
    });
  }

  if (cats.has('THREAT_HARASSMENT')) {
    recs.push({
      id: 'REC-THR',
      priority: 'URGENT',
      category: 'EMERGENCY',
      title: { en: 'Preserve Evidence & Report Harassment', ta: 'ஆதாரங்களைப் பாதுகாத்து புகார் அளிக்கவும்' },
      detail: {
        en: 'Save screenshots of threats and do not pay under intimidation. Reach out to official cybercrime channels for assistance.',
        ta: 'மிரட்டல் ஸ்கிரீன்ஷாட்களைப் பாதுகாக்கவும்; பயந்து பணம் செலுத்த வேண்டாம். அதிகாரப்பூர்வ சைபர் கிரைம் உதவியை நாடவும்.',
      },
    });
  }

  // Always add independent lender verification if medium/high/inconclusive
  if (riskLevel !== 'LOW RISK') {
    recs.push({
      id: 'REC-VER',
      priority: 'HIGH',
      category: 'VERIFY',
      title: { en: 'Independently Verify the Lender', ta: 'கடன் வழங்குநரைத் தனிப்பட்ட முறையில் சரிபார்க்கவும்' },
      detail: {
        en: 'Check the institution in our offline Lender Reference Lookup and confirm directly on the lender’s official portal or branch.',
        ta: 'கடன் வழங்குநர் பெயரை எங்கள் சரிபார்ப்புக் கருவியில் மற்றும் அதிகாரப்பூர்வ வங்கி கிளை/தளத்தில் உறுதிசெய்யவும்.',
      },
    });
  }

  // Official emergency reporting guidance (distinct from general tips)
  if (riskLevel === 'HIGH RISK' || cats.has('THREAT_HARASSMENT') || cats.has('ADVANCE_FEE')) {
    recs.push({
      id: 'REC-EMRG',
      priority: 'STANDARD',
      category: 'EMERGENCY',
      isOfficialChannel: true,
      title: {
        en: 'Official Emergency Help (If Money Was Already Lost)',
        ta: 'பணம் இழந்திருந்தால் அதிகாரப்பூர்வ அவசர உதவி',
      },
      detail: {
        en: 'Official India cybercrime reporting channels: Call 1930 immediately or file a report at cybercrime.gov.in. Notify your bank’s official fraud helpline to freeze unauthorized transfers.',
        ta: 'இந்திய அதிகாரப்பூர்வ சைபர் கிரைம் புகார் வழிகள்: உடனே 1930 என்ற எண்ணில் அழைக்கவும் அல்லது cybercrime.gov.in தளத்தில் புகார் அளிக்கவும். வங்கிக்கும் தகவல் தெரிவிக்கவும்.',
      },
    });
  }

  if (recs.length === 0) {
    recs.push({
      id: 'REC-GEN',
      priority: 'STANDARD',
      category: 'VERIFY',
      title: { en: 'Stay Vigilant & Verify Independently', ta: 'எச்சரிக்கையுடன் இருந்து தனிப்பட்ட முறையில் சரிபார்க்கவும்' },
      detail: {
        en: 'No major warning signs were matched here, but always confirm account alerts inside your official bank app.',
        ta: 'பெரிய எச்சரிக்கை அறிகுறிகள் இல்லை என்றாலும், எப்போதும் அதிகாரப்பூர்வ வங்கி செயலியில் சரிபார்க்கவும்.',
      },
    });
  }

  return recs;
}
