# Kadan Kavalan — Performance Report

**Measurement Basis:** Actual measured timings and Vite build artifacts on Windows 11 (`Node.js v22.18.0`, `Python 3.12.5`). No synthetic or fabricated Lighthouse numbers are reported.

---

## 1. Engine Latency Benchmarks (Measured)

| Operation | Environment | Median | p95 / Avg | Target | Status |
|---|---|---:|---:|---:|---|
| Hybrid Analysis Pipeline (Rules + URL + Local ML) | Node/Vitest (34 held-out samples) | **0.184 ms** | **0.939 ms** (p95) | < 50 ms | **PASS** |
| Python `scikit-learn` Test Inference | Python 3.12 (34 samples) | — | **0.0028 ms** (avg) | < 10 ms | **PASS** |
| Core Test Suite (29 tests across 3 files) | Vitest `jsdom` | ~1.5 s test time | — | < 30 s | **PASS** |

---

## 2. Production Bundle Size (`npm run build`)

| Asset | Raw Size | Gzip Size |
|---|---:|---:|
| `dist/assets/index-DfnxaAKD.js` | 1,564.01 kB | 481.28 kB |
| `dist/assets/html2canvas.esm-QH1iLAAe.js` | 202.38 kB | 48.04 kB |
| `dist/assets/index.es-CRjVih_Q.js` | 169.68 kB | 57.52 kB |
| `dist/assets/index-Di6Wf3dl.css` | 48.33 kB | 8.50 kB |
| `dist/assets/purify.es-BwoZCkIS.js` | 22.03 kB | 8.77 kB |
| `public/models/scam_classifier_v1.json` | 31.46 kB | — |
| `public/datasets/synthetic_messages.json` | 80.60 kB | — |
| **Total SW Precache (16 entries)** | **2,072.41 KiB** | — |

### Optimization Recommendation
- Main JS chunk exceeds Vite's 500 kB warning (`1.56 MB` raw, `481 kB` gzip) due to eagerly importing Recharts, Tesseract.js, jsPDF, and all 14 pages. Adding `React.lazy()` route splitting and `manualChunks` in `vite.config.ts` will significantly improve mobile first-load time.

---

## 3. Blocked Measurements
- **Lighthouse Mobile/Desktop Scores, First Contentful Paint, and Real-Device Memory Profiling:** `BLOCKED` (live browser audit tool/session unavailable in this run).
