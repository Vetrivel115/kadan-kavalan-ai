# Kadan Kavalan — Test Cases Specification

| Module | ID Range | Automated Verification | Status |
|---|---|---|---|
| M01 Smart Message Scanner | MSG-001..MSG-015 | `tests/unit/engines.test.ts`, `tests/unit/qa_comprehensive.test.ts`, `tests/integration/workflows.test.tsx` | Automated PASS (empty, long, Unicode, XSS, multi-URL, dedup, isolation, clear, sample select) |
| M02 Suspicious Link Detector | URL-001..URL-015 | `tests/unit/qa_comprehensive.test.ts`, `tests/integration/workflows.test.tsx` | Automated PASS (HTTPS, HTTP, IPv4, IPv6, shortener, lookalike, Punycode, subdomains, encoding, params, port, `@`, `.apk`, invalid, empty, long) |
| M03 Regional Language | LANG-001..LANG-015 | `tests/unit/qa_comprehensive.test.ts`, `tests/integration/workflows.test.tsx` | Automated PASS (TA/EN/Tanglish/Mixed, obfuscation, currency norm, EN↔TA toggle, original preservation); live visual font rendering `BLOCKED` |
| M04 Risk Scoring | RISK-001..RISK-010 | `tests/unit/engines.test.ts`, `tests/unit/qa_comprehensive.test.ts` | Automated PASS (bounds, dedup, negation guard, `INCONCLUSIVE`, ML fallback) |
| M05 Safety Recommendations | SAFE-001..SAFE-007 | `tests/unit/qa_comprehensive.test.ts` | Automated PASS (OTP, fee, URL, threat, official `1930` / `cybercrime.gov.in`) |
| M06 Screenshot OCR | OCR-001..OCR-012 | File validation unit tests (`SEC-005/006/007`) | Validation PASS; live Tesseract canvas/image extraction `BLOCKED` (browser subagent canceled & CDN blocked by CSP) |
| M07 Voice Explanation | VOICE-001..VOICE-010 | Static inspection of `speechService.ts` / `VoiceControls.tsx` | `BLOCKED` (requires real browser audio hardware & OS Tamil voice pack) |
| M08 Explainable Detection | EXP-001..EXP-009 | `tests/unit/engines.test.ts`, `tests/integration/workflows.test.tsx` | Automated PASS (non-overlapping spans, bilingual reasons, severity mapping) |
| M09 Offline Detection (PWA) | OFF-001..OFF-015 | `dist/sw.js` precache inspection + HTTP probe | Build/Precache PASS (16 entries incl. ML model & dataset); live offline toggle reload `BLOCKED` |
| M10 Learning Center | LEARN-001..LEARN-010 | `tests/unit/engines.test.ts`, `tests/integration/workflows.test.tsx` | Automated PASS (20 synthetic scenarios, Simulation badge, feedback) |
| M11 Lender Verification | LENDER-001..LENDER-010 | `tests/unit/engines.test.ts`, `tests/unit/qa_comprehensive.test.ts`, `tests/integration/workflows.test.tsx` | Automated PASS (exact, impersonation, generic-stem safety, no match, insufficient, offline disclosure) |
| M12 Loan Terms Analyzer | LOAN-001..LOAN-015 | `tests/unit/engines.test.ts`, `tests/unit/qa_comprehensive.test.ts`, `tests/integration/workflows.test.tsx` | Automated PASS (independent hand-verified EMI math, 0%, negative, mismatch, missing disclosures, `INCONCLUSIVE`) |
| M13 QR Code Scanner | QR-001..QR-010 | Code review + 10 synthetic payloads verified structurally | Live camera/image decode E2E `BLOCKED` (browser subagent canceled; camera hardware unavailable) |
| M14 Permission Analyzer | PERM-001..PERM-010 | `tests/unit/engines.test.ts`, `tests/unit/qa_comprehensive.test.ts`, `tests/integration/workflows.test.tsx` | Automated PASS (predatory, minimal, empty → `INCONCLUSIVE`, manual disclosure) |
| M15 Privacy Center | PRIV-001..PRIV-012 | Masking tests + static zero-telemetry scan | Masking/Static PASS; interactive IndexedDB wipe across reload `BLOCKED` (browser subagent canceled) |
| API Optional FastAPI | API-001..API-009 | `httpx.AsyncClient(ASGITransport)` script | **9/9 PASS** (health, ruleset, model info, eval, 404, 405, traversal, CORS allow/deny) |
| DEP Public Deployment | DEP-001..DEP-005 | N/A | **`BLOCKED`** (not yet deployed to a public HTTPS URL) |
