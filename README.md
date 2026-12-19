<div align="center">
  <img src="public/icons/icon.svg" alt="Kadan Kavalan AI Logo" width="88" height="88" />
  <h1>Kadan Kavalan AI (கடன் காவலன்)</h1>
  <p><strong>AI-Powered Multilingual Digital Loan Fraud Detection, Lender Verification & Borrower Protection Platform</strong></p>
  <p>HACKDAY 2.0 · Official Problem ID: <code>FIN07</code> · Track: FinTech for Social Good</p>
</div>

> **Live Deployment URL:** `[Pending Vercel deployment — configure after GitHub push]`  
> **GitHub Repository:** `https://github.com/<your-username>/kadan-kavalan-ai`

---

## Problem Statement

Digital lending scams in India increasingly target regional-language smartphone users via SMS, WhatsApp, lookalike URLs, deceptive QR codes, and predatory loan apps. Most existing checkers are English-only, require uploading private financial messages to cloud APIs, and display opaque scores without explaining warning signs.

## Project Overview

**Kadan Kavalan AI** (`கடன் காவலன்` — *Loan Guardian*) is a privacy-first, offline-capable **on-device Progressive Web Application (PWA)** built around:

**`DETECT → ANALYZE → EXPLAIN → VERIFY → PROTECT → EDUCATE`**

All message analysis, URL parsing, local ML inference, QR decoding, loan-terms calculations, lender reference matching, and report exports execute **100% locally in the browser** with zero cloud uploads of private messages.

---

## Features (All 15 Modules + Supporting Tools)

- **Smart Message Scanner** (EN / தமிழ் / Tanglish / Mixed, evidence highlighting, sample library)
- **Suspicious Link Intelligence** (pure local parsing: IP hosts, shorteners, Punycode/homographs, lookalikes, `.apk` links, query params — never opens or fetches URLs)
- **Regional Language Intelligence** (script + Tanglish detection, variant normalization, independent EN/தமிழ் explanation toggle, extensible adapter registry)
- **Explainable Risk Scoring Engine** (weighted deduplicated rules + URL signal + local ML + uncertainty / `INCONCLUSIVE` gating)
- **Safety Recommendation Engine** (personalized guidance + official `1930` / `cybercrime.gov.in` emergency channels)
- **Screenshot OCR Scanner** (`tesseract.js` client-side OCR, image validation, editable transcript, Canvas demo screenshot generator)
- **Voice Explanation** (Web Speech API `ta-IN` / `en-IN` — reads explanation only by default with rate control & fallback)
- **Offline PWA Detection Engine** (Workbox service worker precaching app shell, ML model & dataset; IndexedDB history)
- **Scam Awareness Learning Center** (20 synthetic bilingual scenarios with persisted progress)
- **Legitimate Lender Verification** (local static snapshot of 20 major banks/NBFCs with Levenshtein impersonation checks — not real-time RBI API)
- **AI Loan Terms Analyzer** (offer parser, safe TXT/JSON upload, reducing-balance EMI calculator, disclosure & contradiction checks)
- **QR Code Scam Detector** (local `jsqr` decoding, UPI PIN warnings, 10 synthetic QR examples)
- **Loan App Permission Risk Analyzer** (honest manual proportionality checklist across 12 permissions)
- **Privacy Protection Center** (storage inspection, clear history, full local data wipe)
- **Reports, Scam Intelligence & Demo Mode** (masked PDF/JSON export, redacted Family Safety Alert, live in-browser ML evaluation dashboard, 5-step guided Hackathon Demo Mode)

---

## Technology Stack

- **Frontend:** React 18, Vite 6, TypeScript 5, Tailwind CSS 3, Framer Motion, Lucide React, Recharts, React Router 7, Zustand
- **On-Device AI & Media:** Custom hybrid rule engine, browser-native TF-IDF + L2 Logistic Regression (trained with Python `scikit-learn`), `tesseract.js`, `jsqr`, `qrcode`, `jspdf`, Web Speech API
- **Storage & Offline:** IndexedDB (`idb`), LocalStorage (UI preferences only), `vite-plugin-pwa` (Workbox)
- **Optional Metadata Backend:** Python 3.12 + FastAPI + Uvicorn (non-sensitive read-only metadata only; core PWA never requires it)

---

## Architecture

See [docs/architecture.md](docs/architecture.md) for Mermaid diagrams covering system architecture, workflow, hybrid ML pipeline, and IndexedDB schema.

---

## Local Development

```bash
# 1. Install frontend dependencies
npm install

# 2. (Optional) Regenerate synthetic dataset & retrain local ML model
python scripts/dataset/generate_dataset.py
python scripts/training/train_model.py

# 3. Start development server
npm run dev
```

### Testing & Production Build

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

---

## Environment Configuration

Copy `.env.example` to `.env` if deploying the optional metadata backend:

- `VITE_OPTIONAL_METADATA_API_URL` — Leave empty for pure on-device PWA mode.
- `APP_ENV` — `production` disables FastAPI interactive `/docs`.
- `ALLOWED_ORIGINS` — Comma-separated allowed frontend origins (e.g. `https://kadan-kavalan-ai.vercel.app`).
- `PORT` / `LOG_LEVEL` — Backend server port & logging level.

---

## Optional Backend API Documentation

Core fraud detection does **not** call any server. The optional FastAPI service (`backend/main.py`) exposes read-only `GET` endpoints:

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Service health check & privacy notice |
| `GET` | `/api/v1/ruleset/latest` | Ruleset manifest metadata |
| `GET` | `/api/v1/model/info` | Local ML model metadata |
| `GET` | `/api/v1/model/evaluation` | Held-out synthetic evaluation report |

Run locally:
```bash
pip install -r backend/requirements.txt
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

Or via Docker:
```bash
docker compose up --build
```

---

## Deployment Instructions

### Frontend (Vercel — Recommended)
1. Push this repository to GitHub (`kadan-kavalan-ai`).
2. Import the repository in [Vercel](https://vercel.com/new) — `vercel.json` is preconfigured with Vite build settings, SPA fallback rewrites, CSP, HSTS, and security headers.
3. Deploy — no secret environment variables are required for pure on-device PWA mode.

### Optional Backend (Render)
1. Connect the same GitHub repository to Render — `render.yaml` is preconfigured.
2. Set `ALLOWED_ORIGINS` to your deployed Vercel URL.

---

## Security, Privacy & Limitations

- Zero cloud uploads of private SMS messages, screenshots, URLs, or loan documents.
- Strict Content-Security-Policy (`connect-src 'self' blob: data:`).
- All demonstration datasets are explicitly labeled **`SYNTHETIC`**; synthetic ML metrics do not claim real-world fraud detection accuracy.
- Offline lender verification uses a static reference snapshot, not real-time RBI verification.
- See [docs/SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) and [docs/FINAL_RELEASE_REPORT.md](docs/FINAL_RELEASE_REPORT.md) for full QA findings.

---

## Team / Contributors

- `[Contributor Name 1 — Role]`
- `[Contributor Name 2 — Role]`

## License

License pending confirmation by the repository owner.
