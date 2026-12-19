# Kadan Kavalan — Master QA Test Plan

**Project:** Kadan Kavalan (HACKDAY 2.0 · Official Problem ID: `FIN07`)  
**Track:** FinTech for Social Good — Regional-Language Fake-Loan Message and Link Checker (On-Device)  
**Test Environment:** Windows 11, Node.js `v22.18.0`, Python `3.12.5`, Vite dev/preview (`http://localhost:5173/`), Vitest `v2.1.9`, Live Browser Webview Subagent  
**Production Deployment URL:** Not yet deployed to a public HTTPS host — **Deployment tests marked `BLOCKED` (localhost only).**

---

## 1. Scope & Architecture Inventory

- **Frontend Routes (14):** `/`, `/scanner`, `/links`, `/screenshot`, `/loan-analyzer`, `/lender-verify`, `/qr-scanner`, `/permissions`, `/intelligence`, `/learning`, `/reports`, `/privacy`, `/settings`, `/demo`
- **Detection Engines:**
  - `src/engines/language/languageEngine.ts` (EN / TA / Tanglish / Mixed detection & normalization)
  - `src/engines/detection/rules.ts` (Weighted bilingual rule set `2026.12.1-syn` with negation guards)
  - `src/engines/url/urlEngine.ts` (Local structural URL parser, zero fetch/navigation)
  - `src/engines/ml/mlEngine.ts` (Browser-native TF-IDF + L2 Logistic Regression)
  - `src/engines/scoring/analysisPipeline.ts` (Hybrid fusion + uncertainty/`INCONCLUSIVE` gate + highlights)
  - `src/engines/explainability/recommendations.ts` (Personalized actions + official `1930` / `cybercrime.gov.in`)
  - `src/engines/lender/lenderEngine.ts` (Offline static reference snapshot — 20 major institutions)
  - `src/engines/loan/loanEngine.ts` (Offer parser + reducing-balance EMI calculator)
  - `src/engines/permission/permissionEngine.ts` (Manual 12-permission proportionality analyzer)
- **ML Model & Dataset:**
  - `public/datasets/synthetic_messages.json` (242 synthetic messages, zero template overlap across train/val/test)
  - `public/models/scam_classifier_v1.json` (900 features, threshold `0.60`)
- **Local Storage & PWA:**
  - IndexedDB (`Kadan Kavalan-ai-local-v1`: `scans`, `reports`, `kv`)
  - LocalStorage (`Kadan Kavalan-ui-prefs` — non-sensitive preferences only)
  - Service Worker (`dist/sw.js` + `dist/workbox-*.js` via `vite-plugin-pwa`)
- **Optional Backend:** `backend/main.py` (FastAPI read-only metadata API — not required by core PWA)
- **Known Simulated/Static Components:** Synthetic datasets labeled `SYNTHETIC`, local static lender snapshot (not real-time RBI), manual permission checklist (browser PWA cannot scan installed Android apps), Ed25519 signature schema validator (placeholder demo signature).

---

## 2. Master Feature Checklist

| ID | Module | Impl Status | Test Layers | Initial Focus |
|---|---|---|---|---|
| M01 | Smart Message Scanner | Implemented | Unit + Browser E2E | MSG-001..MSG-015 |
| M02 | Suspicious Link Detector | Implemented | Unit + Browser E2E | URL-001..URL-015 |
| M03 | Regional Language Intelligence | Implemented | Unit + Browser E2E | LANG-001..LANG-015 |
| M04 | Explainable Risk Scoring | Implemented | Unit + ML Eval | RISK-001..RISK-010 |
| M05 | Safety Recommendations | Implemented | Unit + Browser E2E | SAFE-001..SAFE-007 |
| M06 | Screenshot OCR (Tesseract.js) | Implemented | Unit + Browser E2E | OCR-001..OCR-012 |
| M07 | Voice Explanation (Web Speech) | Implemented | Browser + Code Review | VOICE-001..VOICE-010 |
| M08 | Explainable Scam Detection | Implemented | Unit + Browser E2E | Highlighting & spans |
| M09 | Offline Detection (PWA) | Implemented | Build + SW + Browser | OFF-001..OFF-015 |
| M10 | Scam Awareness Learning (20) | Implemented | Unit + Browser E2E | LEARN-001..LEARN-010 |
| M11 | Lender Verification | Implemented | Unit + Browser E2E | LENDER-001..LENDER-010 |
| M12 | Loan Terms Analyzer & EMI | Implemented | Unit + Browser E2E | LOAN-001..LOAN-015 |
| M13 | QR Code Scanner (jsQR) | Implemented | Unit + Browser E2E | QR-001..QR-010 |
| M14 | Permission Analyzer | Implemented | Unit + Browser E2E | PERM-001..PERM-010 |
| M15 | Privacy Center | Implemented | Browser + Storage | PRIV-001..PRIV-012 |
| SEC | Security & Dependency Audit | Implemented | Automated + Static | SEC-001..SEC-020 |
| ML | AI/ML Validation | Implemented | Scripted Held-Out | Rule vs ML vs Hybrid |
| API | Optional FastAPI Metadata API | Implemented | Pytest / HTTPX | Health, Ruleset, Model |
| PERF | Performance & Bundle | Implemented | Timed Benchmarks | PERF-001..PERF-012 |
| A11Y | Accessibility & Responsive | Implemented | Browser + Code Review | 360px–1920px, keyboard |
| DEP | Public Production Deployment | Not Deployed | Blocked | HTTPS public URL N/A |

---

## 3. Severity Definitions

- **CRITICAL:** App crash, privacy leak, severe XSS/security defect, or core detection completely broken.
- **HIGH:** Major feature broken, inaccurate fraud classification with high user impact, or financial calculation error.
- **MEDIUM:** Partial defect, edge-case inaccuracy, misleading UX, or missing validation.
- **LOW:** Cosmetic polish, minor spacing, bundle-size optimization, or documentation clarity.

---

## 4. Honesty & Evidence Rules

1. Every test status is strictly one of: `PASS`, `FAIL`, `BLOCKED`, or `NOT RUN`.
2. Any feature requiring hardware (physical Android device/camera), public HTTPS deployment, or external CDN language packs is marked `BLOCKED` or explicitly noted as emulated/offline-limited.
3. No synthetic ML metrics are reported as real-world fraud detection accuracy.
4. No production datasets are altered to inflate test results.
