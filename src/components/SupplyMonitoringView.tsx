import { useMemo, useState } from 'react';
import { Truck } from 'lucide-react';
import { Language, LeakageReportDoc, WardSupplyZone } from '../types/aquagrid';
import { AQUAGRID_IMAGES } from '../assets/aquagridImages';
import { AquaGridGoogleMap } from './AquaGridGoogleMap';
import { AquaPhotoFrame } from './AquaPhotoFrame';
import { StatusBadgeText, supplyStatusToSeverity } from './StatusBadgeText';

interface SupplyMonitoringViewProps {
  lang: Language;
  wards: WardSupplyZone[];
  reports: LeakageReportDoc[];
  disruptionActive: boolean;
  onToggleDisruption: (active: boolean) => void;
}

export function SupplyMonitoringView({
  lang,
  wards,
  reports,
  disruptionActive,
  onToggleDisruption,
}: SupplyMonitoringViewProps) {
  const [selectedWardId, setSelectedWardId] = useState<string | null>(wards[0]?.id ?? null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'low_supply' | 'interrupted'>('all');
  const [tankerFleet, setTankerFleet] = useState<number>(18);

  const filteredWards = useMemo(() => {
    if (statusFilter === 'all') return wards;
    return wards.filter((w) => w.status === statusFilter);
  }, [wards, statusFilter]);

  const affectedWards = useMemo(
    () => wards.filter((w) => w.status !== 'available'),
    [wards]
  );

  const totalAssignedTankers = useMemo(
    () => wards.reduce((acc, w) => acc + (disruptionActive ? w.tankersAssigned : 0), 0),
    [wards, disruptionActive]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-200/80 dark:border-sky-300/15 pb-5">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-300 mb-1">
            {lang === 'en' ? 'Live Ward Availability & Google Maps View' : 'वार्ड-वार जलापूर्ति व गूगल मैप्स दृश्य'}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {lang === 'en' ? 'Jabalpur Water Supply Monitoring' : 'जबलपुर जलापूर्ति निगरानी'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-sky-100/80">
            {lang === 'en'
              ? 'Compare normal treatment plant output against Ramnagara feeder repair disruptions across Jabalpur wards.'
              : 'रामनगरा जल संयंत्र मरम्मत के दौरान प्रभावित और सामान्य वार्डों की तुलना करें।'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-sky-100/70 dark:bg-[#041833]/80 border border-sky-200/60 dark:border-sky-300/15 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => onToggleDisruption(false)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              !disruptionActive
                ? 'bg-white dark:bg-sky-500/25 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-sky-200/75'
            }`}
          >
            {lang === 'en' ? 'Normal Grid' : 'सामान्य ग्रिड'}
          </button>
          <button
            type="button"
            onClick={() => onToggleDisruption(true)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              disruptionActive
                ? 'bg-white dark:bg-red-500/25 text-red-700 dark:text-red-200 shadow-sm'
                : 'text-slate-600 dark:text-sky-200/75'
            }`}
          >
            {lang === 'en' ? 'Ramnagara Repair Mode' : 'रामनगरा मरम्मत मोड'}
          </button>
        </div>
      </div>

      {/* Filter Bar & Map */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-sky-100/70 dark:bg-[#041833]/80 border border-sky-200/60 dark:border-sky-300/15 rounded-lg">
              {(['all', 'available', 'low_supply', 'interrupted'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white dark:bg-sky-500/25 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-sky-200/75'
                  }`}
                >
                  {st === 'all'
                    ? lang === 'en'
                      ? 'All Wards'
                      : 'सभी वार्ड'
                    : st === 'available'
                    ? lang === 'en'
                      ? 'Available'
                      : 'उपलब्ध'
                    : st === 'low_supply'
                    ? lang === 'en'
                      ? 'Low Supply'
                      : 'कम आपूर्ति'
                    : lang === 'en'
                    ? 'Interrupted'
                    : 'बाधित'}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500 dark:text-sky-200/75">
              {lang === 'en'
                ? 'Click any pin on Google Maps to inspect schedule & pressure'
                : 'समय-सारणी देखने के लिए मानचित्र पिन पर क्लिक करें'}
            </span>
          </div>

          <AquaGridGoogleMap
            lang={lang}
            wards={filteredWards}
            reports={reports.filter((r) => r.status !== 'resolved')}
            selectedWardId={selectedWardId}
            onSelectWard={(w) => setSelectedWardId(w.id)}
            heightClass="h-[440px]"
          />
        </div>

        {/* Right Side: Tanker Dispatch & Disruption Panel */}
        <div className="xl:col-span-4 space-y-5">
          <AquaPhotoFrame
            src={AQUAGRID_IMAGES.waterTankerSupply}
            alt={lang === 'en' ? 'Municipal drinking water tanker and overhead reservoir' : 'नगर निगम पेयजल टैंकर व ओवरहेड टैंक'}
            caption={lang === 'en' ? 'Municipal Tanker Fleet & Overhead Reservoir' : 'नगर निगम टैंकर बेड़ा व जलाशय'}
            subtitle={lang === 'en' ? 'Priority dispatch for Ward 14 & Ward 21' : 'वार्ड 14 व वार्ड 21 हेतु प्राथमिकता वितरण'}
            heightClass="h-40"
          />

          <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {lang === 'en' ? 'Emergency Tanker Dispatch' : 'आपातकालीन टैंकर वितरण'}
              </h2>
              <Truck className="w-4 h-4 text-sky-600 dark:text-sky-300" aria-hidden="true" />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="tanker-fleet" className="text-slate-600 dark:text-sky-100/80">
                  {lang === 'en' ? 'Available Municipal Fleet' : 'उपलब्ध नगर निगम टैंकर'}
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {tankerFleet} {lang === 'en' ? 'tankers' : 'टैंकर'}
                </span>
              </div>
              <input
                id="tanker-fleet"
                type="range"
                min={6}
                max={30}
                step={2}
                value={tankerFleet}
                onChange={(e) => setTankerFleet(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-sky-100 dark:border-sky-300/15 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-sky-100/80">
                <span>{lang === 'en' ? 'Active Demand Assigned' : 'तैनात टैंकर'}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {totalAssignedTankers} / {tankerFleet}
                </span>
              </div>
              {affectedWards.length === 0 ? (
                <p className="text-emerald-700 dark:text-emerald-300 font-medium">
                  {lang === 'en'
                    ? 'All treatment plants operating nominally; no emergency tankers needed.'
                    : 'सभी संयंत्र सामान्य हैं; आपातकालीन टैंकर की आवश्यकता नहीं।'}
                </p>
              ) : (
                <div className="space-y-2 pt-1">
                  {affectedWards.map((w) => {
                    const scaled = Math.max(
                      1,
                      Math.round((w.tankersAssigned / Math.max(1, totalAssignedTankers)) * tankerFleet)
                    );
                    return (
                      <div key={w.id} className="flex items-center justify-between">
                        <span className="text-slate-700 dark:text-sky-100/85 truncate pr-2">
                          {w.ward} · {w.name[lang]}
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-300 shrink-0">
                          {scaled} {lang === 'en' ? 'trips' : 'फेरे'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-2">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Supply Status Legend' : 'आपूर्ति स्थिति संकेत'}
            </h3>
            <div className="space-y-2 text-xs text-slate-600 dark:text-sky-100/80">
              <div className="flex items-center justify-between">
                <StatusBadgeText severity="nominal" lang={lang} />
                <span className="font-mono">&gt; 2.0 bar</span>
              </div>
              <div className="flex items-center justify-between">
                <StatusBadgeText severity="warning" lang={lang} />
                <span className="font-mono">1.0 – 1.9 bar</span>
              </div>
              <div className="flex items-center justify-between">
                <StatusBadgeText severity="critical" lang={lang} />
                <span className="font-mono">&lt; 1.0 bar</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ward-Wise Schedule Table */}
      <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-sky-200/80 dark:border-sky-300/15 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {lang === 'en' ? 'Area-Wise Supply Schedule & Availability' : 'क्षेत्र-वार जलापूर्ति समय-सारणी'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-sky-200/75 font-mono tabular-nums">
            {filteredWards.length} {lang === 'en' ? 'zones' : 'क्षेत्र'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-sky-200/80 dark:border-sky-300/15 bg-sky-50/80 dark:bg-[#041833]/70 text-xs font-medium text-slate-600 dark:text-sky-200/80">
                <th className="py-2.5 px-4">{lang === 'en' ? 'Area / Ward' : 'क्षेत्र / वार्ड'}</th>
                <th className="py-2.5 px-3">{lang === 'en' ? 'Plant' : 'संयंत्र'}</th>
                <th className="py-2.5 px-3">{lang === 'en' ? 'Morning' : 'सुबह'}</th>
                <th className="py-2.5 px-3">{lang === 'en' ? 'Evening' : 'शाम'}</th>
                <th className="py-2.5 px-3 text-right">{lang === 'en' ? 'Pressure' : 'दबाव'}</th>
                <th className="py-2.5 px-4 text-right">{lang === 'en' ? 'Status' : 'स्थिति'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100 dark:divide-sky-300/10">
              {filteredWards.map((w) => (
                <tr
                  key={w.id}
                  onClick={() => setSelectedWardId(w.id)}
                  className={`cursor-pointer transition-colors ${
                    selectedWardId === w.id
                      ? 'bg-sky-100/70 dark:bg-sky-400/15'
                      : 'hover:bg-sky-50/70 dark:hover:bg-white/5'
                  }`}
                >
                  <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white">
                    <div>{w.name[lang]}</div>
                    <div className="text-xs text-slate-500 dark:text-sky-200/70 font-normal">{w.ward}</div>
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-sky-100/85">{w.sourcePlant}</td>
                  <td className="py-2.5 px-3 text-xs font-mono tabular-nums text-slate-700 dark:text-sky-100/85">
                    {w.scheduleMorning}
                  </td>
                  <td className="py-2.5 px-3 text-xs font-mono tabular-nums text-slate-700 dark:text-sky-100/85">
                    {w.scheduleEvening}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-900 dark:text-white">
                    {w.pressureBar.toFixed(1)} bar
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <StatusBadgeText severity={supplyStatusToSeverity(w.status)} lang={lang} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
