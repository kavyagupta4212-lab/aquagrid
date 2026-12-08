import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AQUAGRID_IMAGES } from '../assets/aquagridImages';
import { WATER_QUALITY_STATIONS } from '../data/aquagridData';
import { Language } from '../types/aquagrid';
import { AquaPhotoFrame } from './AquaPhotoFrame';
import { StatusBadgeText } from './StatusBadgeText';

export function WaterQualityView({ lang }: { lang: Language }) {
  const chartData = WATER_QUALITY_STATIONS.map((s) => ({
    station: s.name[lang].split(' ')[0],
    tdsPpm: s.tdsPpm,
    turbidityNtu: Number((s.turbidityNtu * 50).toFixed(0)), // scaled for visual comparison
  }));

  return (
    <div className="space-y-6">
      <div className="border-b border-sky-200/80 dark:border-sky-300/15 pb-5">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-300 mb-1">
          {lang === 'en' ? 'BIS 10500 Potable Water Benchmarks (Sample Telemetry)' : 'पेयजल गुणवत्ता मानक (नमूना डेटा)'}
        </p>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {lang === 'en' ? 'Water Quality Monitoring' : 'जल गुणवत्ता निगरानी'}
        </h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-sky-200/80 dark:border-sky-300/15">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Treatment Plant & Tail-End Tap Readings' : 'जल संयंत्र व अंतिम नल परीक्षण'}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-sky-200/80 dark:border-sky-300/15 bg-sky-50/80 dark:bg-[#041833]/70 text-xs font-medium text-slate-600 dark:text-sky-200/80">
                  <th className="py-2.5 px-4">{lang === 'en' ? 'Station' : 'केंद्र'}</th>
                  <th className="py-2.5 px-3 text-right">pH</th>
                  <th className="py-2.5 px-3 text-right">TDS (ppm)</th>
                  <th className="py-2.5 px-3 text-right">NTU</th>
                  <th className="py-2.5 px-3 text-right">Cl₂ (mg/L)</th>
                  <th className="py-2.5 px-4 text-right">{lang === 'en' ? 'Safety' : 'स्थिति'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100 dark:divide-sky-300/10">
                {WATER_QUALITY_STATIONS.map((st) => (
                  <tr key={st.id} className="hover:bg-sky-50/70 dark:hover:bg-white/5">
                    <td className="py-2.5 px-4">
                      <div className="font-medium text-slate-900 dark:text-white">{st.name[lang]}</div>
                      <div className="text-xs text-slate-500 dark:text-sky-200/70">{st.source[lang]}</div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-800 dark:text-sky-100">
                      {st.ph.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-800 dark:text-sky-100">
                      {st.tdsPpm}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-800 dark:text-sky-100">
                      {st.turbidityNtu.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-800 dark:text-sky-100">
                      {st.chlorineMgL.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <StatusBadgeText
                        severity={st.status}
                        lang={lang}
                        labelOverride={
                          st.status === 'nominal'
                            ? lang === 'en'
                              ? 'Safe'
                              : 'सुरक्षित'
                            : lang === 'en'
                            ? 'Boil Advisory'
                            : 'उबालने की सलाह'
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 space-y-5">
          <AquaPhotoFrame
            src={AQUAGRID_IMAGES.waterQualityLab}
            alt={lang === 'en' ? 'Municipal potable water sample testing with digital TDS and pH meter' : 'पेयजल टीडीएस व पीएच परीक्षण'}
            caption={lang === 'en' ? 'Potable Water Lab Verification' : 'पेयजल प्रयोगशाला परीक्षण'}
            subtitle={lang === 'en' ? 'Daily clearwell & tail-end tap quality sampling' : 'दैनिक क्लियरवेल व अंतिम नल गुणवत्ता जांच'}
            heightClass="h-44"
          />

          <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'en' ? 'TDS Comparison Across Stations (ppm)' : 'विभिन्न केंद्रों पर टीडीएस तुलना (ppm)'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-sky-200/75">
              {lang === 'en'
                ? 'BIS acceptable limit: < 500 ppm TDS · < 1.0–5.0 NTU turbidity · 6.5–8.5 pH'
                : 'स्वीकार्य सीमा: < 500 ppm TDS · 6.5–8.5 pH'}
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                  <XAxis dataKey="station" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar dataKey="tdsPpm" name="TDS (ppm)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
