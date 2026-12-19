import type { PermissionDefinition } from '@/types';

export const PERMISSION_DEFINITIONS: PermissionDefinition[] = [
  {
    key: 'ACCESSIBILITY',
    label: { en: 'Accessibility Service', ta: 'அணுகல்தன்மை சேவை (Accessibility)' },
    defaultRisk: 'CRITICAL',
    weight: 30,
    typicallyNeededForLoanApp: false,
    privacyImpact: {
      en: 'Can read screen content, capture keystrokes (including OTPs/PINs), and perform actions on your behalf.',
      ta: 'திரையில் உள்ள விவரங்களைப் படிக்கவும், OTP/PIN தட்டச்சுகளை அறியவும், உங்கள் சார்பாக செயல்களைச் செய்யவும் முடியும்.',
    },
    legitimateUseCase: {
      en: 'Assistive screen-reader tools only — almost never needed by a lending app.',
      ta: 'மாற்றுத்திறனாளி உதவி செயலிகளுக்கு மட்டுமே தேவை; கடன் செயலிகளுக்கு அவசியமில்லை.',
    },
  },
  {
    key: 'SMS',
    label: { en: 'SMS Read / Send', ta: 'SMS படித்தல் / அனுப்புதல்' },
    defaultRisk: 'CRITICAL',
    weight: 28,
    typicallyNeededForLoanApp: false,
    privacyImpact: {
      en: 'Exposes bank alerts, OTP messages, personal conversations, and financial history.',
      ta: 'வங்கி செய்திகள், OTP, தனிப்பட்ட உரையாடல்கள் மற்றும் நிதி வரலாற்றை வெளிப்படுத்தக்கூடும்.',
    },
    legitimateUseCase: {
      en: 'One-time OTP auto-read uses safe SMS Retriever APIs without broad inbox read access.',
      ta: 'OTP தானியங்கி வாசிப்பிற்கு முழு SMS அணுகல் தேவையில்லை.',
    },
  },
  {
    key: 'CONTACTS',
    label: { en: 'Contacts / Address Book', ta: 'தொடர்புகள் (Contacts)' },
    defaultRisk: 'HIGH',
    weight: 24,
    typicallyNeededForLoanApp: false,
    privacyImpact: {
      en: 'Allows uploading family and colleague numbers; commonly abused for harassment in predatory loan apps.',
      ta: 'குடும்பத்தினர் மற்றும் நண்பர்களின் எண்களை பதிவேற்றி மிரட்டலுக்கு தவறாக பயன்படுத்தும் அபாயம் உள்ளது.',
    },
    legitimateUseCase: {
      en: 'Not required for standard credit underwriting or loan servicing.',
      ta: 'கடன் மதிப்பீட்டிற்கு தொடர்புப் பட்டியல் அணுகல் தேவையில்லை.',
    },
  },
  {
    key: 'CALL_LOGS',
    label: { en: 'Call Logs', ta: 'அழைப்பு வரலாறு (Call Logs)' },
    defaultRisk: 'HIGH',
    weight: 24,
    typicallyNeededForLoanApp: false,
    privacyImpact: {
      en: 'Reveals who you call, when, and how often — enables social-graph profiling and harassment.',
      ta: 'நீங்கள் யாரிடம் எப்போது பேசுகிறீர்கள் என்பதை வெளிப்படுத்துகிறது; சமூக வலைப்பின்னல் கண்காணிப்புக்கு வழிவகுக்கும்.',
    },
    legitimateUseCase: {
      en: 'Rarely justified for legitimate digital lending.',
      ta: 'சட்டப்பூர்வ டிஜிட்டல் கடன்களுக்கு அரிதாகவே நியாயப்படுத்தப்படுகிறது.',
    },
  },
  {
    key: 'OVERLAY',
    label: { en: 'Display Over Other Apps', ta: 'பிற செயலிகள் மேல் காட்டுதல் (Overlay)' },
    defaultRisk: 'HIGH',
    weight: 20,
    typicallyNeededForLoanApp: false,
    privacyImpact: {
      en: 'Can draw fake login screens over banking apps to steal credentials.',
      ta: 'வங்கி செயலிகளின் மேல் போலி திரைகளைக் காட்டி கடவுச்சொற்களைத் திருடக்கூடும்.',
    },
    legitimateUseCase: {
      en: 'Not needed for loan applications.',
      ta: 'கடன் விண்ணப்பங்களுக்கு இது தேவையில்லை.',
    },
  },
  {
    key: 'STORAGE',
    label: { en: 'Full Storage / Media Access', ta: 'சேமிப்பகம் / கோப்பு அணுகல் (Storage)' },
    defaultRisk: 'HIGH',
    weight: 18,
    typicallyNeededForLoanApp: false,
    privacyImpact: {
      en: 'Broad access exposes personal photos and private files, creating blackmail risks.',
      ta: 'தனிப்பட்ட புகைப்படங்கள் மற்றும் கோப்புகள் வெளிப்படக்கூடும்; மிரட்டல் அபாயம் அதிகம்.',
    },
    legitimateUseCase: {
      en: 'Apps can use Android’s one-time document picker instead of full storage permission.',
      ta: 'முழு சேமிப்பக அனுமதிக்குப் பதிலாக ஒருமுறை கோப்புத் தேர்வியைப் பயன்படுத்தலாம்.',
    },
  },
  {
    key: 'PHONE_STATE',
    label: { en: 'Read Phone State / Device ID', ta: 'போன் நிலை / சாதன அடையாளம்' },
    defaultRisk: 'MEDIUM',
    weight: 10,
    typicallyNeededForLoanApp: true,
    privacyImpact: {
      en: 'Shares carrier, phone state, and identifiers used for device fingerprinting.',
      ta: 'சாதன அடையாளங்கள் மற்றும் நெட்வொர்க் தகவல்களைப் பகிரக்கூடும்.',
    },
    legitimateUseCase: {
      en: 'Occasionally used for fraud prevention / SIM-binding verification when disclosed.',
      ta: 'பாதுகாப்பு மற்றும் சிம் சரிபார்ப்பிற்கு சில நேரங்களில் பயன்படுத்தப்படலாம்.',
    },
  },
  {
    key: 'MICROPHONE',
    label: { en: 'Microphone', ta: 'ஒலிவாங்கி (Microphone)' },
    defaultRisk: 'MEDIUM',
    weight: 12,
    typicallyNeededForLoanApp: false,
    privacyImpact: {
      en: 'Could capture audio while active; disproportionate outside a user-initiated video KYC session.',
      ta: 'பயன்பாட்டில் இருக்கும்போது ஒலி பதிவு செய்யக்கூடும்; வீடியோ KYC தவிர தேவையற்றது.',
    },
    legitimateUseCase: {
      en: 'Only temporarily during consented video KYC.',
      ta: 'ஒப்புதல் அளிக்கப்பட்ட வீடியோ KYC-ன் போது மட்டுமே தற்காலிகமாக தேவை.',
    },
  },
  {
    key: 'LOCATION',
    label: { en: 'Location (GPS)', ta: 'இருப்பிடம் (Location)' },
    defaultRisk: 'LOW',
    weight: 6,
    typicallyNeededForLoanApp: true,
    privacyImpact: {
      en: 'Reveals physical whereabouts; prefer "While using the app" over background tracking.',
      ta: 'உங்கள் இருப்பிடத்தைக் காட்டும்; பின்னணி கண்காணிப்புக்கு பதிலாக பயன்பாட்டின் போது மட்டும் அனுமதிக்கவும்.',
    },
    legitimateUseCase: {
      en: 'Often used once during KYC/onboarding to verify service region.',
      ta: 'சேவை பகுதியைச் சரிபார்க்க KYC-ன் போது ஒருமுறை தேவைப்படலாம்.',
    },
  },
  {
    key: 'CAMERA',
    label: { en: 'Camera', ta: 'கேமரா (Camera)' },
    defaultRisk: 'LOW',
    weight: 5,
    typicallyNeededForLoanApp: true,
    privacyImpact: {
      en: 'Only grant "While using the app" for capturing ID proofs or selfies.',
      ta: 'ஆவணம் அல்லது சுயபடம் எடுக்க பயன்பாட்டின் போது மட்டும் அனுமதி வழங்கவும்.',
    },
    legitimateUseCase: {
      en: 'Proportionate during one-time KYC document capture or video KYC.',
      ta: 'KYC ஆவணப் படம் அல்லது வீடியோ KYC-க்கு பொருத்தமானது.',
    },
  },
  {
    key: 'CALENDAR',
    label: { en: 'Calendar', ta: 'நாட்காட்டி (Calendar)' },
    defaultRisk: 'MEDIUM',
    weight: 10,
    typicallyNeededForLoanApp: false,
    privacyImpact: {
      en: 'Exposes schedule, meetings, and personal routines unrelated to loan servicing.',
      ta: 'உங்கள் தனிப்பட்ட அட்டவணை மற்றும் கூட்ட விவரங்களை வெளிப்படுத்துகிறது.',
    },
    legitimateUseCase: {
      en: 'Not required for lending apps.',
      ta: 'கடன் செயலிகளுக்கு அவசியமில்லை.',
    },
  },
  {
    key: 'NOTIFICATIONS',
    label: { en: 'Notifications', ta: 'அறிவிப்புகள் (Notifications)' },
    defaultRisk: 'LOW',
    weight: 2,
    typicallyNeededForLoanApp: true,
    privacyImpact: {
      en: 'Low privacy impact; allows sending EMI reminders and status updates.',
      ta: 'குறைந்த தனியுரிமை தாக்கம்; EMI நினைவூட்டல்களுக்கு பயன்படும்.',
    },
    legitimateUseCase: {
      en: 'Proportionate for payment reminders and official account alerts.',
      ta: 'தவணை நினைவூட்டல்களுக்கு பொருத்தமானது.',
    },
  },
];
