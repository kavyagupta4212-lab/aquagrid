import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Droplets, Gauge, ShieldCheck, Wrench } from 'lucide-react';
import { DAILY_USAGE_DATA } from '../data/aquagridData';
import {
  AquaPage,
  CitizenProfileDoc,
  Language,
  LeakageReportDoc,
  WardAlertDoc,
  WardSupplyZone,
} from '../types/aquagrid';
import { AQUAGRID_IMAGES } from '../assets/aquagridImages';
import { AquaPhotoFrame } from './AquaPhotoFrame';
import { StatusBadgeText, supplyStatusToSeverity } from './StatusBadgeText';

interface DashboardOverviewProps {
  lang: Language;
  wards: WardSupplyZone[];
  reports: LeakageReportDoc[];
  alerts: WardAlertDoc[];
  profile: CitizenProfileDoc | null;
  onNavigate: (page: AquaPage) => void;
}

export function DashboardOverview({
  lang,
  wards,
  reports,
  alerts,
  profile,
  onNavigate,
}: DashboardOverviewProps) {
  const avgAvailability = Math.round(
    wards.reduce((sum, w) => sum + w.availabilityPct, 0) / wards.length
  );
  const interruptedCount = wards.filter((w) => w.status === 'interrupted').length;
  const openLeakages = reports.filter((r) => r.status !== 'resolved').length;
  const conservationScore = profile?.conservationScore ?? 780;
  const topAlert = alerts[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sky-200/80 dark:border-sky-300/15 pb-5">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-300 mb-1">
            {lang === 'en'
              ? 'Jabalpur Municipal Water Intelligence · Simulated Civic Prototype'
              : 'जबलपुर नगर जल सुरक्षा नेटवर्क · सिम्युलेटेड नागरिक प्रोटोटाइप'}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {lang === 'en'
              ? 'City Water Supply & Conservation Overview'
              : 'शहर जलापूर्ति और संरक्षण अवलोकन'}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('supply')}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/85 dark:bg-white/10 text-slate-800 dark:text-sky-100 hover:bg-sky-50 dark:hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap"
          >
            {lang === 'en' ? 'Open Supply Map' : 'आपूर्ति मानचित्र'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('leakage')}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
          >
            {lang === 'en' ? 'Report Leakage' : 'रिसाव दर्ज करें'}
          </button>
        </div>
      </div>

      {/* Top Active Disruption Notice */}
      {topAlert && (
        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-sky-200/75">
              <StatusBadgeText severity={topAlert.severity} lang={lang} />
              <span aria-hidden="true">·</span>
              <span>{topAlert.ward}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{topAlert.timestampLabel}</span>
            </div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'en' ? topAlert.titleEn : topAlert.titleHi}
            </h2>
            <p className="text-xs text-slate-600 dark:text-sky-100/80 leading-relaxed">
              {lang === 'en' ? topAlert.messageEn : topAlert.messageHi}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
          >
            <span>{lang === 'en' ? 'All Alerts' : 'सभी अलर्ट'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-sky-200/75">
            <span>{lang === 'en' ? 'Water Availability Index' : 'जल उपलब्धता सूचकांक'}</span>
            <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-300" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {avgAvailability}%
          </div>
          <div className="mt-1.5">
            <StatusBadgeText
              severity={avgAvailability >= 80 ? 'nominal' : avgAvailability >= 55 ? 'warning' : 'critical'}
              lang={lang}
              labelOverride={
                interruptedCount > 0
                  ? lang === 'en'
                    ? `${interruptedCount} ward interrupted`
                    : `${interruptedCount} वार्ड बाधित`
                  : undefined
              }
            />
          </div>
        </div>

        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-sky-200/75">
            <span>{lang === 'en' ? 'Daily Household Avg' : 'दैनिक घरेलू औसत'}</span>
            <Gauge className="w-4 h-4 text-sky-600 dark:text-sky-300" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            585 L
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-sky-200/75 font-mono tabular-nums">
            {lang === 'en' ? 'Benchmark: 540 L (4 persons)' : 'मानक: 540 लीटर (4 सदस्य)'}
          </div>
        </div>

        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-sky-200/75">
            <span>{lang === 'en' ? 'Open Leakage Tickets' : 'सक्रिय रिसाव शिकायतें'}</span>
            <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-300" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {openLeakages}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Across Ramnagara & Lalpur lines' : 'रामनगरा व लालपुर लाइन'}
          </div>
        </div>

        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-sky-200/75">
            <span>{lang === 'en' ? 'Conservation Score' : 'जल संरक्षण स्कोर'}</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-300">
            {conservationScore} pts
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-sky-200/75">
            {profile?.ward ?? (lang === 'en' ? 'Jabalpur Citizen Tier' : 'जबलपुर नागरिक स्तर')}
          </div>
        </div>
      </div>

      {/* Main Content Split: Weekly Chart + Live Ward Supply Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {lang === 'en'
                  ? '7-Day Household Usage vs. 135 LPCD Target'
                  : '7-दिवसीय घरेलू उपयोग बनाम 135 LPCD लक्ष्य'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-sky-200/75">
                {lang === 'en' ? 'Sample household telemetry (Liters / day)' : 'नमूना दैनिक उपयोग (लीटर/दिन)'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-sky-700 dark:text-sky-300 hover:underline whitespace-nowrap"
            >
              {lang === 'en' ? 'Full Analytics' : 'विस्तृत विश्लेषण'}
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DAILY_USAGE_DATA} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="aquagridUsageFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="householdLiters"
                  name={lang === 'en' ? 'Usage (L)' : 'उपयोग (ली.)'}
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  fill="url(#aquagridUsageFill)"
                />
                <Area
                  type="monotone"
                  dataKey="benchmarkLiters"
                  name={lang === 'en' ? 'Target (L)' : 'लक्ष्य (ली.)'}
                  stroke="#34d399"
                  strokeDasharray="4 4"
                  strokeWidth={1.75}
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-sky-200/80 dark:border-sky-300/15 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Jabalpur Ward Supply Pulse' : 'जबलपुर वार्ड आपूर्ति स्थिति'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('supply')}
              className="text-xs font-medium text-sky-700 dark:text-sky-300 hover:underline whitespace-nowrap"
            >
              {lang === 'en' ? 'View All' : 'सभी देखें'}
            </button>
          </div>
          <div className="divide-y divide-sky-100 dark:divide-sky-300/10 overflow-x-auto">
            {wards.slice(0, 6).map((w) => (
              <div key={w.id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {w.ward} · {w.name[lang]}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-sky-200/75">
                    {w.sourcePlant} · {w.scheduleMorning}
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-0.5">
                  <div className="text-xs font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {w.availabilityPct}%
                  </div>
                  <StatusBadgeText severity={supplyStatusToSeverity(w.status)} lang={lang} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Jabalpur Field & Water Grid Visual Gallery */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {lang === 'en' ? 'Jabalpur Water Infrastructure & Field Snapshots' : 'जबलपुर जल नेटवर्क व क्षेत्रीय दृश्य'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Select a card to explore module' : 'मॉड्यूल खोलने के लिए कार्ड चुनें'}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('supply')}
            className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl"
          >
            <AquaPhotoFrame
              src={AQUAGRID_IMAGES.narmadaRiver}
              alt={lang === 'en' ? 'Narmada River intake and Jabalpur ghats' : 'नर्मदा नदी इनटेक व जबलपुर घाट'}
              caption={lang === 'en' ? 'Narmada Basin & Intake Grid' : 'नर्मदा बेसिन व जल इनटेक'}
              subtitle={lang === 'en' ? 'Ramnagara, Lalpur & Ranjhi WTP lines' : 'रामनगरा, लालपुर व रांझी संयंत्र'}
              heightClass="h-44"
            />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rainwater')}
            className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl"
          >
            <AquaPhotoFrame
              src={AQUAGRID_IMAGES.rainwaterRooftop}
              alt={lang === 'en' ? 'Rooftop rainwater harvesting and storage sump' : 'छत वर्षा जल संचयन व भंडारण टैंक'}
              caption={lang === 'en' ? 'Rooftop Rainwater Harvesting' : 'छत वर्षा जल संचयन'}
              subtitle={lang === 'en' ? '1,350 mm annual monsoon catchment planner' : '1,350 मिमी वार्षिक मानसून संचयन योजना'}
              heightClass="h-44"
            />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('quality')}
            className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl"
          >
            <AquaPhotoFrame
              src={AQUAGRID_IMAGES.waterQualityLab}
              alt={lang === 'en' ? 'Municipal potable water TDS and pH testing laboratory' : 'पेयजल टीडीएस व पीएच परीक्षण प्रयोगशाला'}
              caption={lang === 'en' ? 'BIS 10500 Quality Lab' : 'BIS 10500 जल गुणवत्ता जांच'}
              subtitle={lang === 'en' ? 'Live pH, TDS, turbidity & chlorine tracking' : 'पीएच, टीडीएस व क्लोरीन निगरानी'}
              heightClass="h-44"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
