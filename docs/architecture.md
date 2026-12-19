# Kadan Kavalan — Technical Architecture

## 1. System Architecture Diagram

```mermaid
flowchart TD
    User["Smartphone / Desktop User"] --> UI["React + Vite + TypeScript PWA"]
    UI --> Store["Zustand Store"]
    Store --> IDB["IndexedDB (Scans, Reports, Quiz Progress)"]
    Store --> LS["LocalStorage (Non-Sensitive UI Preferences)"]
    UI --> SW["Service Worker (Workbox Offline Asset Cache)"]

    UI --> Pipeline["Unified On-Device Analysis Pipeline"]
    Pipeline --> Lang["Language Engine (EN / TA / Tanglish)"]
    Pipeline --> Rules["Weighted Deduplicated Rule Engine"]
    Pipeline --> URL["Local Structural URL Engine (No Fetch)"]
    Pipeline --> ML["Browser-Native TF-IDF + LR Classifier"]
    Pipeline --> Pat["Synthetic Scam Pattern Matcher"]

    UI --> OCR["Local OCR (Tesseract.js)"]
    OCR --> Pipeline
    UI --> QR["Local QR Decoder (jsQR)"]
    QR --> URL

    UI --> Loan["Loan Terms Parser & EMI Calculator"]
    UI --> Lender["Local Lender Reference Matcher"]
    UI --> Perm["Manual Permission Risk Analyzer"]
    UI --> TTS["Web Speech API (Explanation Only)"]
    UI --> PDF["jsPDF / JSON Redacted Report Exporter"]

    OptAPI["Optional FastAPI Metadata Server (Non-Sensitive Only)"] -.->|"Optional Signed Ruleset Info"| UI
```

## 2. Application Workflow (`DETECT → ANALYZE → EXPLAIN → VERIFY → PROTECT → EDUCATE`)

```mermaid
flowchart LR
    A["Input (SMS / Screenshot / URL / QR / Offer)"] --> B["Normalize & Detect Language"]
    B --> C["Hybrid Rule + URL + Local ML Scoring"]
    C --> D["Preserve Original & Highlight Evidence"]
    D --> E["Risk Level (LOW / MEDIUM / HIGH / INCONCLUSIVE)"]
    E --> F["Personalized Safety Guidance + Voice (EN/TA)"]
    F --> G["Verify Lender / Calculate True Loan Cost"]
    G --> H["Export Masked Report / Learn via 20 Scenarios"]
```

## 3. Hybrid AI/ML Detection Pipeline

```mermaid
flowchart TD
    Text["Raw Message Text"] --> Norm["NFKC + Zero-Width Strip + Tanglish Normalization"]
    Norm --> L1["Layer 1: Weighted Bilingual Rules (Negation-Guarded)"]
    Norm --> L2["Layer 2: Structural URL Analyzer (No Network)"]
    Norm --> L3["Layer 3: TF-IDF (1-2 ngrams) + L2 Logistic Regression"]
    L1 --> Fuse["Score Fusion (72% Explainable Rules+URL / 28% Local ML)"]
    L2 --> Fuse
    L3 --> Fuse
    Fuse --> Gate["Evidence Sufficiency & Uncertainty Gate"]
    Gate --> Out["LOW / MEDIUM / HIGH / INCONCLUSIVE + Evidence Spans"]
```

## 4. Local IndexedDB Schema

```mermaid
erDiagram
    SCANS {
        string scanId PK
        string timestamp
        string inputType
        string originalText
        string detectedLanguage
        string riskLevel
        number riskScore
        number uncertaintyScore
        json indicators
        json extractedUrls
        json mlPrediction
    }
    REPORTS {
        string reportId PK
        string createdAt
        string scanId FK
        boolean masked
        string excerpt
        json indicators
        json recommendations
    }
    KV {
        string key PK
        json value
    }
    SCANS ||--o{ REPORTS : "generates"
```
