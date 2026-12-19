# Kadan Kavalan — PWA & Offline Test Report

**Build Tool:** `vite-plugin-pwa v0.21.2` (`generateSW` / Workbox)  
**Output:** `dist/sw.js` (`1,967 bytes`), `dist/workbox-abeb32eb.js`, `dist/manifest.webmanifest` (`0.53 kB`)

---

## 1. Verified Offline Assets (`dist/sw.js`)

| Check | Result | Evidence |
|---|---|---|
| Service Worker generated | **PASS** | `dist/sw.js` present (1,967 B) |
| App shell precached (`index.html`) | **PASS** | Verified inside `dist/sw.js` |
| ML model precached (`scam_classifier_v1.json`) | **PASS** | Verified inside `dist/sw.js` (31.46 kB) |
| Synthetic dataset precached (`synthetic_messages.json`) | **PASS** | Verified inside `dist/sw.js` (80.60 kB) |
| PWA icons & manifest precached | **PASS** | `icon.svg`, `manifest.webmanifest` verified inside `dist/sw.js` |
| External caching blocked | **PASS** | `workbox.runtimeCaching` sets `NetworkOnly` for `https://.*` |
| Total precached assets | **PASS** | 16 entries (2,072.41 KiB) |
| ML-unavailable rules-only fallback | **PASS** | Verified via unit test (`setModelArtifactForTest(null)`) |
| No silent cloud sync on reconnect | **PASS** | Static scan confirmed `0` outbound `fetch('http(s)://...')` calls |

---

## 2. Blocked Live Offline Tests

- **Real Chrome offline toggle reload (`OFF-004`–`OFF-008`, `OFF-012`):** `BLOCKED` (live browser subagent was canceled by user).
- **Android Chrome PWA "Add to Home Screen" installation:** `BLOCKED` (requires HTTPS deployment + physical Android device).
- **Offline Tesseract OCR (`OFF-009`):** `BLOCKED` — strict CSP blocks CDN `.traineddata` fetch and packs are not pre-bundled in `public/`. UI displays a clear fallback notice and allows manual text inspection.
