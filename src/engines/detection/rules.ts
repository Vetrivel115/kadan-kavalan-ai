import type { BilingualText, IndicatorCategory, IndicatorSeverity } from '@/types';

export const RULESET_VERSION = '2026.12.1-syn';

export interface DetectionRule {
  id: string;
  category: IndicatorCategory;
  severity: IndicatorSeverity;
  weight: number;
  patterns: RegExp[];
  /** If any negation pattern matches nearby/in sentence, treat as advisory rather than threat */
  negationGuard?: RegExp[];
  isPositiveSignal?: boolean;
  title: BilingualText;
  explanation: BilingualText;
  recommendation: BilingualText;
}

const ADVISORY_NEGATION = [
  /\b(never|do not|don't|beware of|avoid|report suspicious|does not ask|never asks)\b/i,
  /\b(share pannathinga|click pannathinga|vendaam|vendam|nambathinga)\b/i,
  /(பகிர வேண்டாம்|அனுப்ப வேண்டாம்|நம்ப வேண்டாம்|கேட்பதில்லை|தவிர்க்கவும்)/i,
];

export const DETECTION_RULES: DetectionRule[] = [
  // 1. Advance fee / upfront deposit demands
  {
    id: 'RULE-AF-01',
    category: 'ADVANCE_FEE',
    severity: 'CRITICAL',
    weight: 34,
    patterns: [
      /\b(pay|send|transfer|deposit|remit)\b.{0,40}\b(processing fee|registration fee|security deposit|insurance deposit|file charge|file opening|agreement stamp|clearance charge|gst fee|token advance|activation cost|verification fee|verification charge|advance fee|upfront|convenience charge|portal charge|documentation fee)\b/i,
      /\b(refundable)\s+(security|documentation|registration|processing)\s+(deposit|fee|charge)\b/i,
      /\b(mudhala|first)\b.{0,35}\b(fee|deposit|charge|rs\s*\d+)\b.{0,25}\b(pannunga|anuppunga|kattunga|transfer|pay)\b/i,
      /\b(processing fee|registration fee|gst|insurance charge|verification fee|file charge|security deposit)\b.{0,30}\b(gpay|phonepe|upi|pannunga|kattunga|anuppunga|immediately|now|udane|ippo|today)\b/i,
      /(முதலில்|உடனே|உடனடியாக).{0,55}(செயலாக்க கட்டணம்|பாதுகாப்பு வைப்புத்தொகை|பதிவு கட்டணம்|காப்பீட்டு கட்டணம்|கோப்பு கட்டணம்|ஜிஎஸ்டி)/i,
      /(செயலாக்க கட்டணம்|பாதுகாப்பு வைப்புத்தொகை|பதிவு கட்டணம்|காப்பீட்டு கட்டணம்|கோப்பு கட்டணம்).{0,55}(செலுத்தவும்|செலுத்தினால்|அனுப்பவும்|அனுப்பினால்|உடனே|முதலில்|upi)/i,
    ],
    negationGuard: ADVISORY_NEGATION,
    title: {
      en: 'Advance Payment / Upfront Fee Demand',
      ta: 'கடன் வழங்கும் முன் முன்பணக் கோரிக்கை',
    },
    explanation: {
      en: 'The message requests a fee, deposit, GST, or clearance charge before releasing loan funds. Upfront payment demands are a primary warning sign requiring independent verification.',
      ta: 'கடன் பணம் வழங்குவதற்கு முன்பே செயலாக்க கட்டணம், வைப்புத்தொகை அல்லது GST செலுத்தக் கோருகிறது. இது முக்கிய எச்சரிக்கை அறிகுறியாகும்.',
    },
    recommendation: {
      en: 'Do not pay any unverified advance processing fee or security deposit via UPI, GPay, or personal transfers.',
      ta: 'சரிபார்க்கப்படாத முன்பணம் அல்லது வைப்புத்தொகையை UPI/GPay மூலம் ஒருபோதும் செலுத்த வேண்டாம்.',
    },
  },

  // 2. OTP / PIN / Password / CVV requests
  {
    id: 'RULE-OTP-01',
    category: 'OTP_PIN_REQUEST',
    severity: 'CRITICAL',
    weight: 36,
    patterns: [
      /\b(share|send|reply with|tell us|enter|submit|confirm|verify)\b.{0,55}\b(otp|atm pin|upi pin|pin|cvv|password|net banking password|verification code|6-digit)\b/i,
      /\b(otp|upi pin|atm pin|verification code)\b.{0,70}\b(sollunga|send pannunga|share pannunga|enter pannunga|submit pannunga|anuppunga|vandha)\b/i,
      /(otp|atm pin|upi pin|கடவுச்சொல்|குறியீட்டை).{0,70}(பகிரவும்|உள்ளிடவும்|தெரிவிக்கவும்|அனுப்பவும்)/i,
      /\b(aadhaar otp|netbanking otp)\b/i,
    ],
    negationGuard: ADVISORY_NEGATION,
    title: {
      en: 'OTP / PIN / Credential Request',
      ta: 'OTP / PIN / ரகசிய தகவல் கோரிக்கை',
    },
    explanation: {
      en: 'The message asks you to share or enter sensitive authentication credentials (OTP, PIN, password, or CVV). Legitimate lenders never ask for OTPs or PINs via SMS, chat, or calls.',
      ta: 'OTP, PIN, கடவுச்சொல் அல்லது CVV போன்ற ரகசிய தகவல்களைப் பகிரக் கோருகிறது. உண்மையான வங்கிகள் இவற்றை ஒருபோதும் கேட்பதில்லை.',
    },
    recommendation: {
      en: 'Never share OTPs, ATM/UPI PINs, CVVs, or passwords with anyone or enter them on unknown links.',
      ta: 'OTP, PIN, CVV அல்லது கடவுச்சொல்லை யாரிடமும் பகிர வேண்டாம்; தெரியாத இணைப்புகளில் உள்ளிட வேண்டாம்.',
    },
  },

  // 3. Unrealistic guaranteed / zero-interest promises
  {
    id: 'RULE-UNR-01',
    category: 'UNREALISTIC_PROMISE',
    severity: 'HIGH',
    weight: 22,
    patterns: [
      /\b(100%\s*guaranteed?|guaranteed\s*(loan|approval|cash|government)|0%\s*interest|zero\s*interest|no\s*cibil|zero\s*cibil|no\s*documents?|no\s*income\s*proof|no\s*verification|blacklisted.{0,15}eligible|free\s*subsidy)\b/i,
      /\b(instant\s*(cash|loan)|approved\s*for\s*everyone).{0,30}\b(2\s*min|5\s*min|10\s*min|without\s*documents?|no\s*cibil)\b/i,
      /\b(0%\s*interest|zero\s*cibil|100%\s*guarantee)\b.{0,25}\b(kadan|loan|ellarukum|kuda)\b/i,
      /(0%\s*வட்டி|100%\s*உறுதி|சிபில்\s*ஸ்கோர்\s*தேவையில்லை|வருமானச்\s*சான்று\s*தேவையில்லை|ஆவணங்கள்\s*இல்லாமல்|வட்டி\s*இல்லை|அனைவருக்கும்\s*கடன்|இலவச\s*மானியம்)/i,
    ],
    negationGuard: ADVISORY_NEGATION,
    title: {
      en: 'Unrealistic Loan Approval Promise',
      ta: 'நம்பமுடியாத கடன் ஒப்புதல் வாக்குறுதி',
    },
    explanation: {
      en: 'Claims like 100% guaranteed approval, 0% interest, no credit check (CIBIL), or no documents are unrealistic and frequently used to lure borrowers into advance-fee or data-theft traps.',
      ta: '100% உறுதி, 0% வட்டி, சிபில் சோதனை இல்லை அல்லது ஆவணங்கள் தேவையில்லை போன்ற கூற்றுகள் நம்பமுடியாதவை; இவை மோசடி வலையில் இழுக்கப் பயன்படுத்தப்படுகின்றன.',
    },
    recommendation: {
      en: 'Treat guaranteed, zero-interest, no-verification loan claims with high skepticism and verify directly on official lender portals.',
      ta: 'நம்பமுடியாத உடனடி கடன் வாக்குறுதிகளை நம்பாமல் அதிகாரப்பூர்வ வங்கி தளங்களில் நேரில் சரிபார்க்கவும்.',
    },
  },

  // 4. Threatening language / contact-shaming / harassment
  {
    id: 'RULE-THR-01',
    category: 'THREAT_HARASSMENT',
    severity: 'CRITICAL',
    weight: 30,
    patterns: [
      /\b(final warning|police complaint|legal notice|legal action|defamation|recovery team|workplace|account freeze threat|aadhaar will be blacklisted)\b/i,
      /\b(contacts\s*list|family\s*contacts|sharing\s*your\s*photos|photo\s*family|defamation\s*alerts)\b/i,
      /\b(contacts\s*ellarukum|message\s*anuppuvom|photo\s*family\s*ku|share\s*pannuvom|legal\s*notice|police\s*complaint\s*poduvom)\b/i,
      /(இறுதி\s*எச்சரிக்கை|தொடர்பு\s*பட்டியலுக்கு|காவல்துறை\s*புகார்|சட்ட\s*நடவடிக்கை|புகைப்படங்கள்\s*அனுப்பப்படும்|குடும்பத்தினருக்கு)/i,
    ],
    negationGuard: ADVISORY_NEGATION,
    title: {
      en: 'Coercive Threat / Contact Harassment Language',
      ta: 'மிரட்டல் / தொடர்பு பட்டியல் அவதூறு எச்சரிக்கை',
    },
    explanation: {
      en: 'The message uses threats of police action, workplace visits, contact-list messaging, or photo sharing to pressure immediate payment. Lawful recovery follows regulated procedures, not intimidation.',
      ta: 'காவல்துறை புகார், தொடர்பு பட்டியலுக்கு செய்தி அல்லது புகைப்படம் பகிர்தல் போன்ற மிரட்டல்களைப் பயன்படுத்துகிறது. இது சட்டப்பூர்வ வசூல் முறை அல்ல.',
    },
    recommendation: {
      en: 'Do not panic or transfer money under threat. Preserve screenshots and seek help through official cybercrime channels (1930 / cybercrime.gov.in).',
      ta: 'பயந்து பணம் செலுத்த வேண்டாம். ஸ்கிரீன்ஷாட்களைப் பாதுகாத்து 1930 அல்லது cybercrime.gov.in மூலம் புகார் அளிக்கவும்.',
    },
  },

  // 5. Urgency & countdown pressure
  {
    id: 'RULE-URG-01',
    category: 'URGENCY_PRESSURE',
    severity: 'MEDIUM',
    weight: 16,
    patterns: [
      /\b(urgent|immediately|right now|right away|final reminder|last chance|within\s*\d+\s*(min|mins|minutes|hour|hours)|before\s*\d+\s*(pm|am)|last\s*\d+\s*minutes|account will be blocked|today only|before midnight|to avoid expiry|avoid cancellation)\b/i,
      /\b(udane|ippove|ippo\s*clear|1\s*hour\s*la|cancel\s*aayidum|block\s*aagum|last\s*chance)\b/i,
      /(அவசரம்|உடனே|உடனடியாக|இன்று\s*மாலைக்குள்|1\s*மணி\s*நேரத்தில்|இன்றுக்குள்|முடக்கப்படும்|கடைசி\s*வாய்ப்பு)/i,
    ],
    negationGuard: ADVISORY_NEGATION,
    title: {
      en: 'High-Pressure Urgency / Countdown',
      ta: 'அவசர அழுத்தம் / நேரக் கெடு',
    },
    explanation: {
      en: 'Artificial deadlines ("within 30 minutes", "immediately", "last chance") discourage careful checking and push impulsive decisions.',
      ta: '"30 நிமிடத்திற்குள்", "உடனே", "கடைசி வாய்ப்பு" போன்ற செயற்கை நேரக் கெடுக்கள் சிந்திக்காமல் செயல்பட அழுத்தம் கொடுக்கின்றன.',
    },
    recommendation: {
      en: 'Pause before acting. Legitimate lenders allow reasonable time to review loan terms and Key Fact Statements.',
      ta: 'அவசரமாக செயல்படாமல் நிறுத்திச் சரிபார்க்கவும். உண்மையான வங்கிகள் விதிமுறைகளைப் படிக்க போதிய நேரம் வழங்கும்.',
    },
  },

  // 6. APK sideloading / invasive permission ask
  {
    id: 'RULE-APK-01',
    category: 'EXCESSIVE_PERMISSIONS',
    severity: 'HIGH',
    weight: 26,
    patterns: [
      /\b(download\s*apk|install.{0,20}\.apk|allow\s*contacts|sms\s*permission|contacts\s*&\s*sms|sideload)\b/i,
      /\b(apk\s*download\s*panni|contacts\s*permission\s*kudunga)\b/i,
      /(apk\s*பதிவிறக்கம்)/i,
    ],
    negationGuard: ADVISORY_NEGATION,
    title: {
      en: 'Direct APK Download / Invasive Permission Ask',
      ta: 'நேரடி APK பதிவிறக்கம் / அதிக அனுமதி கோரிக்கை',
    },
    explanation: {
      en: 'Encourages installing an Android APK directly from a link or granting Contacts/SMS permissions, creating severe malware and privacy risks.',
      ta: 'இணைப்பிலிருந்து நேரடியாக APK நிறுவுவது அல்லது Contacts/SMS அனுமதி வழங்குவது தீவிர தனியுரிமை மற்றும் மிரட்டல் ஆபத்தை உருவாக்கும்.',
    },
    recommendation: {
      en: 'Install apps only from verified official app stores and refuse Contacts, SMS, Call Log, or Accessibility permissions for loans.',
      ta: 'அதிகாரப்பூர்வ ஆப் ஸ்டோரில் இருந்து மட்டுமே செயலிகளைப் பதிவிறக்கவும்; Contacts/SMS அனுமதியை வழங்க வேண்டாம்.',
    },
  },

  // 7. Personal mobile / WhatsApp / UPI agent contact pattern
  {
    id: 'RULE-CNT-01',
    category: 'PHONE_CONTACT_PATTERN',
    severity: 'MEDIUM',
    weight: 14,
    patterns: [
      /\b(whatsapp|call\s+agent|contact\s+agent|personal\s+upi|to\s+agent\s+upi|@[a-z]{2,}(?:ybl|okaxis|okicici|oksbi|paytm|ibl))\b/i,
      /\b(fastcash\.syn@|loanrelease\.demo@)\b/i,
    ],
    negationGuard: ADVISORY_NEGATION,
    title: {
      en: 'Informal Agent Contact / Personal UPI Pattern',
      ta: 'தனிநபர் முகவர் / UPI கட்டண முறை',
    },
    explanation: {
      en: 'Directs users to WhatsApp numbers, agents, or personal UPI handles instead of institutional bank channels.',
      ta: 'அதிகாரப்பூர்வ வங்கி வழிகளுக்குப் பதிலாக WhatsApp எண்கள் அல்லது தனிநபர் UPI முகவரிகளைப் பயன்படுத்தச் சொல்கிறது.',
    },
    recommendation: {
      en: 'Independently verify any phone number or UPI merchant handle using the lender’s official website.',
      ta: 'தொலைபேசி எண் அல்லது UPI முகவரியை வங்கியின் அதிகாரப்பூர்வ இணையதளத்தில் தனிப்பட்ட முறையில் சரிபார்க்கவும்.',
    },
  },

  // 8. Brand / Govt scheme impersonation phrasing (combined with suspicious cues)
  {
    id: 'RULE-IMP-01',
    category: 'IMPERSONATION_RISK',
    severity: 'MEDIUM',
    weight: 14,
    patterns: [
      /\b(sbi[- ]instant|hdfc[- ]kyc|rbi\s*approved\s*instant|pm\s*special\s*loan\s*portal|bajajfastloan|icici\s*credit\s*booster)\b/i,
      /(அரசு\s*சிறப்பு\s*கடன்|sbi\s*உடனடி\s*கடன்)/i,
    ],
    negationGuard: ADVISORY_NEGATION,
    title: {
      en: 'Possible Institutional / Government Impersonation',
      ta: 'வங்கி / அரசு திட்ட ஆள்மாறாட்ட அபாயம்',
    },
    explanation: {
      en: 'References well-known banks, RBI, or government schemes in informal instant-loan phrasing. Brand names alone never prove authenticity.',
      ta: 'பிரபல வங்கிகள், RBI அல்லது அரசு திட்டங்களின் பெயர்களை அவசர கடன் செய்தியில் பயன்படுத்துகிறது. பெயர் மட்டுமே நம்பகத்தன்மையை நிரூபிக்காது.',
    },
    recommendation: {
      en: 'Verify the claim via the official bank app, physical branch, or RBI’s portal rather than replying to the message.',
      ta: 'செய்திக்குப் பதிலளிக்காமல் அதிகாரப்பூர்வ வங்கி செயலி அல்லது கிளையில் நேரடியாகச் சரிபார்க்கவும்.',
    },
  },

  // 9. Positive / Benign signals (used transparently to offset false positives on legitimate notices)
  {
    id: 'RULE-LEG-01',
    category: 'LEGITIMATE_SIGNAL',
    severity: 'LOW',
    weight: -10,
    isPositiveSignal: true,
    patterns: [
      /\b(ignore if already paid|maintain sufficient balance|key fact statement|official bank app|official net banking|in-branch document verification|account ending xx\d{3,4}|never share your otp|never asks for advance)\b/i,
      /(ஏற்கனவே செலுத்தியிருந்தால் புறக்கணிக்கவும்|போதிய இருப்பு வைக்கவும்|பகிர வேண்டாம்|அதிகாரப்பூர்வ வங்கி செயலியில்|கிளைக்கு நேரில் வரவும்)/i,
    ],
    title: {
      en: 'Standard Informational / Safety Advisory Cue',
      ta: 'இயல்பான வங்கி தகவல் / பாதுகாப்பு அறிவுரை',
    },
    explanation: {
      en: 'Contains standard bank-notification or consumer-warning phrasing (e.g., "ignore if already paid", "never share OTP", or "Key Fact Statement"). Note: scammers can copy polite phrases, so always weigh all indicators together.',
      ta: 'இயல்பான வங்கி அறிவிப்பு அல்லது பாதுகாப்பு எச்சரிக்கை சொற்கள் உள்ளன. இருப்பினும் மற்ற எச்சரிக்கை அறிகுறிகளையும் சேர்த்தே மதிப்பிட வேண்டும்.',
    },
    recommendation: {
      en: 'Still avoid clicking unsolicited links; verify account status directly inside your official bank app.',
      ta: 'எப்போதும் அதிகாரப்பூர்வ வங்கி செயலியின் மூலமே கணக்கு விவரங்களைச் சரிபார்க்கவும்.',
    },
  },
];
