import { useMemo, useState } from 'react';
import { Award, CheckCircle2, GraduationCap, RotateCcw, XCircle } from 'lucide-react';
import { LEARNING_SCENARIOS } from '@/data/learningScenarios';
import { useAppStore } from '@/store/useAppStore';
import { PageHeader } from '@/components/common/PageHeader';
import { cn } from '@/utils/cn';

export function LearningCenterPage() {
  const { learningProgress, recordLearningAttempt, resetLearningProgress, preferences } = useAppStore();
  const expLang = preferences.explanationLanguage;

  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      difficultyFilter === 'All'
        ? LEARNING_SCENARIOS
        : LEARNING_SCENARIOS.filter((s) => s.difficulty === difficultyFilter),
    [difficultyFilter]
  );

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));
  const scenario = filtered[safeIndex];
  const answeredOpt = scenario?.options.find((o) => o.id === selectedOption);
  const accuracyPct =
    learningProgress.completedScenarioIds.length > 0
      ? Math.round((learningProgress.correctScenarioIds.length / learningProgress.completedScenarioIds.length) * 100)
      : 0;

  const handleSelectOption = async (optId: string, isCorrect: boolean) => {
    if (!scenario || selectedOption) return;
    setSelectedOption(optId);
    await recordLearningAttempt(scenario.id, isCorrect);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Module 10 · 20 Synthetic Scenarios"
        title="Scam Awareness Learning Center"
        subtitle="Practice spotting legitimate bank alerts vs deceptive loan scams in English, Tamil, and Tanglish simulations."
        actions={
          <button
            type="button"
            onClick={() => {
              void resetLearningProgress();
              setSelectedOption(null);
              setActiveIndex(0);
            }}
            className="btn-secondary text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Progress
          </button>
        }
      />

      {/* Progress stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="panel-card p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">Completed</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {learningProgress.completedScenarioIds.length}/{LEARNING_SCENARIOS.length}
          </p>
        </div>
        <div className="panel-card p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">Correct</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{learningProgress.correctScenarioIds.length}</p>
        </div>
        <div className="panel-card p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">Accuracy</p>
          <p className="mt-1 text-2xl font-extrabold text-royal-600">{accuracyPct}%</p>
        </div>
        <div className="panel-card p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">Current Streak</p>
          <p className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-amber-600">
            <Award className="h-5 w-5" />
            {learningProgress.streak}
          </p>
        </div>
      </div>

      {/* Difficulty filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => {
              setDifficultyFilter(lvl);
              setActiveIndex(0);
              setSelectedOption(null);
            }}
            className={cn(
              'rounded-xl px-3.5 py-1.5 text-xs font-semibold transition',
              difficultyFilter === lvl
                ? 'bg-royal-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            )}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Interactive scenario card */}
      {scenario && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="panel-card space-y-5 p-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge-synthetic">Simulation</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                  {scenario.difficulty}
                </span>
                <span className="rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold uppercase text-royal-700">
                  {scenario.language} · {scenario.channel}
                </span>
              </div>
              <span className="font-mono text-xs text-slate-500">
                {safeIndex + 1} / {filtered.length}
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">{scenario.title}</h2>
              <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-900">
                {scenario.message}
              </div>
            </div>

            <div className="space-y-2.5">
              {scenario.options.map((opt) => {
                const chosen = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => void handleSelectOption(opt.id, opt.isCorrect)}
                    disabled={Boolean(selectedOption)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-medium transition',
                      !selectedOption && 'border-slate-200 bg-white hover:border-royal-400 hover:bg-indigo-50/40',
                      selectedOption && opt.isCorrect && 'border-emerald-400 bg-emerald-50 text-emerald-950',
                      chosen && !opt.isCorrect && 'border-rose-400 bg-rose-50 text-rose-950',
                      selectedOption && !chosen && !opt.isCorrect && 'border-slate-200 bg-slate-50 text-slate-400'
                    )}
                  >
                    <span>{opt.label}</span>
                    {selectedOption && opt.isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
                    {chosen && !opt.isCorrect && <XCircle className="h-5 w-5 shrink-0 text-rose-600" />}
                  </button>
                );
              })}
            </div>

            {answeredOpt && (
              <div
                className={cn(
                  'rounded-xl border p-4 text-xs leading-relaxed',
                  answeredOpt.isCorrect
                    ? 'border-emerald-200 bg-emerald-50/60 text-emerald-950'
                    : 'border-amber-200 bg-amber-50/60 text-amber-950'
                )}
              >
                <p className="font-bold">
                  {answeredOpt.isCorrect ? 'Correct! Well spotted.' : 'Not quite — review the key indicators below:'}
                </p>
                <p className="mt-1">{scenario.explanation[expLang]}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {scenario.keyIndicators.map((k) => (
                    <span key={k} className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200">
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between pt-2">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => {
                  setActiveIndex((i) => Math.max(0, i - 1));
                  setSelectedOption(null);
                }}
                className="btn-secondary text-xs"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safeIndex >= filtered.length - 1}
                onClick={() => {
                  setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
                  setSelectedOption(null);
                }}
                className="btn-primary text-xs"
              >
                Next Scenario
              </button>
            </div>
          </div>

          {/* Scenario list navigator */}
          <div className="panel-card p-5 lg:col-span-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <GraduationCap className="h-4 w-4 text-royal-600" /> Scenario Map
            </h3>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {filtered.map((s, idx) => {
                const done = learningProgress.completedScenarioIds.includes(s.id);
                const correct = learningProgress.correctScenarioIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setSelectedOption(null);
                    }}
                    className={cn(
                      'rounded-lg border py-2 text-xs font-bold transition',
                      idx === safeIndex && 'ring-2 ring-royal-500',
                      correct
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : done
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-indigo-50'
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
