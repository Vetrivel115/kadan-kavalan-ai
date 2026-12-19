# Kadan Kavalan AI — Deployment Readiness Report (Phase 1)

**Date:** 2026-12-19  
**Repository Name Target:** `kadan-kavalan-ai`

---

## 1. Detected Architecture & Versions

| Layer | Technology | Version / Location | Deployment Role |
|---|---|---|---|
| Frontend (Primary App) | React + Vite + TypeScript + Tailwind CSS | React `18.3.1`, Vite `6.4.6`, TS `5.7.2`, TW `3.4.17` | Static PWA (**Vercel** recommended) |
| Offline / PWA | `vite-plugin-pwa` (Workbox) | `0.21.2` (`dist/sw.js`) | Precaches app shell, ML model, dataset |
| Local Database | IndexedDB (`idb`) + LocalStorage | `kadan-kavalan-local-v1` (browser-local) | No external DB required |
| Local AI/ML | TF-IDF + L2 Logistic Regression | `public/models/scam_classifier_v1.json` (31.5 kB) | Browser-native inference |
| Optional Backend | Python FastAPI + Uvicorn | Python `3.12.5` (`backend/main.py`) | Read-only metadata API (**Render** / Docker) |
| Local Tooling | Git, Docker | `git` installed; `docker` installed; `gh` & `vercel` CLIs missing | Push/deploy require external auth |

---

## 2. Pre-Deployment Findings Addressed

1. **Missing Git repository & `.gitignore`** → Initializing `git` on `main`, adding strict `.gitignore` and `.dockerignore`.
2. **Missing `.env.example`** → Added safe placeholder-only `.env.example`.
3. **Missing Vercel SPA & security-header config** → Added `vercel.json` with SPA rewrites, CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and immutable asset caching.
4. **Hardcoded localhost CORS in `backend/main.py`** → Upgraded to read `ALLOWED_ORIGINS` from env, disable docs/OpenAPI in `APP_ENV=production`, and add safe exception handler.
5. **Single large JS bundle (`1.56 MB`)** → Added `manualChunks` in `vite.config.ts` to split React, Recharts, Motion/Icons, jsPDF, and OCR/QR vendors.
6. **External Auth Required for Push & Live Deploy:** No GitHub plugin/CLI (`gh`) or Vercel plugin/CLI (`vercel`) is currently authenticated in this environment. Ready to pause cleanly after committing locally and hand off exact commands / authorization step.
