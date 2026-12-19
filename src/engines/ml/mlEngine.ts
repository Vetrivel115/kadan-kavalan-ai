import type { EvaluationMetrics, MlPrediction, ModelArtifact, SyntheticMessageSample } from '@/types';

let cachedModel: ModelArtifact | null = null;
let vocabIndexMap: Map<string, number> | null = null;
let loadAttempted = false;

export function setModelArtifactForTest(model: ModelArtifact | null) {
  cachedModel = model;
  vocabIndexMap = model ? new Map(model.vocab.map((term, idx) => [term, idx])) : null;
  loadAttempted = true;
}

export function getLoadedModel(): ModelArtifact | null {
  return cachedModel;
}

export async function loadLocalModel(): Promise<ModelArtifact | null> {
  if (cachedModel) return cachedModel;
  try {
    const res = await fetch('/models/scam_classifier_v1.json', { cache: 'no-cache' });
    if (!res.ok) return null;
    const artifact = (await res.json()) as ModelArtifact;
    if (!artifact || !Array.isArray(artifact.vocab) || !artifact.metrics?.test) return null;
    cachedModel = artifact;
    vocabIndexMap = new Map(artifact.vocab.map((term, idx) => [term, idx]));
    loadAttempted = true;
    return artifact;
  } catch {
    return null;
  }
}

/**
 * Matches Python TfidfVectorizer token_pattern: (?u)[\w\u0B80-\u0BFF]{2,}
 */
export function tokenizeForMl(text: string): string[] {
  const lower = text.toLowerCase();
  const re = /[\p{L}\p{N}_\u0B80-\u0BFF]{2,}/gu;
  return lower.match(re) || [];
}

function sigmoid(x: number): number {
  if (x >= 35) return 1;
  if (x <= -35) return 0;
  return 1 / (1 + Math.exp(-x));
}

export function predictWithLocalMl(text: string, modelOverride?: ModelArtifact | null): MlPrediction {
  const model = modelOverride !== undefined ? modelOverride : cachedModel;
  if (!model || (!modelOverride && !vocabIndexMap)) {
    return {
      available: false,
      modelVersion: 'unavailable',
      predictedLabel: 'uncertain',
      probabilitySuspicious: 0.5,
      calibratedConfidence: 0,
      topFeatures: [],
      latencyMs: 0,
      note: 'Local ML model artifact not loaded; operating seamlessly in rule-engine-only mode.',
    };
  }

  const indexMap =
    modelOverride !== undefined && modelOverride
      ? new Map(modelOverride.vocab.map((t, i) => [t, i]))
      : vocabIndexMap!;

  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const tokens = tokenizeForMl(text);
  const ngramCounts = new Map<number, number>();

  // Unigrams
  for (let i = 0; i < tokens.length; i++) {
    const idx = indexMap.get(tokens[i]);
    if (idx !== undefined) {
      ngramCounts.set(idx, (ngramCounts.get(idx) || 0) + 1);
    }
    // Bigrams
    if (i + 1 < tokens.length) {
      const bi = `${tokens[i]} ${tokens[i + 1]}`;
      const bidx = indexMap.get(bi);
      if (bidx !== undefined) {
        ngramCounts.set(bidx, (ngramCounts.get(bidx) || 0) + 1);
      }
    }
  }

  if (ngramCounts.size === 0) {
    const latencyMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return {
      available: true,
      modelVersion: model.modelVersion,
      predictedLabel: 'uncertain',
      probabilitySuspicious: 0.5,
      calibratedConfidence: 0,
      topFeatures: [],
      latencyMs: Number(latencyMs.toFixed(3)),
      note: 'Too few known vocabulary tokens to produce a reliable ML classification.',
    };
  }

  // Sublinear TF-IDF + L2 normalization (matches scikit-learn defaults)
  const rawVals: Array<[number, number]> = [];
  let normSq = 0;
  ngramCounts.forEach((count, idx) => {
    const tf = 1 + Math.log(count);
    const val = tf * model.idf[idx];
    rawVals.push([idx, val]);
    normSq += val * val;
  });

  const norm = Math.sqrt(normSq) || 1;
  let logit = model.intercept;
  const contributions: Array<{ term: string; contribution: number }> = [];

  for (const [idx, val] of rawVals) {
    const normed = val / norm;
    const contrib = normed * model.weights[idx];
    logit += contrib;
    contributions.push({ term: model.vocab[idx], contribution: Number(contrib.toFixed(4)) });
  }

  const prob = sigmoid(logit);
  const latencyMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
  const isSuspicious = prob >= model.threshold;
  const calibratedConfidence = Math.min(0.99, Math.abs(prob - 0.5) * 2);

  contributions.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  return {
    available: true,
    modelVersion: model.modelVersion,
    predictedLabel: isSuspicious ? 'suspicious' : 'benign',
    probabilitySuspicious: Number(prob.toFixed(4)),
    calibratedConfidence: Number(calibratedConfidence.toFixed(4)),
    topFeatures: contributions.slice(0, 6),
    latencyMs: Number(latencyMs.toFixed(3)),
    note: 'Output from local TF-IDF + Logistic Regression trained strictly on SYNTHETIC data. Not a real-world fraud probability.',
  };
}

/**
 * Evaluates the loaded local ML model live inside the browser against the held-out test split.
 */
export function evaluateModelInBrowser(
  samples: SyntheticMessageSample[],
  model: ModelArtifact
): EvaluationMetrics {
  const testSamples = samples.filter((s) => s.split === 'test');
  let tp = 0;
  let tn = 0;
  let fp = 0;
  let fn = 0;
  let totalLatency = 0;

  for (const sample of testSamples) {
    const pred = predictWithLocalMl(sample.text, model);
    totalLatency += pred.latencyMs;
    const predictedSusp = pred.probabilitySuspicious >= model.threshold;
    const actualSusp = sample.label === 'suspicious';
    if (actualSusp && predictedSusp) tp++;
    else if (!actualSusp && !predictedSusp) tn++;
    else if (!actualSusp && predictedSusp) fp++;
    else fn++;
  }

  const total = testSamples.length;
  const accuracy = total > 0 ? (tp + tn) / total : 0;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const falsePositiveRate = fp + tn > 0 ? fp / (fp + tn) : 0;

  return {
    total,
    tp,
    tn,
    fp,
    fn,
    accuracy: Number(accuracy.toFixed(4)),
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    f1: Number(f1.toFixed(4)),
    falsePositiveRate: Number(falsePositiveRate.toFixed(4)),
    avgLatencyMs: Number((totalLatency / Math.max(1, total)).toFixed(4)),
  };
}
