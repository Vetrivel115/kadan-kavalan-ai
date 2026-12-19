# Kadan Kavalan — Accessibility & Responsive QA Report

**Target Standard:** WCAG 2.2 AA (practical hackathon target)  
**Verification Method:** Static code audit of JSX/Tailwind markup + React Testing Library accessible role queries (`getByRole`, `getByLabelText`, `getByPlaceholderText`).

---

## 1. Automated & Static Checks

| Check | Status | Notes |
|---|---|---|
| Accessible form labels & button roles | **PASS** | All tested controls in `workflows.test.tsx` resolved cleanly via semantic `role` and labels. |
| Navigation landmark (`aria-label="Main navigation"`) | **PASS** | Present in `AppLayout.tsx`. |
| Mobile drawer open/close `aria-label` | **PASS** | Present (`Open menu` / `Close menu`). |
| Speech rate slider `aria-label="Speech rate"` | **PASS** | Present in `VoiceControls.tsx`. |
| Non-color-only risk indicators | **PASS** | `RiskBadge` pairs distinct icons (`ShieldAlert`, `AlertTriangle`, `CheckCircle2`, `HelpCircle`) + text labels with color. |
| Bilingual font stack | **PASS** | Includes `Noto Sans Tamil` fallback alongside `Inter`. |
| Dark-theme contrast palette | **PASS** (code review) | White/light-slate text (`#F1F5F9` / `#CBD5E1`) on obsidian (`#0A0812` / `#131021`); emerald/rose/amber pills use soft translucent fills with bright text. |

---

## 2. Blocked / Manual Review Needed

- **360px / 390px / 430px / 768px / 1024px / 1440px / 1920px visual overflow screenshots:** `BLOCKED` (live browser subagent canceled by user).
- **`axe-core` automated DOM contrast & focus-ring audit:** `NOT RUN` (`axe-core` not installed).
- **Screen reader (NVDA/TalkBack) announcement testing:** `BLOCKED` (requires native assistive technology).
- **Light Mode:** Only the requested dark obsidian-violet theme is active (per explicit user design directive); no light/dark switcher is implemented.
