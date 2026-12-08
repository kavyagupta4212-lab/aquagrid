import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { User } from 'firebase/auth';
import {
  DAILY_USAGE_DATA,
  MONTHLY_USAGE_DATA,
  WARD_SUPPLY_ZONES,
  WEEKLY_USAGE_DATA,
} from '../data/aquagridData';
import { Language, UsageLogDoc } from '../types/aquagrid';
import { StatusBadgeText } from './StatusBadgeText';

interface UsageAnalyticsViewProps {
  lang: Language;
  user: User | null;
  usageLogs: UsageLogDoc[];
  onLogDailyUsage: (payload: {
    litersUsed: number;
    householdSize: number;
    ward: string;
  }) => Promise<void>;
  onRequireSignIn: () => void;
}

export function UsageAnalyticsView({
  lang,
  user,
  usageLogs,
  onLogDailyUsage,
  onRequireSignIn,
}: UsageAnalyticsViewProps) {
  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Household water consumption calculator state
  const [members, setMembers] = useState<number>(4);
  const [showersPerDay, setShowersPerDay] = useState<number>(4);
  const [bucketBath, setBucketBath] = useState<boolean>(true);
  const [laundryLoadsPerWeek, setLaundryLoadsPerWeek] = useState<number>(4);
  const [roDrinkingLiters, setRoDrinkingLiters] = useState<number>(18);
  const [gardenVehicleLiters, setGardenVehicleLiters] = useState<number>(35);
  const [selectedWard, setSelectedWard] = useState<string>(WARD_SUPPLY_ZONES[0].ward);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const calc = useMemo(() => {
    const bathingL = showersPerDay * (bucketBath ? 22 : 55);
    const laundryDailyL = Math.round((laundryLoadsPerWeek * 75) / 7);
    const kitchenAndCleaningL = members * 32;
    const sanitationL = members * 28;
    const roTotalL = roDrinkingLiters * 2.5; // RO reject factor
    const totalDaily = Math.round(
      bathingL + laundryDailyL + kitchenAndCleaningL + sanitationL + roTotalL + gardenVehicleLiters
    );
    const lpcd = Math.round(totalDaily / members);
    const benchmark = members * 135;
    const diffPct = Math.round(((totalDaily - benchmark) / benchmark) * 100);
    return {
      totalDaily,
      lpcd,
      benchmark,
      diffPct,
      severity: lpcd <= 135 ? ('nominal' as const) : lpcd <= 165 ? ('warning' as const) : ('critical' as const),
    };
  }, [members, showersPerDay, bucketBath, laundryLoadsPerWeek, roDrinkingLiters, gardenVehicleLiters]);

  const handleSaveLog = async () => {
    if (!user) {
      onRequireSignIn();
      return;
    }
    setSaving(true);
    setSaveFeedback(null);
    try {
      await onLogDailyUsage({
        litersUsed: calc.totalDaily,
        householdSize: members,
        ward: selectedWard,
      });
      setSaveFeedback(
        lang === 'en'
          ? 'Saved today’s water consumption log to Firestore.'
          : 'आज का जल उपयोग रिकॉर्ड Firestore में सहेजा गया।'
      );
    } catch (err) {
      setSaveFeedback(err instanceof Error ? err.message : 'Unable to save log.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-200/80 dark:border-sky-300/15 pb-5">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-300 mb-1">
            {lang === 'en' ? 'Consumption Telemetry & 135 LPCD Benchmark' : 'जल खपत विश्लेषण व 135 LPCD मानक'}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {lang === 'en' ? 'Water Usage Analytics & Calculator' : 'जल उपयोग विश्लेषण व कैलकुलेटर'}
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-sky-100/70 dark:bg-[#041833]/80 border border-sky-200/60 dark:border-sky-300/15 rounded-lg shrink-0">
          {(['daily', 'weekly', 'monthly'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGranularity(g)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                granularity === g
                  ? 'bg-white dark:bg-sky-500/25 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-sky-200/75'
              }`}
            >
              {g === 'daily'
                ? lang === 'en'
                  ? 'Daily'
                  : 'दैनिक'
                : g === 'weekly'
                ? lang === 'en'
                  ? 'Weekly'
                  : 'साप्ताहिक'
                : lang === 'en'
                ? 'Monthly'
                : 'मासिक'}
            </button>
          ))}
        </div>
      </div>

      {/* Charts + Calculator Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-6">
          <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {granularity === 'daily'
                    ? lang === 'en'
                      ? 'Daily Usage vs. Target (Liters)'
                      : 'दैनिक उपयोग बनाम लक्ष्य (लीटर)'
                    : granularity === 'weekly'
                    ? lang === 'en'
                      ? 'Weekly Usage Comparison (kL)'
                      : 'साप्ताहिक उपयोग तुलना (किलोलीटर)'
                    : lang === 'en'
                    ? '6-Month Usage Trend vs. Previous Year (kL)'
                    : '6-माह उपयोग तुलना (किलोलीटर)'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-sky-200/75">
                  {lang === 'en'
                    ? '12.8% reduction compared to previous month baseline'
                    : 'पिछले माह की तुलना में 12.8% की कमी'}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-300 font-medium">
                -12.8% MoM
              </span>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {granularity === 'daily' ? (
                  <BarChart data={DAILY_USAGE_DATA} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="householdLiters"
                      name={lang === 'en' ? 'Household (L)' : 'घरेलू (ली.)'}
                      fill="#38bdf8"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="benchmarkLiters"
                      name={lang === 'en' ? '135 LPCD Target (L)' : 'लक्ष्य (ली.)'}
                      fill="#64748b"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                ) : granularity === 'weekly' ? (
                  <BarChart data={WEEKLY_USAGE_DATA} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                    <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="currentMonthKL"
                      name={lang === 'en' ? 'This Month (kL)' : 'इस माह (kL)'}
                      fill="#38bdf8"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="prevMonthKL"
                      name={lang === 'en' ? 'Last Month (kL)' : 'पिछले माह (kL)'}
                      fill="#64748b"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                ) : (
                  <LineChart data={MONTHLY_USAGE_DATA} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="currentYearKL"
                      name={lang === 'en' ? '2026 (kL)' : '2026 (kL)'}
                      stroke="#38bdf8"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="previousYearKL"
                      name={lang === 'en' ? '2025 (kL)' : '2025 (kL)'}
                      stroke="#94a3b8"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Saved Citizen Firestore Usage Logs */}
          <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sky-200/80 dark:border-sky-300/15 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {lang === 'en' ? 'My Logged Consumption History' : 'मेरा सहेजा गया जल उपयोग लॉग'}
              </h2>
              <span className="text-xs text-slate-500 dark:text-sky-200/75">
                {user
                  ? `${usageLogs.length} ${lang === 'en' ? 'entries' : 'प्रविष्टियाँ'}`
                  : lang === 'en'
                  ? 'Sign in to sync'
                  : 'सिंक के लिए साइन इन करें'}
              </span>
            </div>
            {usageLogs.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-sky-200/75">
                {user
                  ? lang === 'en'
                    ? 'No logs saved yet. Use the calculator on the right to record today’s consumption.'
                    : 'अभी तक कोई लॉग सहेजा नहीं गया है। दाईं ओर कैलकुलेटर से आज का उपयोग सहेजें।'
                  : lang === 'en'
                  ? 'Sign in with Google to save and track your household water logs in Firestore.'
                  : 'Firestore में अपने लॉग सहेजने के लिए Google से साइन इन करें।'}
              </div>
            ) : (
              <div className="divide-y divide-sky-100 dark:divide-sky-300/10">
                {usageLogs.slice(0, 6).map((log) => (
                  <div key={log.id} className="px-5 py-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-medium text-slate-900 dark:text-white">
                        {log.dateStr}
                      </span>
                      <span className="text-slate-500 dark:text-sky-200/75 ml-2">
                        · {log.ward} · {log.householdSize} {lang === 'en' ? 'members' : 'सदस्य'}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-300">
                      {log.litersUsed} L
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Household Water Consumption Calculator */}
        <div className="xl:col-span-5 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {lang === 'en' ? 'Household Water Calculator' : 'घरेलू जल खपत कैलकुलेटर'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-sky-200/75">
                {lang === 'en' ? 'Compare against 135 LPCD urban benchmark' : '135 LPCD मानक से तुलना करें'}
              </p>
            </div>
            <StatusBadgeText
              severity={calc.severity}
              lang={lang}
              labelOverride={`${calc.lpcd} LPCD`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-sky-50/80 dark:bg-[#041833]/80 border border-sky-200/80 dark:border-sky-300/20">
            <div>
              <div className="text-xs text-slate-500 dark:text-sky-200/75">
                {lang === 'en' ? 'Estimated Daily Use' : 'अनुमानित दैनिक उपयोग'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {calc.totalDaily} L
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-sky-200/75">
                {lang === 'en' ? 'Vs. Target Benchmark' : 'लक्ष्य से अंतर'}
              </div>
              <div
                className={`mt-1 text-2xl font-bold font-mono tabular-nums ${
                  calc.diffPct <= 0
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-amber-700 dark:text-amber-300'
                }`}
              >
                {calc.diffPct > 0 ? `+${calc.diffPct}%` : `${calc.diffPct}%`}
              </div>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="calc-members" className="font-medium text-slate-700 dark:text-sky-100/90">
                  {lang === 'en' ? 'Household Members' : 'परिवार के सदस्य'}
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{members}</span>
              </div>
              <input
                id="calc-members"
                type="range"
                min={1}
                max={12}
                value={members}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMembers(val);
                  setShowersPerDay(val);
                }}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-700 dark:text-sky-100/90">
                {lang === 'en' ? 'Bathing Method' : 'स्नान का तरीका'}
              </span>
              <div className="flex gap-1 p-1 bg-sky-100/70 dark:bg-[#041833]/80 border border-sky-200/60 dark:border-sky-300/15 rounded-lg">
                <button
                  type="button"
                  onClick={() => setBucketBath(true)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                    bucketBath
                      ? 'bg-white dark:bg-sky-500/25 text-sky-700 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-sky-200/75'
                  }`}
                >
                  {lang === 'en' ? 'Bucket (22L)' : 'बाल्टी (22L)'}
                </button>
                <button
                  type="button"
                  onClick={() => setBucketBath(false)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                    !bucketBath
                      ? 'bg-white dark:bg-amber-500/25 text-amber-700 dark:text-amber-200 shadow-sm'
                      : 'text-slate-600 dark:text-sky-200/75'
                  }`}
                >
                  {lang === 'en' ? 'Shower (55L)' : 'शावर (55L)'}
                </button>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="calc-laundry" className="font-medium text-slate-700 dark:text-sky-100/90">
                  {lang === 'en' ? 'Washing Machine Loads / Week' : 'सप्ताह में कपड़ों की धुलाई'}
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{laundryLoadsPerWeek}</span>
              </div>
              <input
                id="calc-laundry"
                type="range"
                min={1}
                max={14}
                value={laundryLoadsPerWeek}
                onChange={(e) => setLaundryLoadsPerWeek(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="calc-ro" className="font-medium text-slate-700 dark:text-sky-100/90">
                  {lang === 'en' ? 'RO Purified Drinking Water (L/day)' : 'आरओ पेयजल (लीटर/दिन)'}
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{roDrinkingLiters} L</span>
              </div>
              <input
                id="calc-ro"
                type="range"
                min={5}
                max={50}
                value={roDrinkingLiters}
                onChange={(e) => setRoDrinkingLiters(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="calc-garden" className="font-medium text-slate-700 dark:text-sky-100/90">
                  {lang === 'en' ? 'Gardening / Vehicle Wash (L/day)' : 'बागवानी / वाहन धुलाई (ली./दिन)'}
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{gardenVehicleLiters} L</span>
              </div>
              <input
                id="calc-garden"
                type="range"
                min={0}
                max={150}
                step={5}
                value={gardenVehicleLiters}
                onChange={(e) => setGardenVehicleLiters(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <label htmlFor="calc-ward" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
                {lang === 'en' ? 'Ward / Locality' : 'वार्ड / क्षेत्र'}
              </label>
              <select
                id="calc-ward"
                value={selectedWard}
                onChange={(e) => setSelectedWard(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white text-xs"
              >
                {WARD_SUPPLY_ZONES.map((w) => (
                  <option key={w.id} value={w.ward}>
                    {w.ward} · {w.name[lang]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveLog}
            className="w-full py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors"
          >
            {saving
              ? lang === 'en'
                ? 'Saving...'
                : 'सहेजा जा रहा है...'
              : user
              ? lang === 'en'
                ? 'Save Today’s Consumption to Profile'
                : 'आज का उपयोग प्रोफ़ाइल में सहेजें'
              : lang === 'en'
              ? 'Sign In to Save Consumption Log'
              : 'लॉग सहेजने के लिए साइन इन करें'}
          </button>

          {saveFeedback && (
            <p className="text-xs text-sky-700 dark:text-sky-300 font-medium">{saveFeedback}</p>
          )}
        </div>
      </div>
    </div>
  );
}
