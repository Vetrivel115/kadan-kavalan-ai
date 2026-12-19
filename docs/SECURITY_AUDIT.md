# Kadan Kavalan — Security Audit Report

**Scope:** Defensive static analysis, input-validation tests, Content Security Policy review, FastAPI CORS/traversal checks, and `npm audit` dependency vulnerability review.

---

## 1. Static Code Scan (`src/`)

| Pattern Checked | Hits | Status |
|---|---:|---|
| `dangerouslySetInnerHTML` | 0 | **PASS** |
| `.innerHTML =` | 0 | **PASS** |
| `eval(` | 0 | **PASS** |
| `new Function(` | 0 | **PASS** |
| `window.open(` | 0 | **PASS** |
| `console.log/debug/info(` | 0 | **PASS** |
| Hardcoded `fetch('http(s)://...')` | 0 | **PASS** |
| Hardcoded secrets/API keys | 0 | **PASS** |

---

## 2. Content Security Policy (`index.html`)

- `default-src 'self'`
- `script-src 'self' 'wasm-unsafe-eval' blob:` (needed for Tesseract WASM worker)
- `connect-src 'self' blob: data:` — **blocks outbound XHR/fetch telemetry to third-party domains!**
- `object-src 'none'; base-uri 'self'; form-action 'self'`
- *Tradeoff noted:* Because `connect-src` blocks external CDNs, `tesseract.js` cannot download remote `.traineddata` packs unless hosted locally under `public/`. The UI handles this gracefully and preserves manual editing.

---

## 3. Input Validation & Privacy Controls

- **XSS:** Verified `<script>alert('xss')</script><img src=x onerror=alert(1)>` renders as harmless plain text in React JSX (no script execution).
- **File Uploads:** `validateImageFile` rejects `.svg`/non-image MIME types and files > 8 MB; `validateTextDocFile` rejects `.exe`/binary files and files > 2 MB.
- **Data Redaction:** `maskSensitiveInfo` verified to redact 10-digit Indian phones, 6-digit OTPs, UPI IDs, and 9–18 digit account numbers.
- **FastAPI Backend:** Read-only `GET` endpoints only; `POST /health` returns `405`; path traversal returns `404`; CORS allows only `http://localhost:5173` / `http://127.0.0.1:5173`.

---

## 4. Dependency Vulnerability Audit (`npm audit`)

Summary: **11 total** (`6 moderate`, `1 high`, `4 critical`, `0 low`).

| Package | Severity | Exposure | Remediation |
|---|---|---|---|
| `jspdf@2.5.2` | CRITICAL | Runtime PDF exporter (ReDoS/DoS); app uses plain-text `doc.text(...)` only, not `doc.html(...)`. | Upgrade to `jspdf@4.2.1` (semver-major) and retest PDF export. |
| `dompurify` (via `jspdf`) | HIGH | Transitive HTML sanitizer XSS; **not invoked** by our plain-text PDF calls. | Resolved automatically by upgrading `jspdf@4.2.1`. |
| `vitest@2.1.9` / `vite@6.4.6` / `tinypool` / `esbuild` / `vite-node` | CRITICAL / MODERATE | **Dev/test toolchain only** — not executed in user browsers. | Upgrade to `vitest@5` stack post-hackathon. |
| `glob` / `minimatch` / `workbox-build` | MODERATE | Build-time PWA packaging only. | Run `npm audit fix` when upgrading toolchain. |

> **Critical Verdict:** **0 open critical exploitable defects in application code.** One runtime dependency upgrade (`jspdf@4.2.1`) is recommended before any public production launch.
