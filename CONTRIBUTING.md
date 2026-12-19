# Contributing to Kadan Kavalan AI

Thank you for helping protect borrowers from digital loan fraud!

## Guidelines

1. **Privacy First:** Never add remote AI API calls, analytics trackers, or telemetry that transmits private SMS messages, screenshots, URLs, or loan documents.
2. **Synthetic Data Only:** All test cases, datasets, and demos must use fictional, explicitly labeled `SYNTHETIC` data. Never commit personal numbers, real scam victims' info, or credentials.
3. **Honest Metrics:** Never modify evaluation datasets just to inflate scores, and never claim synthetic metrics represent real-world accuracy.
4. **Testing Before PR:**
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```
5. **Regional Languages:** New Indian language adapters belong in `src/engines/language/` and bilingual explanations in `src/engines/detection/rules.ts`.
