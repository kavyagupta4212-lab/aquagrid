import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { User } from 'firebase/auth';
import { AQUAGRID_IMAGES } from '../assets/aquagridImages';
import { WARD_SUPPLY_ZONES } from '../data/aquagridData';
import { Language, RainwaterPlanDoc } from '../types/aquagrid';
import { AquaPhotoFrame } from './AquaPhotoFrame';

interface RainwaterPlannerViewProps {
  lang: Language;
  user: User | null;
  savedPlans: RainwaterPlanDoc[];
  onSavePlan: (payload: {
    ward: string;
    roofAreaSqm: number;
    estimatedAnnualLiters: number;
    estimatedCostInr: number;
    annualSavingsInr: number;
  }) => Promise<void>;
  onRequireSignIn: () => void;
}

const JABALPUR_MONTHLY_RAIN_SHARE = [
  { month: 'Jun', share: 0.14 },
  { month: 'Jul', share: 0.34 },
  { month: 'Aug', share: 0.32 },
  { month: 'Sep', share: 0.14 },
  { month: 'Oct', share: 0.04 },
  { month: 'Nov–May', share: 0.02 },
];

export function RainwaterPlannerView({
  lang,
  user,
  savedPlans,
  onSavePlan,
  onRequireSignIn,
}: RainwaterPlannerViewProps) {
  const [roofAreaSqm, setRoofAreaSqm] = useState<number>(120);
  const [annualRainfallMm, setAnnualRainfallMm] = useState<number>(1350);
  const [roofMaterial, setRoofMaterial] = useState<'concrete' | 'metal' | 'tiled'>('concrete');
  const [ward, setWard] = useState<string>(WARD_SUPPLY_ZONES[0].ward);
  const [saving, setSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const runoffCoeff = roofMaterial === 'metal' ? 0.9 : roofMaterial === 'concrete' ? 0.85 : 0.75;

  const metrics = useMemo(() => {
    const estimatedAnnualLiters = Math.round(roofAreaSqm * annualRainfallMm * runoffCoeff);
    // Typical residential filter + first-flush + recharge pit / sump cost in Jabalpur
    const estimatedCostInr = Math.round(14500 + roofAreaSqm * 185);
    // Offset against tanker water (~₹85 per 1,000L emergency tanker equivalent + municipal tariff)
    const annualSavingsInr = Math.round((estimatedAnnualLiters / 1000) * 62);
    const paybackYears = (estimatedCostInr / Math.max(1, annualSavingsInr)).toFixed(1);
    const recommendedTankLiters = Math.round(roofAreaSqm * 45);

    const monthlySeries = JABALPUR_MONTHLY_RAIN_SHARE.map((m) => ({
      month: m.month,
      harvestedLiters: Math.round(estimatedAnnualLiters * m.share),
    }));

    return {
      estimatedAnnualLiters,
      estimatedCostInr,
      annualSavingsInr,
      paybackYears,
      recommendedTankLiters,
      monthlySeries,
    };
  }, [roofAreaSqm, annualRainfallMm, runoffCoeff]);

  const handleSave = async () => {
    if (!user) {
      onRequireSignIn();
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await onSavePlan({
        ward,
        roofAreaSqm,
        estimatedAnnualLiters: metrics.estimatedAnnualLiters,
        estimatedCostInr: metrics.estimatedCostInr,
        annualSavingsInr: metrics.annualSavingsInr,
      });
      setFeedback(
        lang === 'en'
          ? 'Rainwater harvesting plan saved to your Firestore profile.'
          : 'वर्षा जल संचयन योजना Firestore में सहेजी गई।'
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save plan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-sky-200/80 dark:border-sky-300/15 pb-5">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-300 mb-1">
          {lang === 'en' ? 'Jabalpur Monsoon Catchment Potential (1,350 mm/yr avg)' : 'जबलपुर मानसून छत संचयन गणना'}
        </p>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {lang === 'en' ? 'Rainwater Harvesting Planner' : 'वर्षा जल संचयन योजनाकार'}
        </h1>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Annual Harvest Potential' : 'वार्षिक संचयन क्षमता'}
          </div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-300">
            {metrics.estimatedAnnualLiters.toLocaleString('en-IN')} L
          </div>
        </div>

        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Estimated Setup Cost' : 'अनुमानित स्थापना लागत'}
          </div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            ₹{metrics.estimatedCostInr.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Annual Tanker/Bill Savings' : 'वार्षिक अनुमानित बचत'}
          </div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
            ₹{metrics.annualSavingsInr.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Estimated Payback' : 'लागत वसूली अवधि'}
          </div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {metrics.paybackYears} yrs
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-5 text-xs">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {lang === 'en' ? 'Roof & Catchment Parameters' : 'छत व वर्षा मापदंड'}
          </h2>

          <div>
            <div className="flex justify-between mb-1">
              <label htmlFor="rwh-area" className="font-medium text-slate-700 dark:text-sky-100/90">
                {lang === 'en' ? 'Roof Catchment Area' : 'छत का क्षेत्रफल'}
              </label>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {roofAreaSqm} m² ({Math.round(roofAreaSqm * 10.764)} sq.ft)
              </span>
            </div>
            <input
              id="rwh-area"
              type="range"
              min={30}
              max={600}
              step={10}
              value={roofAreaSqm}
              onChange={(e) => setRoofAreaSqm(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label htmlFor="rwh-rain" className="font-medium text-slate-700 dark:text-sky-100/90">
                {lang === 'en' ? 'Annual Rainfall (Jabalpur Avg: 1,350 mm)' : 'वार्षिक वर्षा (जबलपुर औसत: 1,350 मिमी)'}
              </label>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {annualRainfallMm} mm
              </span>
            </div>
            <input
              id="rwh-rain"
              type="range"
              min={800}
              max={1800}
              step={25}
              value={annualRainfallMm}
              onChange={(e) => setAnnualRainfallMm(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div>
            <span className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1.5">
              {lang === 'en' ? 'Roof Surface Type' : 'छत की सतह का प्रकार'}
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-sky-100/70 dark:bg-[#041833]/80 border border-sky-200/60 dark:border-sky-300/15 rounded-lg">
              {(['concrete', 'metal', 'tiled'] as const).map((mat) => (
                <button
                  key={mat}
                  type="button"
                  onClick={() => setRoofMaterial(mat)}
                  className={`py-1.5 px-2 rounded-md font-medium transition-colors ${
                    roofMaterial === mat
                      ? 'bg-white dark:bg-sky-500/25 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-sky-200/75'
                  }`}
                >
                  {mat === 'concrete'
                    ? lang === 'en'
                      ? 'RCC (0.85)'
                      : 'कंक्रीट (0.85)'
                    : mat === 'metal'
                    ? lang === 'en'
                      ? 'Metal (0.90)'
                      : 'धातु (0.90)'
                    : lang === 'en'
                    ? 'Tiled (0.75)'
                    : 'टाइल (0.75)'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="rwh-ward" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
              {lang === 'en' ? 'Ward' : 'वार्ड'}
            </label>
            <select
              id="rwh-ward"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white"
            >
              {WARD_SUPPLY_ZONES.map((w) => (
                <option key={w.id} value={w.ward}>
                  {w.ward} · {w.name[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="p-3.5 rounded-lg bg-sky-50/80 dark:bg-[#041833]/80 border border-sky-200/80 dark:border-sky-300/20 space-y-1">
            <div className="font-medium text-slate-900 dark:text-white">
              {lang === 'en' ? 'Recommended Storage / Recharge Pit' : 'अनुशंसित भंडारण / रिचार्ज गड्ढा'}
            </div>
            <div className="font-mono text-sky-700 dark:text-sky-300 font-semibold">
              {metrics.recommendedTankLiters.toLocaleString('en-IN')} L sump + 150mm first-flush diverter
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="w-full py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white font-semibold transition-colors"
          >
            {saving
              ? lang === 'en'
                ? 'Saving...'
                : 'सहेजा जा रहा है...'
              : user
              ? lang === 'en'
                ? 'Save Harvesting Plan'
                : 'योजना सहेजें'
              : lang === 'en'
              ? 'Sign In to Save Plan'
              : 'योजना सहेजने के लिए साइन इन करें'}
          </button>

          {feedback && (
            <p className="text-xs text-sky-700 dark:text-sky-300 font-medium">{feedback}</p>
          )}
        </div>

        <div className="xl:col-span-7 space-y-6">
          <AquaPhotoFrame
            src={AQUAGRID_IMAGES.rainwaterRooftop}
            alt={lang === 'en' ? 'Residential rooftop rainwater gutter, first-flush diverter, and sump tank' : 'छत वर्षा जल संचयन प्रणाली व भंडारण टैंक'}
            caption={lang === 'en' ? 'Rooftop Catchment → First-Flush Diverter → Sump' : 'छत संग्रहण → फर्स्ट-फ्लश फिल्टर → भूमिगत टैंक'}
            subtitle={lang === 'en' ? 'Recommended setup for Jabalpur residential terraces' : 'जबलपुर के घरों हेतु अनुशंसित मानसून संरचना'}
            heightClass="h-44"
          />

          <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Projected Monthly Rainwater Yield (Liters)' : 'मासिक अनुमानित वर्षा जल संग्रहण (लीटर)'}
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.monthlySeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar
                    dataKey="harvestedLiters"
                    name={lang === 'en' ? 'Harvested (L)' : 'संचित जल (ली.)'}
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sky-200/80 dark:border-sky-300/15 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {lang === 'en' ? 'Saved Rainwater Plans' : 'सहेजी गई संचयन योजनाएं'}
              </h2>
              <span className="text-xs text-slate-500 dark:text-sky-200/75 font-mono">
                {savedPlans.length}
              </span>
            </div>
            {savedPlans.length === 0 ? (
              <div className="p-5 text-xs text-slate-500 dark:text-sky-200/75">
                {lang === 'en'
                  ? 'No saved plans yet. Adjust roof parameters and save your calculation.'
                  : 'अभी तक कोई योजना सहेजी नहीं गई है।'}
              </div>
            ) : (
              <div className="divide-y divide-sky-100 dark:divide-sky-300/10">
                {savedPlans.map((p) => (
                  <div key={p.id} className="px-5 py-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">{p.ward}</span>
                      <span className="text-slate-500 dark:text-sky-200/75 ml-2">
                        · {p.roofAreaSqm} m² roof
                      </span>
                    </div>
                    <div className="font-mono tabular-nums text-sky-700 dark:text-sky-300 font-semibold">
                      {p.estimatedAnnualLiters.toLocaleString('en-IN')} L/yr · ₹{p.annualSavingsInr.toLocaleString('en-IN')} saved
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
