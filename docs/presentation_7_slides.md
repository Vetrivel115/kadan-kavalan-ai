# Kadan Kavalan — 7-Slide Hackathon Presentation & Demo Script

**Event:** HACKDAY 2.0 · **Problem ID:** FIN07 · **Track:** FinTech for Social Good

---

## Slide 1 – Problem Statement
- Digital lending scams in India disproportionately target first-time and regional-language smartphone users via SMS, WhatsApp, lookalike links, QR codes, and abusive loan apps.
- Existing checkers are often **English-only**, **cloud-dependent** (exposing private financial SMS to remote servers), and **opaque** (showing only a score without explanation).
- Victims lose money to advance processing fees, OTP/PIN phishing, and deceptive hidden charges — or struggle to distinguish genuine bank reminders from fraud.

## Slide 2 – Proposed Solution
- **Kadan Kavalan**: A multilingual, offline-capable, explainable **on-device PWA** built around `DETECT → ANALYZE → EXPLAIN → VERIFY → PROTECT → EDUCATE`.
- **15 Integrated Modules:** Message Scanner, Link Intelligence, Tamil/English/Tanglish NLP, Explainable Risk Scoring, Safety Recommendations, Local OCR, Voice Explanation, Offline PWA, 20-Scenario Learning Center, Lender Verification, Loan Terms Analyzer, QR Scam Detector, Permission Risk Analyzer, Privacy Center, and Fraud Reporting.
- **Privacy by Architecture:** Zero cloud uploads of private messages, screenshots, URLs, or loan documents.

## Slide 3 – Target Users
- **Regional Smartphone Borrowers** (Tamil & Tanglish speakers seeking accessible warnings and voice playback).
- **Students & First-Time Credit Users** evaluating instant digital loan offers and app permissions.
- **Families & Senior Citizens** needing clear, non-technical explanations and redacted family safety alerts.
- **Financial Literacy Educators & NGOs** using the 20 synthetic scenarios for offline awareness workshops.

## Slide 4 – Technical Approach
- **Frontend & PWA:** React 18, Vite, TypeScript, Tailwind CSS, Recharts, Zustand, IndexedDB, Workbox Service Worker.
- **Hybrid On-Device Engine:**
  - Layer 1: Weighted, deduplicated, negation-guarded rule engine (EN / TA / Tanglish).
  - Layer 2: Purely local structural URL parser (IP hosts, shorteners, Punycode, lookalike brands, APK downloads).
  - Layer 3: Browser-native **TF-IDF + L2 Logistic Regression** trained in Python (`scikit-learn`) on 242 synthetic messages with **strict template-grouped train/val/test split** (zero template leakage).
  - Layer 4: Uncertainty & `INCONCLUSIVE` gating.
- **Client-Side Tools:** `tesseract.js` OCR, `jsqr` QR decoding, `jspdf` masked PDF exports, Web Speech API TTS.
- **Real Held-Out Synthetic Test Metrics:** Precision `94.4%`, Recall `100.0%`, F1 `97.1%`, FPR `5.88%` (re-runnable live inside the app).

## Slide 5 – Market and Business Potential
- **Social Impact:** Reduces advance-fee loss, credential theft, and predatory app harassment across India's rapidly growing digital-credit base.
- **Distribution Paths:** Free citizen-facing PWA; white-label awareness toolkit for banks, NBFCs, fintechs, NGOs, and college financial-literacy programs.
- **Optional Sustainable Model:** Paid institutional dashboards for signed detection-rule management, custom regional dictionaries, and anonymized aggregate training curricula (never selling personal user SMS data).

## Slide 6 – Scalability and Future Scope
- **Extensible Language Adapters:** Architecture already structured to plug in **Hindi, Telugu, Malayalam, and Kannada** dictionaries & scripts with zero pipeline rewrite.
- **Federated / Privacy-Preserving Updates:** Signed Ed25519 ruleset & lightweight model weight bundles served via the optional FastAPI service.
- **Authorized Reference Sync:** Verified periodic snapshots from official public registries (always clearly timestamped).

## Slide 7 – If We Had More Time
- Native Android companion app with SMS Retriever / Notification Listener opt-in and real installed-app permission auditing.
- Self-hosted compressed Tamil/English Tesseract `.traineddata` bundles cached in PWA for 100% offline first-run OCR.
- Larger real-world anonymized, consented multilingual validation corpus with formal probability calibration (Platt scaling / isotonic regression).
- Full cryptographic Ed25519 Web Crypto signature verification for over-the-air ruleset updates.

---

## 3–5 Minute Live Demonstration Script

1. **0:00–0:45 (Hook & Dashboard):** Introduce HACKDAY 2.0 Problem FIN07. Show the Overview Dashboard, `Zero Cloud Uploads` badge, live `ONLINE/OFFLINE` indicator, and ruleset/model status.
2. **0:45–1:45 (Demo 1 — English Scam + Hard Negative):** Launch Demo 1 in Demo Mode. Point out `HIGH RISK`, highlighted advance fee + lookalike `.xyz` URL, Local ML probability & contributing n-grams, and explain **why a risk score is not proof of fraud**. Then click **Legitimate EMI Reminder** and **Ambiguous Short Message** (`INCONCLUSIVE`).
3. **1:45–2:30 (Demo 2 — Tamil & Voice):** Switch to Tamil scam message, toggle `தமிழில் விளக்கம்`, show Tamil explanations with preserved original text, and click **Play** on Voice Controls (reads explanation only!).
4. **2:30–3:15 (Demo 3 & 4 — OCR / QR / Loan Terms / Lender):** Show Screenshot Scanner synthetic generator (and explain OCR confidence vs risk), generate a synthetic UPI QR code warning about UPI PIN, open Loan Terms Analyzer (`LOAN-01`), and check `BajajFastLoan` in Lender Verification showing honest offline reference limitations.
5. **3:15–4:00 (Demo 5 — Intelligence & Privacy):** Open Scam Intelligence and click **Re-Run Evaluation in Browser** to prove real live ML metrics (TP=17, TN=16, FP=1, FN=0). Finish in Privacy Center showing IndexedDB counts and instant local data wipe!
