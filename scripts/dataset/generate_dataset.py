import json
import random
from pathlib import Path

RANDOM_SEED = 42
random.seed(RANDOM_SEED)

ROOT = Path(__file__).resolve().parents[2]
OUT_PATH = ROOT / "public" / "datasets" / "synthetic_messages.json"
OUT_PATH.parent.mkdir(parents=True, exist_ok=True)

# Each entry: (lang, category, template_text)
# Split strictly by template index within (label, lang) so NO template leaks across train/val/test!
SUSPICIOUS_TEMPLATES = [
    # English - Advance fee
    ("en", "advance_fee", "Congratulations! Your instant personal loan of Rs.{amt} is pre-approved. Pay Rs.{fee} processing fee immediately to receive cash in 10 minutes: {url}"),
    ("en", "advance_fee", "URGENT: Your Rs.{amt} loan file is on hold. Transfer Rs.{fee} refundable security deposit via UPI now to release funds immediately."),
    ("en", "advance_fee", "Final reminder: Pay GST & verification charge of Rs.{fee} before 5 PM today to unlock your approved loan of Rs.{amt}. Call {phone}."),
    ("en", "advance_fee", "Approved! Zero CIBIL check Rs.{amt} loan ready. First send Rs.{fee} insurance deposit to agent UPI id fastcash.syn@ybl."),
    ("en", "advance_fee", "Loan sanctioned without documents! To credit Rs.{amt} to your bank, complete Rs.{fee} agreement stamp fee at {url}"),
    ("en", "advance_fee", "Quick approval notice: Deposit Rs.{fee} as refundable documentation fee within 30 minutes to disburse Rs.{amt}. Contact {phone}."),
    ("en", "advance_fee", "Your digital loan request for Rs.{amt} is confirmed. Pay Rs.{fee} disbursement clearance charge before money transfer."),
    ("en", "advance_fee", "Last chance to claim Rs.{amt} guaranteed loan. Send Rs.{fee} file opening fee via GPay or PhonePe to {phone}."),
    ("en", "advance_fee", "Special sanction letter ready for Rs.{amt}. Remit Rs.{fee} activation cost upfront to activate bank payout."),
    ("en", "advance_fee", "Fast cash desk: Your mobile number won eligibility for Rs.{amt}. Pay Rs.{fee} token advance right away at {url}"),

    # English - OTP / PIN phishing
    ("en", "otp_request", "Verify your Rs.{amt} loan KYC now. Reply with the 6-digit OTP sent to your mobile or your loan account will be blocked. {url}"),
    ("en", "otp_request", "Bank Alert: Enter your ATM PIN and net banking password at {url} to confirm loan subsidy credit of Rs.{amt}."),
    ("en", "otp_request", "Share your OTP with our executive on {phone} to waive loan processing charges and complete instant KYC."),
    ("en", "otp_request", "Urgent KYC update for your loan approval. Submit Aadhaar OTP and UPI PIN via {url} within 15 minutes."),
    ("en", "otp_request", "Dear applicant, tell us the verification code received by SMS to release your Rs.{amt} instant cash loan."),
    ("en", "otp_request", "Security hold: Confirm CVV and OTP on {url} immediately to prevent loan cancellation today."),

    # English - Unrealistic promises
    ("en", "unrealistic_promise", "100% guaranteed loan approval of Rs.{amt} at 0% interest! No CIBIL, no income proof, no bank visit. Apply now: {url}"),
    ("en", "unrealistic_promise", "Instant cash Rs.{amt} in 2 minutes! Even blacklisted defaulters eligible. Zero interest for 5 years. Click {url}"),
    ("en", "unrealistic_promise", "Guaranteed government mudra cash Rs.{amt} free subsidy! Pay only Rs.{fee} registration fee at {url}."),
    ("en", "unrealistic_promise", "No documents, no repayment for 12 months, 0% interest personal loan up to Rs.{amt}. WhatsApp {phone} now!"),
    ("en", "unrealistic_promise", "Instant salary loan Rs.{amt} approved for everyone! No verification needed. Download APK directly from {url}"),

    # English - Urgency & Threat
    ("en", "threat", "FINAL WARNING: Your overdue loan penalty doubled. Pay Rs.{fee} in 1 hour or legal notice and police complaint will be filed immediately."),
    ("en", "threat", "Your contacts list will be messaged with defamation alerts unless Rs.{fee} extension fee is paid today via {url}"),
    ("en", "threat", "Account freeze threat! Settle Rs.{amt} dues within 2 hours through agent {phone} or recovery team will visit your workplace."),
    ("en", "threat", "Urgent legal action pending! Your Aadhaar will be blacklisted in all banks unless you transfer Rs.{fee} now."),
    ("en", "threat", "Last 30 minutes left to close penalty hold. Failure to pay Rs.{fee} will result in sharing your photos with family contacts."),

    # English - Suspicious URL & impersonation
    ("en", "impersonation_url", "SBI-InstantLoan Alert: Your Rs.{amt} festive loan is waiting. Claim at {url} before midnight."),
    ("en", "impersonation_url", "HDFC-KYC Verify: Update PAN to unlock Rs.{amt} pre-approved overdraft. Open {url} immediately."),
    ("en", "impersonation_url", "RBI approved instant cash scheme Rs.{amt} without collateral. Register via unknown link {url}"),
    ("en", "impersonation_url", "BajajFastLoan offer: Get Rs.{amt} in 5 mins. Install our loan app APK from {url} and allow contacts & SMS."),
    ("en", "impersonation_url", "ICICI Credit Booster: Claim Rs.{amt} top-up loan at {url} using your netbanking OTP."),
    ("en", "impersonation_url", "PM Special Loan Portal: Approved Rs.{amt} for your mobile number. Pay Rs.{fee} portal charge at {url}"),
    ("en", "subtle_scam", "Exclusive invite: Quick personal funds up to Rs.{amt} available today only. Speak with advisor {phone} to settle file charges."),
    ("en", "subtle_scam", "Congratulations, credit upgrade granted! Complete online e-mandate confirmation on {url} right now to avoid expiry."),
    ("en", "subtle_scam", "Gentle nudge: Your sanction expires tonight. Confirm transfer of Rs.{fee} convenience charge to retain offer."),

    # Tamil
    ("ta", "advance_fee", "வாழ்த்துக்கள்! உங்களுக்கு ரூ.{amt} உடனடி கடன் ஒப்புதல் அளிக்கப்பட்டுள்ளது. பணம் பெற முதலில் ரூ.{fee} செயலாக்க கட்டணம் உடனே செலுத்தவும்: {url}"),
    ("ta", "advance_fee", "அவசரம்! உங்கள் ரூ.{amt} லோன் தயாராக உள்ளது. ரூ.{fee} பாதுகாப்பு வைப்புத்தொகை செலுத்தினால் 10 நிமிடத்தில் வங்கிக் கணக்கில் வரும்."),
    ("ta", "advance_fee", "உங்கள் தனிநபர் கடன் ரூ.{amt} அங்கீகரிக்கப்பட்டது. ஜிஎஸ்டி மற்றும் பதிவு கட்டணம் ரூ.{fee} UPI மூலம் உடனே அனுப்பவும். தொடர்புக்கு {phone}."),
    ("ta", "advance_fee", "லோன் பணம் விடுவிக்க ரூ.{fee} காப்பீட்டு கட்டணம் இன்று மாலைக்குள் செலுத்த வேண்டும். லிங்க்: {url}"),
    ("ta", "advance_fee", "ஆவணங்கள் இல்லாமல் ரூ.{amt} கடன் உறுதி. முதலில் ரூ.{fee} கோப்பு கட்டணம் அனுப்பினால் பணம் உடனே அனுப்பப்படும்."),
    ("ta", "otp_request", "உங்கள் கடன் KYC சரிபார்க்க மொபைலுக்கு வந்த 6 இலக்க OTP எண்ணை உடனே பகிரவும். இல்லையெனில் கணக்கு முடக்கப்படும்."),
    ("ta", "otp_request", "வங்கி எச்சரிக்கை: ரூ.{amt} கடன் பெற உங்கள் ATM PIN மற்றும் OTP ஐ {url} தளத்தில் உடனடியாக உள்ளிடவும்."),
    ("ta", "otp_request", "உடனடி கடன் ஒப்புதலுக்கு உங்கள் UPI PIN எண்ணை {phone} எண்ணில் உள்ள அதிகாரியிடம் தெரிவிக்கவும்."),
    ("ta", "otp_request", "ஆதார் KYC புதுப்பிக்கவும். உங்கள் கடனை உறுதிசெய்ய SMS இல் வந்த OTP குறியீட்டை பகிரவும்: {url}"),
    ("ta", "unrealistic_promise", "0% வட்டியில் ரூ.{amt} 100% உறுதி கடன்! சிபில் ஸ்கோர் தேவையில்லை, வருமானச் சான்று தேவையில்லை. உடனே விண்ணப்பிக்கவும்: {url}"),
    ("ta", "unrealistic_promise", "வெறும் 2 நிமிடத்தில் ரூ.{amt} உடனடி பணம்! அனைவருக்கும் கடன் உண்டு. வட்டி இல்லை. APK பதிவிறக்கம் செய்யவும்: {url}"),
    ("ta", "unrealistic_promise", "அரசு சிறப்பு கடன் ரூ.{amt} இலவச மானியத்துடன்! உடனே பெற ரூ.{fee} பதிவு கட்டணம் செலுத்தவும் {url}"),
    ("ta", "threat", "இறுதி எச்சரிக்கை! ரூ.{fee} கட்டணம் 1 மணி நேரத்தில் செலுத்தவில்லை என்றால் உங்கள் தொடர்பு பட்டியலுக்கு செய்தி அனுப்பப்படும்."),
    ("ta", "threat", "உடனே ரூ.{fee} அபராதம் கட்டாவிட்டால் காவல்துறை புகார் மற்றும் சட்ட நடவடிக்கை எடுக்கப்படும். தொடர்புக்கு {phone}."),
    ("ta", "threat", "உங்கள் கடனை செலுத்தத் தவறினால் குடும்பத்தினருக்கு புகைப்படங்கள் அனுப்பப்படும் என எச்சரிக்கை. உடனே செலுத்த {url}"),
    ("ta", "impersonation_url", "SBI உடனடி கடன் அறிவிப்பு: ரூ.{amt} பெற {url} இணைப்பில் உங்கள் வங்கி விவரங்களை உள்ளிடவும்."),
    ("ta", "impersonation_url", "அவசர கடன் சலுகை: உங்கள் ரூ.{amt} பணம் தயார். லிங்க் திறந்து {fee} ரூபாய் செலுத்தவும் {url}"),
    ("ta", "subtle_scam", "சிறப்பு அறிவிப்பு: உங்கள் எண் கடன் தகுதி பெற்றுள்ளது. இன்றுக்குள் முகவர் {phone} ஐ தொடர்பு கொண்டு பதிவு கட்டணம் செலுத்தவும்."),

    # Tanglish
    ("tanglish", "advance_fee", "Congrats! Ungalukku Rs.{amt} instant loan approve aayiduchu. Money kidaika mudhala Rs.{fee} processing fee GPay pannunga: {url}"),
    ("tanglish", "advance_fee", "Urgent bro, unga loan file ready. Rs.{fee} registration fee ippo UPI la anupuna 5 mins la Rs.{amt} account ku varum. Call {phone}"),
    ("tanglish", "advance_fee", "Zero CIBIL loan Rs.{amt} confirm! First Rs.{fee} refundable deposit transfer pannunga apram disburse pannuvom."),
    ("tanglish", "advance_fee", "Unga Rs.{amt} personal loan sanctioned. GST matrum insurance charge Rs.{fee} udane kattunga: {url}"),
    ("tanglish", "advance_fee", "Last chance! Rs.{fee} verification fee pay pannala na unga approved loan cancel aayidum. WhatsApp {phone}"),
    ("tanglish", "advance_fee", "Document illama Rs.{amt} loan udane venuma? Mudhala Rs.{fee} file charge anuppunga fastcash.syn@okaxis."),
    ("tanglish", "otp_request", "Loan KYC verify panna unga mobile ku vandha OTP number ah udane sollunga, illana loan block aagum."),
    ("tanglish", "otp_request", "Unga Rs.{amt} loan approve panna ATM PIN and OTP ah indha link la enter pannunga: {url}"),
    ("tanglish", "otp_request", "Sir, verification code SMS vandhirukkum, adha {phone} ku send pannunga appo dhan money release aagum."),
    ("tanglish", "otp_request", "Aadhaar KYC urgent update! Unga UPI PIN share pannunga loan subsidy credit panna: {url}"),
    ("tanglish", "unrealistic_promise", "0% interest la Rs.{amt} guaranteed loan! No CIBIL, no salary slip, 2 mins la instant cash. Click {url}"),
    ("tanglish", "unrealistic_promise", "100% guarantee loan ellarukum! Blacklisted customer kuda eligible. Zero interest offer today only: {url}"),
    ("tanglish", "unrealistic_promise", "No proof no verification instant cash Rs.{amt}! APK download panni contacts permission kudunga: {url}"),
    ("tanglish", "threat", "Final warning! 1 hour la Rs.{fee} pay pannala na unga contacts ellarukum message anuppuvom. Pay here {url}"),
    ("tanglish", "threat", "Urgent alert: Dues katta late aayiduchu, legal notice and police complaint poduvom. Call {phone} immediately."),
    ("tanglish", "threat", "Unga photo family ku share pannuvom if Rs.{fee} penalty ippo clear pannala na. Click {url}"),
    ("tanglish", "impersonation_url", "HDFC fast loan offer! Unga pre-approved Rs.{amt} loan claim panna indha link click pannunga: {url}"),
    ("tanglish", "impersonation_url", "RBI special cash scheme Rs.{amt} ready. Link open panni Rs.{fee} portal fee pay pannunga: {url}"),
    ("tanglish", "subtle_scam", "Hi sir, ungaluku quick funds Rs.{amt} ready iruku. Indha number {phone} ku message panni confirmation fee kelunga."),

    # Mixed
    ("mixed", "advance_fee", "URGENT கடன் அறிவிப்பு: Rs.{amt} instant loan ready! Processing fee Rs.{fee} உடனே pay pannunga via {url}"),
    ("mixed", "advance_fee", "Pre-approved loan ரூ.{amt}! Refundable security deposit Rs.{fee} GPay pannunga. Contact {phone}."),
    ("mixed", "otp_request", "KYC Verification: உங்கள் 6-digit OTP & UPI PIN ஐ {url} link la submit pannunga loan release panna."),
    ("mixed", "otp_request", "Bank hold notice: Share உங்கள் OTP number to release Rs.{amt} approved loan immediately. Call {phone}."),
    ("mixed", "unrealistic_promise", "100% Guaranteed கடன் ரூ.{amt}! 0% interest, No CIBIL check. Apply at {url} today!"),
    ("mixed", "threat", "FINAL WARNING: Rs.{fee} penalty உடனே kattala na contacts list ku message and legal action! {url}"),
    ("mixed", "impersonation_url", "SBI Loan Alert: உங்களுக்கு Rs.{amt} personal loan approved. Download APK from {url} now!"),
    ("mixed", "advance_fee", "வாழ்த்துக்கள்! Your loan Rs.{amt} sanctioned. Mudhala Rs.{fee} GST fee transfer pannunga to {phone}"),
    ("mixed", "subtle_scam", "Special கடன் offer Rs.{amt}! Last date today, quick verification fee kattunga at {url}"),
]

BENIGN_TEMPLATES = [
    # English - Genuine bank alerts & hard negatives
    ("en", "repayment_reminder", "Dear Customer, your loan EMI of Rs.{emi} for account ending XX{acc} is due on {date}. Please maintain sufficient balance. Ignore if already paid."),
    ("en", "repayment_reminder", "Reminder: Your home loan installment of Rs.{emi} is scheduled for auto-debit on {date}. Visit your branch or official bank app for statements."),
    ("en", "repayment_reminder", "Thank you! We have received your education loan EMI payment of Rs.{emi} on {date}. Reference ID: TXN{acc}91."),
    ("en", "repayment_reminder", "Your auto-debit mandate of Rs.{emi} toward car loan account XX{acc} was processed successfully on {date}."),
    ("en", "statement_info", "Your annual interest certificate for home loan account XX{acc} is now available inside your bank's official net banking portal."),
    ("en", "statement_info", "Loan account XX{acc} statement for last month has been generated. Never share your OTP, PIN, or password with anyone claiming to be bank staff."),
    ("en", "security_advisory", "Safety alert: Our bank never asks for advance processing fees via personal UPI or OTP over phone calls. Report suspicious offers at 1930."),
    ("en", "security_advisory", "Reminder from your bank: Only apply for personal loans through official branches or verified bank websites. Do not click unknown shortened links."),
    ("en", "status_update", "Your loan inquiry reference REQ{acc}12 has been received. A relationship manager will schedule a branch verification appointment during working hours."),
    ("en", "status_update", "Your requested gold loan repayment schedule for account XX{acc} has been emailed to your registered address."),
    ("en", "rate_notice", "Notice: Repo-linked lending rate revision effective {date} applies to floating rate home loans. Revised EMI schedule is available in your official app."),
    ("en", "rate_notice", "Your fixed deposit backed loan balance for account XX{acc} is Rs.{amt}. Processing fees, if any, are deducted transparently per your Key Fact Statement."),
    ("en", "general_bank", "Dear Customer, NEFT transfer of Rs.{emi} from account XX{acc} succeeded on {date}. If unauthorized, contact your branch immediately."),
    ("en", "general_bank", "Your bank branch will remain closed on {date} for a public holiday. Digital banking and scheduled EMI repayments continue normally."),
    ("en", "general_bank", "Welcome to online banking. Review your Key Fact Statement carefully for interest rate, APR, and late payment fee terms before signing any loan agreement."),
    ("en", "general_bank", "Your credit score inquiry was recorded following your written loan application at the branch on {date}."),
    ("en", "hard_negative", "Loan Closure Confirmation: Account XX{acc} is now fully repaid with zero pending dues. Collect your No Objection Certificate at the branch."),
    ("en", "hard_negative", "Important: Your approved personal loan disbursement of Rs.{amt} will only occur after in-branch document verification. Zero upfront cash requested."),
    ("en", "hard_negative", "Alert: Beware of messages promising instant guaranteed loans with 0% interest or asking for an advance fee before disbursement."),
    ("en", "hard_negative", "Your scheduled EMI debit of Rs.{emi} failed due to low balance. Please fund account XX{acc} before {date} to avoid standard late charges."),
    ("en", "benign_other", "Hi team, please share the Q3 project review slides before the 4 PM meeting tomorrow."),
    ("en", "benign_other", "Your parcel delivery is scheduled for {date} between 2 PM and 6 PM. No payment is due on delivery."),
    ("en", "benign_other", "Reminder: Monthly electricity bill of Rs.{emi} for consumer number {acc}456 is generated and due on {date}."),
    ("en", "benign_other", "Your dentist appointment is confirmed for {date} at 10:30 AM. Call the clinic reception if you need to reschedule."),
    ("en", "benign_other", "Receipt: Grocery order completed on {date} for Rs.{fee}. Thank you for shopping with us."),
    ("en", "benign_other", "College library notice: Your borrowed textbook is due for return on {date}. Late return fee is Rs.5 per day."),
    ("en", "benign_other", "Train ticket booking confirmed for {date}. PNR ends in {acc}. Wishing you a safe journey."),
    ("en", "benign_other", "Subscription renewal notice: Your annual cloud storage plan renews on {date} for Rs.{fee}. Cancel anytime in settings."),
    ("en", "benign_other", "Family dinner plan tonight at 8 PM near the park. Let me know if you want me to pick up sweets."),
    ("en", "benign_other", "Workshop confirmation: Your seat for the personal finance budgeting seminar on {date} is booked."),
    ("en", "benign_other", "Your mobile prepaid recharge of Rs.{fee} was successful on {date}. Plan validity is 28 days."),
    ("en", "benign_other", "Meeting reminder: Parent-teacher conference is scheduled on {date} at 9:30 AM in Room 104."),
    ("en", "benign_other", "Water supply maintenance will occur on {date} from 10 AM to 2 PM in Sector 4."),
    ("en", "benign_other", "Congratulations on completing your online certification! Download your badge from the student portal."),
    ("en", "benign_other", "Weather advisory: Light evening showers expected tomorrow. Please carry an umbrella while commuting."),

    # Tamil
    ("ta", "repayment_reminder", "அன்புள்ள வாடிக்கையாளர், உங்கள் கடன் கணக்கு XX{acc} க்கான ரூ.{emi} EMI தவணை {date} அன்று செலுத்த வேண்டும். கணக்கில் போதிய இருப்பு வைக்கவும்."),
    ("ta", "repayment_reminder", "நன்றி! உங்கள் வீட்டுக் கடன் தவணை ரூ.{emi} {date} அன்று வெற்றிகரமாக பெறப்பட்டது. குறிப்பு எண்: TXN{acc}88."),
    ("ta", "repayment_reminder", "நினைவூட்டல்: உங்கள் வாகனக் கடன் EMI ரூ.{emi} {date} அன்று தானாக வங்கிக் கணக்கிலிருந்து கழிக்கப்படும்."),
    ("ta", "statement_info", "உங்கள் கடன் கணக்கு XX{acc} க்கான வருடாந்திர வட்டி சான்றிதழ் அதிகாரப்பூர்வ வங்கி செயலியில் பதிவிறக்கம் செய்ய தயாராக உள்ளது."),
    ("ta", "security_advisory", "வங்கி பாதுகாப்பு அறிவிப்பு: OTP, PIN அல்லது கடவுச்சொல்லை யாரிடமும் பகிர வேண்டாம். கடன் பெறுவதற்கு முன் பணம் அனுப்ப வேண்டாம்."),
    ("ta", "security_advisory", "எச்சரிக்கை: தனிநபர் UPI கணக்கிற்கு செயலாக்க கட்டணம் அனுப்புமாறு வங்கி ஒருபோதும் கேட்பதில்லை. சந்தேகம் இருந்தால் கிளையை தொடர்பு கொள்ளவும்."),
    ("ta", "status_update", "உங்கள் கடன் விண்ணப்ப எண் REQ{acc}34 பெறப்பட்டது. ஆவண சரிபார்ப்பிற்கு வங்கி கிளைக்கு நேரில் வரவும்."),
    ("ta", "rate_notice", "உங்கள் கடன் வட்டி விகிதம் மற்றும் கட்டண விவரங்களை Key Fact Statement இல் சரிபார்க்கவும். ஒப்பந்தத்தில் கையெழுத்திடும் முன் படிக்கவும்."),
    ("ta", "hard_negative", "கடன் கணக்கு XX{acc} முழுமையாக முடிவடைந்துவிட்டது. தடையில்லா சான்றிதழை கிளையில் பெற்றுக்கொள்ளவும்."),
    ("ta", "hard_negative", "விழிப்புணர்வு: 0% வட்டி உடனடி கடன் மற்றும் முன்பணம் கேட்கும் போலி செய்திகளை நம்ப வேண்டாம்."),
    ("ta", "benign_other", "வணக்கம், நாளை காலை 10 மணிக்கு அலுவலகக் கூட்டம் உள்ளது. அனைவரும் தவறாமல் கலந்துகொள்ளவும்."),
    ("ta", "benign_other", "உங்கள் மின்சார கட்டண ரசீது எண் {acc}21 தொகை ரூ.{fee}. கடைசி தேதி {date}."),
    ("ta", "benign_other", "நூலக அறிவிப்பு: நீங்கள் வாங்கிய புத்தகத்தை {date} அன்று திருப்பித் தரவும்."),
    ("ta", "benign_other", "உங்கள் மருத்துவமனை முன்பதிவு {date} அன்று காலை 11 மணிக்கு உறுதி செய்யப்பட்டது."),
    ("ta", "benign_other", "பயண டிக்கெட் உறுதி செய்யப்பட்டது. தேதி {date}. பாதுகாப்பாக பயணிக்கவும்."),
    ("ta", "benign_other", "நாளை மதியம் 2 மணிக்கு குடும்ப விருந்து உள்ளது. அனைவரும் வரவும்."),
    ("ta", "benign_other", "உங்கள் ரீசார்ஜ் ரூ.{fee} வெற்றிகரமாக முடிந்தது."),
    ("ta", "benign_other", "பள்ளி விடுமுறை அறிவிப்பு: {date} அன்று வகுப்புகள் நடைபெறாது."),

    # Tanglish
    ("tanglish", "repayment_reminder", "Reminder: Unga home loan EMI Rs.{emi} {date} anru due. Account XX{acc} la sufficient balance vachikonga. Paid na ignore pannunga."),
    ("tanglish", "repayment_reminder", "Thanks! Unga car loan EMI Rs.{emi} {date} anru receive aayiduchu. Ref ID: TXN{acc}52."),
    ("tanglish", "statement_info", "Unga loan statement official bank app la download pannikalam. Branch timing 10 AM to 4 PM."),
    ("tanglish", "security_advisory", "Bank safety note: OTP, PIN, password yaarkitayum share pannathinga. Loan kidaika munnadi processing fee GPay panna vendam."),
    ("tanglish", "status_update", "Loan inquiry REQ{acc}09 receive aayiduchu. Verification ku working hours la bank branch la meeting schedule pannuvanga."),
    ("tanglish", "rate_notice", "Interest rate revision notice: Official app la revised EMI schedule check pannunga before signing any agreement."),
    ("tanglish", "hard_negative", "Loan closure notice: Unga account XX{acc} full ah close aayiduchu. NOC branch la collect pannikonga."),
    ("tanglish", "hard_negative", "Awareness tip: Instant guaranteed 0% loan nu varra unknown links ah click pannathinga."),
    ("tanglish", "benign_other", "Hi bro, nalaiku evening 5 PM project demo iruku. Slides ready panni vachirunga."),
    ("tanglish", "benign_other", "EB bill Rs.{fee} generate aayiduchu, last date {date}. Official portal la pay pannidunga."),
    ("tanglish", "benign_other", "Unga parcel {date} afternoon deliver aagum. Cash on delivery illa, already paid."),
    ("tanglish", "benign_other", "Macha library book return due {date}. Remember to submit on time."),
    ("tanglish", "benign_other", "Naளைக்கு college function morning 9 AM start aagum, friends ellarum varanga."),
    ("tanglish", "benign_other", "Doctor appointment {date} confirm aayiduchu. Reception ku call panni time verify pannikonga."),
    ("tanglish", "benign_other", "Bus ticket book panniten {date} ku. Evening 7 PM departure."),
    ("tanglish", "benign_other", "Recharge Rs.{fee} success aayiduchu, validity 28 days iruku."),
    ("tanglish", "benign_other", "Dinner ku veliya polaama innaiku night 8 PM? Reply pannunga."),
    ("tanglish", "benign_other", "Assignment submission last date {date}. Group folder la upload pannidunga."),
    ("tanglish", "benign_other", "Bike service completed, bill Rs.{fee}. Evening pickup pannikalam."),

    # Mixed
    ("mixed", "repayment_reminder", "Dear Customer, உங்கள் loan account XX{acc} EMI Rs.{emi} is due on {date}. Already paid na ignore pannunga."),
    ("mixed", "security_advisory", "Safety Alert: OTP / PIN yaarkitayum share pannathinga. Bank never asks advance fee before loan disbursement."),
    ("mixed", "statement_info", "உங்கள் home loan interest certificate is ready inside the official bank app. Ref: DOC{acc}17."),
    ("mixed", "status_update", "Loan application REQ{acc}44 received. ஆவண சரிபார்ப்பிற்கு nearest branch ku varavum."),
    ("mixed", "hard_negative", "Awareness: 0% interest கடன் மற்றும் advance fee கேட்கும் fake messages ah report pannunga."),
    ("mixed", "benign_other", "Reminder: நாளை 3 PM team meeting iruku. Please update the tracker sheet."),
    ("mixed", "benign_other", "Electricity bill Rs.{fee} generated for consumer {acc}. கடைசி தேதி {date}."),
    ("mixed", "benign_other", "Hospital appointment {date} உறுதி செய்யப்பட்டது. Please bring previous reports."),
    ("mixed", "benign_other", "Parcel delivered successfully on {date}. நன்றி for shopping with us."),
]

SUSPICIOUS_URLS = [
    "http://198.51.100.44/loan-kyc?otp=verify",
    "http://bit.ly/instant-loan-999-syn",
    "https://sbi-instant-loan-verify.xyz/apply?fee=999",
    "https://hdfc-kyc-update.top/claim?upi=pay",
    "https://tiny.one/fastcash-syn-01",
    "https://loan-approve-free.click/app.apk",
    "http://bajaj-quick-money.tk/disburse?token=123",
    "https://icici-credit-help.loan/login?redirect=http://203.0.113.9",
    "https://pm-mudra-free.zip/pay-fee?amt=1499",
    "https://xn--sb-loan-check-9ib.xyz/verify",
]

AMOUNTS = ["50,000", "75,000", "1,00,000", "2,00,000", "3,00,000", "5,00,000", "1,50,000"]
FEES = ["499", "999", "1,499", "1,999", "2,500", "2,999", "3,500"]
EMIS = ["4,250", "8,900", "12,400", "15,600", "18,200", "22,500", "6,750"]
PHONES = ["+91-90000-00112", "+91-90000-00234", "+91-90000-00456", "+91-90000-00789", "9000000321"]
DATES = ["05 Jan 2027", "10 Jan 2027", "15 Jan 2027", "28 Dec 2026", "02 Feb 2027", "18 Jan 2027"]
ACCS = ["4821", "1093", "7364", "2910", "5548", "8412", "3097", "6623"]

def fill(template: str) -> str:
    return (
        template
        .replace("{amt}", random.choice(AMOUNTS))
        .replace("{fee}", random.choice(FEES))
        .replace("{emi}", random.choice(EMIS))
        .replace("{phone}", random.choice(PHONES))
        .replace("{date}", random.choice(DATES))
        .replace("{acc}", random.choice(ACCS))
        .replace("{url}", random.choice(SUSPICIOUS_URLS))
    )

def assign_template_splits(templates, label):
    # Strictly assign each UNIQUE template to exactly one split (train/val/test)
    buckets = {}
    for idx, (lang, cat, tpl) in enumerate(templates):
        buckets.setdefault(lang, []).append((f"{label}_{lang}_{idx}", lang, cat, tpl))

    rows = []
    for lang, items in sorted(buckets.items()):
        random.shuffle(items)
        n = len(items)
        n_test = max(1, round(n * 0.20))
        n_val = max(1, round(n * 0.20))
        for i, (group_id, l, cat, tpl) in enumerate(items):
            split = "test" if i < n_test else ("val" if i < n_test + n_val else "train")
            # Emit 2 varied instances per train template, 1-2 per val/test to exceed 240 total with ZERO template overlap
            instances = 2 if split == "train" else 1
            seen_local = set()
            for _ in range(instances):
                for _try in range(5):
                    text = fill(tpl)
                    if text not in seen_local:
                        seen_local.add(text)
                        rows.append({
                            "text": text,
                            "label": label,
                            "language": l,
                            "category": cat,
                            "split": split,
                            "templateGroup": group_id,
                            "synthetic": True,
                        })
                        break
    return rows

def main():
    susp = assign_template_splits(SUSPICIOUS_TEMPLATES, "suspicious")
    benign = assign_template_splits(BENIGN_TEMPLATES, "benign")
    combined = susp + benign
    random.shuffle(combined)

    # Verify ZERO template group leakage across splits!
    by_split = {"train": set(), "val": set(), "test": set()}
    for r in combined:
        by_split[r["split"]].add(r["templateGroup"])
    assert not (by_split["train"] & by_split["val"]), "Template leakage train/val!"
    assert not (by_split["train"] & by_split["test"]), "Template leakage train/test!"
    assert not (by_split["val"] & by_split["test"]), "Template leakage val/test!"

    dataset = []
    for idx, row in enumerate(combined, start=1):
        dataset.append({
            "id": f"SYN-{idx:03d}",
            "text": row["text"],
            "label": row["label"],
            "language": row["language"],
            "category": row["category"],
            "split": row["split"],
            "synthetic": True,
        })

    OUT_PATH.write_text(json.dumps(dataset, ensure_ascii=False, indent=2), encoding="utf-8")

    counts = {}
    for d in dataset:
        k = (d["split"], d["label"])
        counts[k] = counts.get(k, 0) + 1
    print(f"Generated {len(dataset)} synthetic samples (ZERO template overlap across splits) -> {OUT_PATH}")
    for k in sorted(counts):
        print(f"  {k[0]:5s} | {k[1]:10s}: {counts[k]}")

if __name__ == "__main__":
    main()
