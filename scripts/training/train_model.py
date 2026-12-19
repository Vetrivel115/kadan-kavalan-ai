import json
import time
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score, accuracy_score

ROOT = Path(__file__).resolve().parents[2]
DATASET_PATH = ROOT / "public" / "datasets" / "synthetic_messages.json"
MODEL_OUT = ROOT / "public" / "models" / "scam_classifier_v1.json"
EVAL_OUT = ROOT / "docs" / "model_evaluation_report.json"

MODEL_OUT.parent.mkdir(parents=True, exist_ok=True)
EVAL_OUT.parent.mkdir(parents=True, exist_ok=True)

def compute_metrics(y_true, y_pred, latency_ms=None):
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
    fpr = float(fp / (fp + tn)) if (fp + tn) > 0 else 0.0
    return {
        "total": int(len(y_true)),
        "tp": int(tp),
        "tn": int(tn),
        "fp": int(fp),
        "fn": int(fn),
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
        "f1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
        "falsePositiveRate": round(fpr, 4),
        **({"avgLatencyMs": round(float(latency_ms), 4)} if latency_ms is not None else {}),
    }

def main():
    data = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    train = [d for d in data if d["split"] == "train"]
    val = [d for d in data if d["split"] == "val"]
    test = [d for d in data if d["split"] == "test"]

    # Ensure zero leakage between splits
    train_texts = {d["text"] for d in train}
    val_texts = {d["text"] for d in val}
    test_texts = {d["text"] for d in test}
    assert not (train_texts & val_texts), "Data leakage between train and val!"
    assert not (train_texts & test_texts), "Data leakage between train and test!"
    assert not (val_texts & test_texts), "Data leakage between val and test!"

    X_train = [d["text"].lower() for d in train]
    y_train = np.array([1 if d["label"] == "suspicious" else 0 for d in train])
    X_val = [d["text"].lower() for d in val]
    y_val = np.array([1 if d["label"] == "suspicious" else 0 for d in val])
    X_test = [d["text"].lower() for d in test]
    y_test = np.array([1 if d["label"] == "suspicious" else 0 for d in test])

    # Token pattern preserves Tamil Unicode words and English/Tanglish alphanumeric tokens
    # Matches JS runtime regex /[\p{L}\p{M}\p{N}]{2,}/gu closely
    vectorizer = TfidfVectorizer(
        lowercase=True,
        ngram_range=(1, 2),
        min_df=2,
        max_features=900,
        sublinear_tf=True,
        token_pattern=r"(?u)[\w\u0B80-\u0BFF]{2,}",
    )

    X_tr = vectorizer.fit_transform(X_train)
    X_va = vectorizer.transform(X_val)
    X_te = vectorizer.transform(X_test)

    # Regularized Logistic Regression (calibrated probabilities, lightweight export)
    clf = LogisticRegression(C=2.5, max_iter=500, random_state=42)
    clf.fit(X_tr, y_train)

    # Tune threshold on validation set only (maximizing F1, slightly penalizing FPR)
    val_probs = clf.predict_proba(X_va)[:, 1]
    best_thresh = 0.5
    best_score = -1.0
    for th in np.linspace(0.35, 0.70, 36):
        preds = (val_probs >= th).astype(int)
        f1 = f1_score(y_val, preds, zero_division=0)
        if f1 > best_score:
            best_score = f1
            best_thresh = float(round(th, 2))

    val_preds = (val_probs >= best_thresh).astype(int)
    val_metrics = compute_metrics(y_val, val_preds)

    # Measure held-out test latency and metrics (NEVER used during training/tuning)
    t0 = time.perf_counter()
    test_probs = clf.predict_proba(X_te)[:, 1]
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    avg_latency = elapsed_ms / max(1, len(test))
    test_preds = (test_probs >= best_thresh).astype(int)
    test_metrics = compute_metrics(y_test, test_preds, latency_ms=avg_latency)

    vocab_items = sorted(vectorizer.vocabulary_.items(), key=lambda x: x[1])
    vocab = [term for term, _ in vocab_items]
    idf = [round(float(x), 6) for x in vectorizer.idf_.tolist()]
    weights = [round(float(x), 6) for x in clf.coef_[0].tolist()]
    intercept = round(float(clf.intercept_[0]), 6)

    artifact = {
        "modelVersion": "loanshield-tfidf-lr-1.0.0",
        "algorithm": "TF-IDF (1-2 ngrams, sublinear TF) + L2 Logistic Regression",
        "trainedAt": datetime.now(timezone.utc).isoformat(),
        "syntheticDataNotice": "Trained and evaluated strictly on SYNTHETIC hackathon messages. Metrics do NOT represent real-world fraud detection accuracy.",
        "splitCounts": {"train": len(train), "val": len(val), "test": len(test)},
        "classes": ["benign", "suspicious"],
        "vocab": vocab,
        "idf": idf,
        "weights": weights,
        "intercept": intercept,
        "ngramRange": [1, 2],
        "threshold": best_thresh,
        "metrics": {
            "validation": val_metrics,
            "test": test_metrics,
        },
    }

    MODEL_OUT.write_text(json.dumps(artifact, ensure_ascii=False), encoding="utf-8")

    # Save detailed evaluation report with per-language breakdown on held-out test set
    lang_breakdown = {}
    for lang in sorted({d["language"] for d in test}):
        idxs = [i for i, d in enumerate(test) if d["language"] == lang]
        lang_breakdown[lang] = compute_metrics(y_test[idxs], test_preds[idxs])

    report = {
        "modelVersion": artifact["modelVersion"],
        "algorithm": artifact["algorithm"],
        "trainedAt": artifact["trainedAt"],
        "notice": artifact["syntheticDataNotice"],
        "vocabSize": len(vocab),
        "threshold": best_thresh,
        "splitCounts": artifact["splitCounts"],
        "validationMetrics": val_metrics,
        "testMetrics": test_metrics,
        "testByLanguage": lang_breakdown,
    }
    EVAL_OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Exported model ({len(vocab)} features) -> {MODEL_OUT}")
    print(f"Validation metrics (thresh={best_thresh}): {val_metrics}")
    print(f"Held-out TEST metrics: {test_metrics}")
    print(f"Test breakdown by language: {lang_breakdown}")

if __name__ == "__main__":
    main()
