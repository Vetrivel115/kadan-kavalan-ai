# Kadan Kavalan — AI/ML Validation & Comparative Evaluation Report

**Model:** `Kadan Kavalan-tfidf-lr-1.0.0` (`TF-IDF 1–2 n-grams, sublinear TF, 900 features` + `L2 Logistic Regression`)  
**Dataset:** `public/datasets/synthetic_messages.json` — **242 SYNTHETIC messages** (strict **template-grouped** split: `train=174`, `val=34`, `test=34`; **zero template overlap** across splits).  
**Threshold:** `0.60` (selected on validation set only; test split never touched during training or tuning).

> [!WARNING]
> **Honesty Disclosure:** All evaluation metrics below were measured on **SYNTHETIC** hackathon messages. They do **NOT** prove real-world fraud-detection accuracy. Real-world SMS/WhatsApp traffic has far greater noise, slang, evolving evasion, and distribution shift.

---

## 1. Engine Comparison on Held-Out Test Split (`N = 34`, 17 suspicious / 17 benign)

### Pre-Fix QA Baseline (Before `BUG-001/002/003` Fixes)

| Engine | TP | TN | FP | FN | Precision | Recall | F1 | FPR |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Rule-Only | 14 | 17 | 0 | 3 | 100.0% | 82.4% | 90.3% | 0.0% |
| ML-Only (`thresh=0.60`) | 17 | 16 | 1 | 0 | 94.4% | 100.0% | 97.1% | 5.88% |
| **Hybrid (72% Rule+URL / 28% ML)** | 15 | 17 | 0 | 2 | 100.0% | 88.2% | 93.8% | 0.0% |

Pre-fix Hybrid breakdown by language:
- `en`: TP=7, TN=7, FP=0, FN=0 (F1 `100.0%`)
- `mixed`: TP=2, TN=2, FP=0, FN=0 (F1 `100.0%`)
- `ta`: TP=3, TN=4, FP=0, **FN=1** (F1 `85.7%`) → revealed `BUG-001` & `BUG-003`!
- `tanglish`: TP=3, TN=4, FP=0, **FN=1** (F1 `85.7%`) → revealed `BUG-002`!

### Post-Fix Regression Results (After Regex Window & Conditional Verb Fixes — Dataset Unchanged)

| Engine | TP | TN | FP | FN | Precision | Recall | F1 | FPR |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Rule-Only | 17 | 17 | 0 | 0 | 100.0% | 100.0% | 100.0% | 0.0% |
| ML-Only (`thresh=0.60`) | 17 | 16 | 1 | 0 | 94.4% | 100.0% | 97.1% | 5.88% |
| **Hybrid (72% Rule+URL / 28% ML)** | **17** | **17** | **0** | **0** | **100.0%** | **100.0%** | **100.0%** | **0.0%** |

Post-fix Hybrid breakdown by language: `en` (14), `ta` (8), `tanglish` (8), `mixed` (4) — all `0 FP, 0 FN` on the synthetic test split.

---

## 2. Strengths, Weaknesses & Bias Assessment

- **Rule-Only:** High precision and human-explainable matched spans; brittle against unexpected phrasing/window gaps (as `BUG-001/002/003` proved).
- **ML-Only:** Better generalization to unseen phrasings (caught all 3 messages rules initially missed!), but produced 1 English false positive and lacks exact phrase-level rule explanations.
- **Hybrid:** Combines precise rule evidence with ML generalization and clean fallback if the model artifact is unavailable.
- **Known Dataset Biases:** Small held-out split (`N=34`), template-generated vocabulary, Tamil/Tanglish morphology under-sampled compared to real regional WhatsApp messages, and synthetic URLs rather than live phishing domains.
