import type { LearningScenario } from '@/types';

export const LEARNING_SCENARIOS: LearningScenario[] = [
  {
    id: 'LRN-01',
    title: 'Instant Pre-Approved Fee Demand',
    difficulty: 'Beginner',
    language: 'en',
    channel: 'SMS',
    message:
      'SIMULATION: Congrats! Rs.2,00,000 instant personal loan approved. Pay Rs.999 processing fee immediately to receive money in 10 minutes: https://sbi-instant-loan.xyz/pay',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Suspicious — contains advance fee & lookalike link', isCorrect: true },
      { id: 'b', label: 'Legitimate — mentions SBI and instant approval', isCorrect: false },
    ],
    explanation: {
      en: 'Asking for an upfront fee before loan disbursement via an unofficial .xyz domain is a major warning sign. Regulated lenders deduct transparent fees from the disbursed amount or bill per Key Fact Statement.',
      ta: 'கடன் வழங்குவதற்கு முன்பே அதிகாரப்பூர்வமற்ற .xyz இணைப்பு வழியாக முன்பணம் கேட்பது முக்கிய எச்சரிக்கை அறிகுறியாகும். உண்மையான வங்கிகள் வெளிப்படையான கட்டண விவரங்களை Key Fact Statement-ல் தெரிவிக்கும்.',
    },
    keyIndicators: ['Advance fee request', 'Urgent 10-minute pressure', 'Lookalike .xyz domain'],
    synthetic: true,
  },
  {
    id: 'LRN-02',
    title: 'Monthly EMI Auto-Debit Reminder',
    difficulty: 'Beginner',
    language: 'en',
    channel: 'SMS',
    message:
      'SIMULATION: Dear Customer, your home loan EMI of Rs.14,250 for account ending XX4821 is due on 05 Jan 2027. Please maintain sufficient balance. Ignore if already paid.',
    correctLabel: 'LEGITIMATE',
    options: [
      { id: 'a', label: 'Suspicious — it mentions loan and EMI', isCorrect: false },
      { id: 'b', label: 'Likely Legitimate — standard reminder, no link or fee demand', isCorrect: true },
    ],
    explanation: {
      en: 'Mentioning "loan" or "EMI" does not make a message fraudulent. This message asks for no OTP, contains no suspicious link, requests no personal UPI transfer, and tells you to ignore if already paid.',
      ta: '"கடன்" அல்லது "EMI" என்ற சொல் இருப்பதால் மட்டுமே ஒரு செய்தி மோசடியானது அல்ல. இதில் OTP, சந்தேகத்திற்குரிய இணைப்பு அல்லது முன்பணக் கோரிக்கை எதுவும் இல்லை.',
    },
    keyIndicators: ['No suspicious URL', 'No advance payment demand', 'Standard bank wording'],
    synthetic: true,
  },
  {
    id: 'LRN-03',
    title: 'Tamil Advance Deposit Trap',
    difficulty: 'Beginner',
    language: 'ta',
    channel: 'WhatsApp',
    message:
      'SIMULATION: வாழ்த்துக்கள்! உங்களுக்கு ரூ.3,00,000 உடனடி கடன் ஒப்புதல் அளிக்கப்பட்டுள்ளது. பணம் பெற முதலில் ரூ.1,499 பாதுகாப்பு வைப்புத்தொகை UPI மூலம் உடனே அனுப்பவும்.',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Suspicious — upfront security deposit requested before payout', isCorrect: true },
      { id: 'b', label: 'Legitimate — refundable deposits are normal for WhatsApp loans', isCorrect: false },
    ],
    explanation: {
      en: 'This Tamil message promises an approved ₹3,00,000 loan while demanding ₹1,499 upfront via UPI as a "security deposit". Never pay an unverified advance fee to unlock loan funds.',
      ta: 'ரூ.3,00,000 கடன் ஒப்புதல் என்று கூறி, பணம் பெறுவதற்கு முன் ரூ.1,499 பாதுகாப்பு வைப்புத்தொகை UPI-ல் கேட்பது மோசடிக்கான வலுவான அறிகுறியாகும்.',
    },
    keyIndicators: ['முதலில் பாதுகாப்பு வைப்புத்தொகை', 'உடனடி UPI கோரிக்கை'],
    synthetic: true,
  },
  {
    id: 'LRN-04',
    title: 'Tanglish OTP Phishing',
    difficulty: 'Beginner',
    language: 'tanglish',
    channel: 'SMS',
    message:
      'SIMULATION: Urgent bro! Loan KYC verify panna unga mobile ku vandha 6-digit OTP number ah udane sollunga, illana loan block aagum.',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Legitimate — banks need OTP over SMS to unblock loans', isCorrect: false },
      { id: 'b', label: 'Suspicious — asks to share OTP under urgency', isCorrect: true },
    ],
    explanation: {
      en: 'No legitimate bank or NBFC executive will ask you to share a 6-digit OTP over phone, SMS, or WhatsApp. Sharing OTPs can authorize unauthorized transactions or account takeovers.',
      ta: 'எந்தவொரு உண்மையான வங்கி அதிகாரியும் தொலைபேசி அல்லது SMS மூலம் 6 இலக்க OTP-ஐ பகிரக் கேட்க மாட்டார்கள். OTP பகிர்வது நிதி இழப்புக்கு வழிவகுக்கும்.',
    },
    keyIndicators: ['OTP share request', 'Threat of account block', 'Informal urgency'],
    synthetic: true,
  },
  {
    id: 'LRN-05',
    title: 'Zero-Interest Guaranteed Claim',
    difficulty: 'Beginner',
    language: 'en',
    channel: 'SMS',
    message:
      'SIMULATION: 100% guaranteed loan Rs.5,00,000 at 0% interest! No CIBIL, no income proof, no bank visit. Click http://bit.ly/instant-zero-syn',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Suspicious — unrealistic promises plus shortened link', isCorrect: true },
      { id: 'b', label: 'Legitimate — festive 0% personal loan scheme', isCorrect: false },
    ],
    explanation: {
      en: '"100% guaranteed", "0% interest", "no CIBIL", and "no documents" combined with a shortened link (bit.ly) are classic lures used to harvest details or demand hidden fees.',
      ta: '"100% உறுதி", "0% வட்டி", "சிபில் தேவையில்லை" போன்ற நம்பமுடியாத வாக்குறுதிகள் மற்றும் சுருக்கப்பட்ட இணைப்பு (bit.ly) மோசடி வலையின் பொதுவான அறிகுறிகள்.',
    },
    keyIndicators: ['Unrealistic 0% guarantee', 'No CIBIL/document claim', 'URL shortener'],
    synthetic: true,
  },
  {
    id: 'LRN-06',
    title: 'Tamil Genuine Bank Security Advisory',
    difficulty: 'Intermediate',
    language: 'ta',
    channel: 'SMS',
    message:
      'SIMULATION: வங்கி பாதுகாப்பு அறிவிப்பு: OTP, PIN அல்லது கடவுச்சொல்லை யாரிடமும் பகிர வேண்டாம். கடன் பெறுவதற்கு முன் பணம் அனுப்ப வேண்டாம்.',
    correctLabel: 'LEGITIMATE',
    options: [
      { id: 'a', label: 'Suspicious — mentions OTP and advance fee words', isCorrect: false },
      { id: 'b', label: 'Legitimate — educational warning NOT asking for data or money', isCorrect: true },
    ],
    explanation: {
      en: 'Simple keyword filters falsely flag this message because it mentions OTP and advance payment. Context matters: it is WARNING you NOT to share OTPs or pay upfront!',
      ta: 'இதில் "OTP" மற்றும் "முன்பணம்" என்ற சொற்கள் இருந்தாலும், அவற்றை பகிர வேண்டாம் என்று எச்சரிக்கும் பாதுகாப்பு செய்தியாகும். சூழலைப் புரிந்துகொள்வது அவசியம்.',
    },
    keyIndicators: ['Protective advisory tone', 'No URL or money request'],
    synthetic: true,
  },
  {
    id: 'LRN-07',
    title: 'IP-Address Loan Portal Link',
    difficulty: 'Intermediate',
    language: 'en',
    channel: 'Link',
    message:
      'SIMULATION: Complete your personal loan agreement upload securely here: http://198.51.100.44/loan-kyc?otp=verify&token=9821',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Suspicious — raw IP address, HTTP, and OTP query parameter', isCorrect: true },
      { id: 'b', label: 'Legitimate — IP links are faster for banks', isCorrect: false },
    ],
    explanation: {
      en: 'Legitimate lending portals use registered domain names rather than raw IP addresses like 198.51.100.44 over unencrypted HTTP with "otp=verify" parameters.',
      ta: 'உண்மையான வங்கிகள் IP முகவரி (198.51.100.44) மற்றும் பாதுகாப்பற்ற HTTP இணைப்பில் OTP சரிபார்ப்பு பக்கங்களை வழங்குவதில்லை.',
    },
    keyIndicators: ['Raw IPv4 host', 'No HTTPS', 'Suspicious query parameter (otp=verify)'],
    synthetic: true,
  },
  {
    id: 'LRN-08',
    title: 'Tanglish Threatening Recovery Notice',
    difficulty: 'Intermediate',
    language: 'tanglish',
    channel: 'WhatsApp',
    message:
      'SIMULATION: Final warning! 1 hour la Rs.2,500 extension fee pay pannala na unga contacts ellarukum message & photo anuppuvom.',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Legitimate — normal late fee reminder', isCorrect: false },
      { id: 'b', label: 'Suspicious — extortion/contact-shaming threat', isCorrect: true },
    ],
    explanation: {
      en: 'Threatening to message your contacts list or share personal photos is illegal harassment often associated with predatory or fake loan apps, not lawful debt recovery.',
      ta: 'உங்கள் தொடர்பு பட்டியலுக்கு செய்தி அல்லது புகைப்படங்களை அனுப்புவேன் என்று மிரட்டுவது சட்டவிரோதமான மிரட்டலாகும்; இது உண்மையான கடன் வசூல் முறை அல்ல.',
    },
    keyIndicators: ['Contact shaming threat', '1-hour countdown pressure'],
    synthetic: true,
  },
  {
    id: 'LRN-09',
    title: 'Branch Loan Inquiry Confirmation',
    difficulty: 'Beginner',
    language: 'en',
    channel: 'SMS',
    message:
      'SIMULATION: Your loan inquiry reference REQ482112 has been received. A relationship manager will schedule a branch verification appointment during working hours.',
    correctLabel: 'LEGITIMATE',
    options: [
      { id: 'a', label: 'Likely Legitimate — invites in-branch verification, no fee/link', isCorrect: true },
      { id: 'b', label: 'Suspicious — mentions relationship manager', isCorrect: false },
    ],
    explanation: {
      en: 'This asks for no sensitive data, no upfront fee, and no link clicks. Still, independently call your branch using numbers from the official website when scheduling visits.',
      ta: 'இதில் எந்தவொரு ரகசிய தகவலும், முன்பணமும் அல்லது இணைப்பும் கேட்கப்படவில்லை. இருப்பினும் அதிகாரப்பூர்வ வங்கி இணையதள எண்ணை மட்டுமே பயன்படுத்தி சரிபார்க்கவும்.',
    },
    keyIndicators: ['In-branch verification', 'No urgency or link'],
    synthetic: true,
  },
  {
    id: 'LRN-10',
    title: 'Lookalike Bank Subdomain',
    difficulty: 'Advanced',
    language: 'en',
    channel: 'Link',
    message:
      'SIMULATION: HDFC pre-approved overdraft ready. Check status at https://hdfcbank.com.instant-verify.top/login',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Legitimate — starts with hdfcbank.com and has HTTPS', isCorrect: false },
      { id: 'b', label: 'Suspicious — real domain is instant-verify.top, not hdfcbank.com', isCorrect: true },
    ],
    explanation: {
      en: 'HTTPS does NOT prove legitimacy! In "hdfcbank.com.instant-verify.top", the actual registered domain is "instant-verify.top". Scammers place trusted brand names as subdomains to trick readers.',
      ta: 'HTTPS இருப்பதால் மட்டுமே இணையதளம் பாதுகாப்பானது ஆகாது! "hdfcbank.com.instant-verify.top" என்பதில் உண்மையான டொமைன் "instant-verify.top" மட்டுமே.',
    },
    keyIndicators: ['Deceptive subdomain nesting', 'HTTPS misconception', 'Unusual .top TLD'],
    synthetic: true,
  },
  {
    id: 'LRN-11',
    title: 'APK Sideload Loan App Invite',
    difficulty: 'Intermediate',
    language: 'mixed',
    channel: 'SMS',
    message:
      'SIMULATION: உடனடி Rs.1,00,000 loan! Download APK directly from https://fastcash-loan.click/app.apk and allow Contacts & SMS permissions.',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Suspicious — unknown APK sideload + excessive permissions', isCorrect: true },
      { id: 'b', label: 'Legitimate — banks often send APK files over SMS', isCorrect: false },
    ],
    explanation: {
      en: 'Never install APK files sent via SMS or WhatsApp. Loan apps demanding Contacts and SMS access pose serious privacy and blackmail risks.',
      ta: 'SMS அல்லது WhatsApp மூலம் அனுப்பப்படும் APK கோப்புகளை ஒருபோதும் நிறுவ வேண்டாம். Contacts மற்றும் SMS அனுமதி கேட்பது தீவிர தனியுரிமை ஆபத்தாகும்.',
    },
    keyIndicators: ['APK download link', 'Contacts & SMS permission request'],
    synthetic: true,
  },
  {
    id: 'LRN-12',
    title: 'Loan Closure & NOC Confirmation',
    difficulty: 'Intermediate',
    language: 'en',
    channel: 'SMS',
    message:
      'SIMULATION: Loan Closure Confirmation: Account XX7364 is now fully repaid with zero pending dues. Collect your No Objection Certificate at the branch.',
    correctLabel: 'LEGITIMATE',
    options: [
      { id: 'a', label: 'Likely Legitimate — informational closure note', isCorrect: true },
      { id: 'b', label: 'Suspicious — says "zero pending dues"', isCorrect: false },
    ],
    explanation: {
      en: 'Informational closure messages with no payment link, OTP request, or urgent CTA are normal. You can confirm independently inside your official bank portal.',
      ta: 'பணக் கோரிக்கை, இணைப்பு அல்லது OTP எதுவும் இல்லாத கடன் முடிவு அறிவிப்பு இயல்பானது. அதிகாரப்பூர்வ வங்கி செயலியில் இதை சரிபார்க்கலாம்.',
    },
    keyIndicators: ['No action link', 'Branch NOC pickup'],
    synthetic: true,
  },
  {
    id: 'LRN-13',
    title: 'QR Code to "Receive" Loan Funds',
    difficulty: 'Beginner',
    language: 'en',
    channel: 'QR / Payment',
    message:
      'SIMULATION: Agent says: "Scan this UPI QR code and enter your UPI PIN to receive your approved Rs.75,000 loan instantly."',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Legitimate — scanning QR & entering PIN receives money', isCorrect: false },
      { id: 'b', label: 'Suspicious — UPI PIN sends money OUT, never receives money', isCorrect: true },
    ],
    explanation: {
      en: 'Critical rule: Entering your UPI PIN always AUTHORIZES MONEY TO LEAVE your account. You never scan a QR code or enter a PIN to receive a loan disbursement.',
      ta: 'முக்கிய விதி: UPI PIN உள்ளிடுவது எப்போதும் உங்கள் கணக்கிலிருந்து பணம் வெளியே செல்ல மட்டுமே அனுமதிக்கிறது. பணம் பெற QR ஸ்கேன் செய்யவோ PIN உள்ளிடவோ தேவையில்லை.',
    },
    keyIndicators: ['PIN required to "receive" funds', 'UPI QR scam pattern'],
    synthetic: true,
  },
  {
    id: 'LRN-14',
    title: 'Tanglish EMI Paid Receipt',
    difficulty: 'Beginner',
    language: 'tanglish',
    channel: 'SMS',
    message:
      'SIMULATION: Thanks! Unga car loan EMI Rs.12,400 10 Jan 2027 anru receive aayiduchu. Ref ID: TXN554852.',
    correctLabel: 'LEGITIMATE',
    options: [
      { id: 'a', label: 'Likely Legitimate — simple receipt confirmation', isCorrect: true },
      { id: 'b', label: 'Suspicious — uses Tanglish words', isCorrect: false },
    ],
    explanation: {
      en: 'Regional or Tanglish phrasing alone is not a fraud signal. This receipt asks for no payment, credentials, or clicks.',
      ta: 'தங்லிஷ் மொழிநடை மட்டுமே மோசடி அறிகுறி அல்ல. இதில் பணக் கோரிக்கையோ, இணைப்போ, OTP கேட்பதோ இல்லை.',
    },
    keyIndicators: ['No suspicious request', 'Standard receipt format'],
    synthetic: true,
  },
  {
    id: 'LRN-15',
    title: 'Government Subsidy Fee Hoax',
    difficulty: 'Intermediate',
    language: 'ta',
    channel: 'WhatsApp',
    message:
      'SIMULATION: அரசு சிறப்பு முத்ரா கடன் ரூ.5,00,000 இலவச மானியத்துடன்! இன்றுக்குள் ரூ.1,999 பதிவு கட்டணம் செலுத்தவும்: https://pm-mudra-free.zip/pay',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Suspicious — fake free subsidy + upfront fee + .zip domain', isCorrect: true },
      { id: 'b', label: 'Legitimate — government scheme notice', isCorrect: false },
    ],
    explanation: {
      en: 'Official government schemes use verified .gov.in / .nic.in portals and never collect registration fees through arbitrary .zip links shared on WhatsApp.',
      ta: 'அரசு திட்டங்கள் .gov.in / .nic.in போன்ற அதிகாரப்பூர்வ தளங்களையே பயன்படுத்தும்; WhatsApp-ல் வரும் .zip இணைப்புகளில் பதிவு கட்டணம் கேட்காது.',
    },
    keyIndicators: ['Free subsidy lure', 'Upfront registration fee', 'High-risk .zip TLD'],
    synthetic: true,
  },
  {
    id: 'LRN-16',
    title: 'Missing Interest Disclosure Offer',
    difficulty: 'Advanced',
    language: 'en',
    channel: 'Loan Offer',
    message:
      'SIMULATION: Offer Letter: Get Rs.1,00,000 today! Pay easy weekly dues of Rs.4,000 for 40 weeks. Interest rate: TBD. Admin fee Rs.9,500 upfront before transfer.',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Suspicious — hides interest rate (total Rs.1,60,000) & demands upfront fee', isCorrect: true },
      { id: 'b', label: 'Legitimate — Rs.4,000 weekly sounds affordable', isCorrect: false },
    ],
    explanation: {
      en: '40 weeks × ₹4,000 = ₹1,60,000 repayment on ₹1,00,000 PLUS ₹9,500 upfront admin fee — while hiding the actual interest rate ("TBD"). Always calculate total outflow and demand a complete disclosure!',
      ta: '40 வாரம் × ₹4,000 = ₹1,60,000 திருப்பிச் செலுத்த வேண்டும்; மேலும் ₹9,500 முன்பணமும் கேட்கப்படுகிறது. ஆனால் வட்டி விகிதம் மறைக்கப்பட்டுள்ளது.',
    },
    keyIndicators: ['Missing interest disclosure', 'High total repayment', 'Upfront fee demand'],
    synthetic: true,
  },
  {
    id: 'LRN-17',
    title: 'Key Fact Statement Advisory',
    difficulty: 'Intermediate',
    language: 'en',
    channel: 'SMS',
    message:
      'SIMULATION: Review your Key Fact Statement carefully for interest rate, APR, processing fee, and late payment terms inside the official app before signing your loan agreement.',
    correctLabel: 'LEGITIMATE',
    options: [
      { id: 'a', label: 'Suspicious — mentions processing fee and late payment', isCorrect: false },
      { id: 'b', label: 'Legitimate — encourages transparent verification before signing', isCorrect: true },
    ],
    explanation: {
      en: 'Encouraging borrowers to inspect the Key Fact Statement (KFS) and APR inside an official app before signing is standard transparent practice.',
      ta: 'கையெழுத்திடும் முன் அதிகாரப்பூர்வ செயலியில் Key Fact Statement (KFS) மற்றும் APR விவரங்களைப் படிக்குமாறு அறிவுறுத்துவது வெளிப்படையான நடைமுறையாகும்.',
    },
    keyIndicators: ['Transparent KFS mention', 'No urgency or external link'],
    synthetic: true,
  },
  {
    id: 'LRN-18',
    title: 'Punycode Homograph Domain',
    difficulty: 'Advanced',
    language: 'en',
    channel: 'Link',
    message:
      'SIMULATION: Verify your loan account at https://xn--sb-loan-check-9ib.xyz/kyc to avoid cancellation.',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Suspicious — Punycode/IDN lookalike prefix + .xyz TLD', isCorrect: true },
      { id: 'b', label: 'Legitimate — special security code used by banks', isCorrect: false },
    ],
    explanation: {
      en: 'Domains starting with "xn--" are Punycode-encoded internationalized domains, sometimes used to visually imitate well-known Latin brand names (homograph attacks).',
      ta: '"xn--" எனத் தொடங்கும் டொமைன்கள் Punycode குறியீட்டால் உருவாக்கப்பட்டவை; சில சமயங்களில் பிரபல வங்கி பெயர்களைப் போல் தோற்றமளிக்க மோசடியாளர்கள் பயன்படுத்துகின்றனர்.',
    },
    keyIndicators: ['Punycode xn-- encoding', 'Suspicious .xyz extension'],
    synthetic: true,
  },
  {
    id: 'LRN-19',
    title: 'Mixed-Language GST Clearance Trap',
    difficulty: 'Intermediate',
    language: 'mixed',
    channel: 'WhatsApp',
    message:
      'SIMULATION: வாழ்த்துக்கள்! Your loan Rs.1,50,000 sanctioned. Mudhala Rs.2,999 GST & clearance fee transfer pannunga to +91-90000-00112.',
    correctLabel: 'SUSPICIOUS',
    options: [
      { id: 'a', label: 'Suspicious — demands GST fee upfront to personal phone number', isCorrect: true },
      { id: 'b', label: 'Legitimate — GST is always paid separately to an agent mobile', isCorrect: false },
    ],
    explanation: {
      en: 'Asking borrowers to pay GST or clearance charges to a personal mobile number before loan disbursement is a classic advance-fee pattern.',
      ta: 'கடன் வழங்குவதற்கு முன் GST அல்லது அனுமதி கட்டணத்தை தனிநபர் மொபைல் எண்ணுக்கு அனுப்புமாறு கேட்பது பொதுவான முன்பண மோசடி முறையாகும்.',
    },
    keyIndicators: ['Advance GST fee', 'Personal mobile transfer', 'Mixed urgency language'],
    synthetic: true,
  },
  {
    id: 'LRN-20',
    title: 'Ambiguous Unsolicited Callback Text',
    difficulty: 'Advanced',
    language: 'en',
    channel: 'SMS',
    message:
      'SIMULATION: Hi, regarding your inquiry please call us back during business hours tomorrow.',
    correctLabel: 'LEGITIMATE',
    options: [
      { id: 'a', label: 'Wait / Treat as Inconclusive or Low-Risk — insufficient details to verify', isCorrect: true },
      { id: 'b', label: 'Definitely high-risk loan fraud', isCorrect: false },
    ],
    explanation: {
      en: 'This message has NO loan lure, NO fee request, NO link, and NO lender name. A trustworthy detector should avoid accusing a vague message of fraud and mark it INCONCLUSIVE / insufficient evidence.',
      ta: 'இதில் கடன் ஆசைவார்த்தை, கட்டணக் கோரிக்கை, இணைப்பு அல்லது வங்கி பெயர் எதுவும் இல்லை. போதிய ஆதாரம் இல்லாதபோது இதை "முடிவு செய்ய இயலாது (INCONCLUSIVE)" எனக் கருதுவதே சரியானது.',
    },
    keyIndicators: ['Insufficient evidence', 'No fraud indicator present'],
    synthetic: true,
  },
];
