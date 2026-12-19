import { Globe, Settings as SettingsIcon } from 'lucide-react';
import { LANGUAGE_ADAPTERS } from '@/engines/language/languageEngine';
import { useAppStore } from '@/store/useAppStore';
import { PageHeader } from '@/components/common/PageHeader';
import { cn } from '@/utils/cn';

export function SettingsPage() {
  const { preferences, setExplanationLanguage, updatePreferences } = useAppStore();

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Preferences & Language Architecture"
        title="Settings"
        subtitle="Configure explanation language, voice playback speed, report redaction defaults, and inspect regional language support."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="panel-card space-y-5 p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <SettingsIcon className="h-4 w-4 text-royal-600" />
            User Preferences (Stored Locally)
          </h2>

          <div>
            <p className="text-xs font-semibold text-slate-700">Explanation Language (Independent of Input)</p>
            <div className="mt-2 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setExplanationLanguage('en')}
                className={cn(
                  'rounded-lg px-4 py-1.5 transition',
                  preferences.explanationLanguage === 'en' ? 'bg-white text-royal-700 shadow-sm' : 'text-slate-600'
                )}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setExplanationLanguage('ta')}
                className={cn(
                  'rounded-lg px-4 py-1.5 transition',
                  preferences.explanationLanguage === 'ta' ? 'bg-white text-royal-700 shadow-sm' : 'text-slate-600'
                )}
              >
                தமிழ் (Tamil)
              </button>
            </div>
          </div>

          <div>
            <label className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Default Speech Rate</span>
              <span className="font-mono">{preferences.speechRate.toFixed(1)}×</span>
            </label>
            <input
              type="range"
              min="0.7"
              max="1.4"
              step="0.1"
              value={preferences.speechRate}
              onChange={(e) => updatePreferences({ speechRate: Number(e.target.value) })}
              className="mt-2 w-full accent-royal-600"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={preferences.autoMaskReports}
              onChange={(e) => updatePreferences({ autoMaskReports: e.target.checked })}
              className="rounded accent-royal-600"
            />
            Mask phone numbers, OTPs, and UPI IDs automatically in exported reports
          </label>
        </div>

        <div className="panel-card space-y-4 p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Globe className="h-4 w-4 text-electric-600" />
            Extensible Regional Language Adapters
          </h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {LANGUAGE_ADAPTERS.map((ad) => (
              <div
                key={ad.code}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{ad.name}</p>
                  <p className="text-[11px] text-slate-500">{ad.nativeName}</p>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                    ad.status === 'ACTIVE'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  )}
                >
                  {ad.status}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-500">
            Adding a new Indian language requires only adding a Unicode script rule, lexicon dictionary, and bilingual
            explanation entries — no pipeline rewrite needed.
          </p>
        </div>
      </div>
    </div>
  );
}
