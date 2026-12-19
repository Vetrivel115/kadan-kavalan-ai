import { runHybridAnalysis, type AnalyzeOptions } from '@/engines/scoring/analysisPipeline';
import { setModelArtifactForTest } from '@/engines/ml/mlEngine';
import type { ModelArtifact } from '@/types';

type WorkerRequest =
  | { type: 'LOAD_MODEL'; model: ModelArtifact | null }
  | { type: 'ANALYZE'; id: string; text: string; options: AnalyzeOptions };

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  if (msg.type === 'LOAD_MODEL') {
    setModelArtifactForTest(msg.model);
    self.postMessage({ type: 'MODEL_READY', available: Boolean(msg.model) });
    return;
  }
  if (msg.type === 'ANALYZE') {
    const result = runHybridAnalysis(msg.text, msg.options);
    self.postMessage({ type: 'ANALYZE_DONE', id: msg.id, result });
  }
};
