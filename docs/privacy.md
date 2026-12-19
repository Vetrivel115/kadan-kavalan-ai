# Kadan Kavalan — Privacy & Security Disclosures

1. **On-Device Processing:** Message scanning, URL parsing, QR decoding, loan-terms calculation, lender name matching, permission assessment, report generation, and ML inference all execute entirely inside the user's browser.
2. **Zero Cloud Telemetry:** No private SMS content, screenshots, extracted URLs, or loan terms are sent to external APIs or analytics trackers.
3. **Offline Persistence:** Scan history, exported report logs, and learning progress are stored locally in IndexedDB. Users can delete individual scans, clear scan history, or wipe all local application data instantaneously from the Privacy Center.
4. **URL Safety:** The Link Intelligence and QR modules treat submitted URLs strictly as text strings and never fetch, open, redirect, or execute remote resources.
5. **Sensitive Data Minimization:** Reports and Family Safety Alerts automatically mask Indian phone numbers, 6-digit codes, UPI IDs, and long account numbers by default.
6. **Honest Limitations:**
   - Local ML model metrics reflect **synthetic** template-grouped test data and do not guarantee real-world accuracy.
   - Offline lender lookup uses a static snapshot and is **not** real-time RBI verification.
   - Browser PWAs cannot inspect installed Android apps' actual permissions.
   - Risk scores are advisory indicators, never legal proof of fraud.
   - Note on OCR: `tesseract.js` may attempt to download traineddata files unless pre-cached locally; the UI gracefully handles offline/CSP blocks and lets users inspect/edit text manually.
