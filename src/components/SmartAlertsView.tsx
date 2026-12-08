import { useMemo, useState } from 'react';
import { BellRing } from 'lucide-react';
import { Language, WardAlertDoc } from '../types/aquagrid';
import { StatusBadgeText } from './StatusBadgeText';

interface SmartAlertsViewProps {
  lang: Language;
  alerts: WardAlertDoc[];
}

export function SmartAlertsView({ lang, alerts }: SmartAlertsViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | 'shortage' | 'maintenance' | 'excess_usage' | 'emergency'
  >('all');

  const filtered = useMemo(() => {
    if (categoryFilter === 'all') return alerts;
    return alerts.filter((a) => a.category === categoryFilter);
  }, [alerts, categoryFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-200/80 dark:border-sky-300/15 pb-5">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-300 mb-1">
            {lang === 'en' ? 'Simulated Municipal Notifications' : 'सिम्युलेटेड नगर सूचनाएं'}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {lang === 'en' ? 'Smart Water Alerts & Advisories' : 'स्मार्ट जल अलर्ट व सूचनाएं'}
          </h1>
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-sky-100/70 dark:bg-[#041833]/80 border border-sky-200/60 dark:border-sky-300/15 rounded-lg">
          {(['all', 'maintenance', 'shortage', 'excess_usage', 'emergency'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-white dark:bg-sky-500/25 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-sky-200/75'
              }`}
            >
              {cat === 'all'
                ? lang === 'en'
                  ? 'All'
                  : 'सभी'
                : cat === 'maintenance'
                ? lang === 'en'
                  ? 'Maintenance'
                  : 'मरम्मत'
                : cat === 'shortage'
                ? lang === 'en'
                  ? 'Shortage'
                  : 'कमी'
                : cat === 'excess_usage'
                ? lang === 'en'
                  ? 'Excess Usage'
                  : 'अधिक उपयोग'
                : lang === 'en'
                ? 'Emergency'
                : 'आपातकाल'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-8 text-center text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'No alerts in this category.' : 'इस श्रेणी में कोई अलर्ट नहीं है।'}
          </div>
        ) : (
          filtered.map((alert) => (
            <div
              key={alert.id}
              className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-sky-200/75">
                <div className="flex items-center gap-2">
                  <BellRing className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" aria-hidden="true" />
                  <StatusBadgeText severity={alert.severity} lang={lang} />
                  <span aria-hidden="true">·</span>
                  <span>{alert.ward}</span>
                </div>
                <span className="font-mono">{alert.timestampLabel}</span>
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {lang === 'en' ? alert.titleEn : alert.titleHi}
              </h2>
              <p className="text-sm text-slate-600 dark:text-sky-100/85 leading-relaxed">
                {lang === 'en' ? alert.messageEn : alert.messageHi}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
