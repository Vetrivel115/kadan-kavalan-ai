import { useNavigate } from 'react-router-dom';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { DEMO_SCENARIOS } from '@/data/samples';
import { useAppStore } from '@/store/useAppStore';
import { PageHeader } from '@/components/common/PageHeader';

export function DemoModePage() {
  const navigate = useNavigate();
  const { setPendingScannerText, setExplanationLanguage, clearAllScans } = useAppStore();

  const handleLaunch = (scenario: (typeof DEMO_SCENARIOS)[number]) => {
    setExplanationLanguage(scenario.explanationLanguage);
    if (scenario.payload) {
      setPendingScannerText(scenario.payload);
    }
    navigate(scenario.targetRoute);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Hackathon Judge Showcase · All Data Simulated"
        title="Guided Demo Mode"
        subtitle="Walk judges through 5 end-to-end demonstrations highlighting Kadan Kavalan’s multilingual detection, OCR, financial transparency, and offline privacy."
        actions={
          <button
            type="button"
            onClick={() => void clearAllScans()}
            className="btn-secondary text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo History
          </button>
        }
      />

      <div className="space-y-4">
        {DEMO_SCENARIOS.map((s) => (
          <div
            key={s.id}
            className="panel-card flex flex-col gap-5 p-6 transition hover:border-royal-300 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="space-y-3 lg:max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-royal-600 to-electric-600 text-xs font-extrabold text-white">
                  {s.number}
                </span>
                <h2 className="text-lg font-bold text-slate-900">{s.title}</h2>
                <span className="badge-synthetic">Simulated</span>
              </div>
              <p className="text-xs font-medium text-royal-700">{s.subtitle}</p>
              <div className="grid gap-2.5 text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="font-bold uppercase tracking-wider text-slate-500 text-[10px]">1. Beginning</p>
                  <p className="mt-1 text-slate-700">{s.beginning}</p>
                </div>
                <div className="rounded-xl bg-indigo-50/60 p-3">
                  <p className="font-bold uppercase tracking-wider text-indigo-700 text-[10px]">2. Investigation</p>
                  <p className="mt-1 text-slate-700">{s.investigation}</p>
                </div>
                <div className="rounded-xl bg-emerald-50/60 p-3">
                  <p className="font-bold uppercase tracking-wider text-emerald-700 text-[10px]">3. Conclusion</p>
                  <p className="mt-1 text-slate-700">{s.conclusion}</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleLaunch(s)}
              className="btn-primary shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              Launch Demo {s.number}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
