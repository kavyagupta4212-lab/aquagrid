import React, { useMemo, useState } from 'react';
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
import { ADMIN_BOOTSTRAP_EMAIL } from '../firebase';
import { Language, LeakageReportDoc, SeverityLevel, WardSupplyZone } from '../types/aquagrid';
import { StatusBadgeText } from './StatusBadgeText';

interface AdminDashboardViewProps {
  lang: Language;
  user: User | null;
  wards: WardSupplyZone[];
  reports: LeakageReportDoc[];
  leaderboardCount: number;
  onUpdateReportStatus: (
    reportId: string,
    status: 'reported' | 'dispatched' | 'resolved',
    severity: SeverityLevel
  ) => Promise<void>;
  onCreateAlert: (payload: {
    titleEn: string;
    titleHi: string;
    ward: string;
    severity: SeverityLevel;
    category: 'shortage' | 'maintenance' | 'excess_usage' | 'emergency';
    messageEn: string;
    messageHi: string;
  }) => Promise<void>;
}

export function AdminDashboardView({
  lang,
  user,
  wards,
  reports,
  leaderboardCount,
  onUpdateReportStatus,
  onCreateAlert,
}: AdminDashboardViewProps) {
  const isBootstrappedAdmin =
    Boolean(user?.emailVerified) && user?.email === ADMIN_BOOTSTRAP_EMAIL;

  const [alertWard, setAlertWard] = useState<string>('Ward 14 · Shakti Nagar');
  const [alertTitleEn, setAlertTitleEn] = useState<string>('');
  const [alertMessageEn, setAlertMessageEn] = useState<string>('');
  const [alertSeverity, setAlertSeverity] = useState<SeverityLevel>('warning');
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const demandChartData = useMemo(
    () =>
      wards.map((w) => ({
        ward: w.ward,
        demandMLD: w.dailyDemandMLD,
        suppliedMLD: Number(((w.dailyDemandMLD * w.availabilityPct) / 100).toFixed(1)),
      })),
    [wards]
  );

  const hotspotsByWard = useMemo(() => {
    const counts: Record<string, number> = {};
    reports.forEach((r) => {
      counts[r.ward] = (counts[r.ward] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [reports]);

  const handleStatusChange = async (
    rep: LeakageReportDoc,
    nextStatus: 'reported' | 'dispatched' | 'resolved'
  ) => {
    setActionMessage(null);
    try {
      await onUpdateReportStatus(rep.id, nextStatus, rep.severity);
      setActionMessage(
        lang === 'en'
          ? `Updated ${rep.locality} to ${nextStatus}.`
          : `${rep.locality} की स्थिति ${nextStatus} में अपडेट की गई।`
      );
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handlePublishAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertFeedback(null);
    if (!isBootstrappedAdmin) {
      setAlertFeedback(
        lang === 'en'
          ? `Publishing persistent Firestore alerts requires signing in as municipal admin (${ADMIN_BOOTSTRAP_EMAIL}).`
          : `स्थायी अलर्ट प्रकाशित करने के लिए नगर प्रशासन खाते (${ADMIN_BOOTSTRAP_EMAIL}) से साइन इन आवश्यक है।`
      );
      return;
    }
    try {
      await onCreateAlert({
        titleEn: alertTitleEn.trim(),
        titleHi: alertTitleEn.trim(),
        ward: alertWard,
        severity: alertSeverity,
        category: 'maintenance',
        messageEn: alertMessageEn.trim(),
        messageHi: alertMessageEn.trim(),
      });
      setAlertTitleEn('');
      setAlertMessageEn('');
      setAlertFeedback(lang === 'en' ? 'Alert published to Firestore.' : 'अलर्ट Firestore में प्रकाशित हुआ।');
    } catch (err) {
      setAlertFeedback(err instanceof Error ? err.message : 'Unable to publish alert.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-200/80 dark:border-sky-300/15 pb-5">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-300 mb-1">
            {lang === 'en' ? 'Jabalpur Municipal Operations Center' : 'जबलपुर नगर प्रशासन संचालन केंद्र'}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {lang === 'en' ? 'Admin Water Grid Management' : 'प्रशासनिक जल ग्रिड प्रबंधन'}
          </h1>
        </div>
        <div className="text-xs text-slate-600 dark:text-sky-200/80">
          {isBootstrappedAdmin
            ? lang === 'en'
              ? 'Verified Admin Session Active'
              : 'सत्यापित प्रशासन सत्र सक्रिय'
            : lang === 'en'
            ? `Read-Only Preview · Firestore admin writes require ${ADMIN_BOOTSTRAP_EMAIL}`
            : `पूर्वावलोकन मोड · Firestore बदलाव हेतु ${ADMIN_BOOTSTRAP_EMAIL} आवश्यक`}
        </div>
      </div>

      {/* Engagement & Operations KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Total Leakage Reports' : 'कुल रिसाव शिकायतें'}
          </div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {reports.length}
          </div>
        </div>
        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Critical Alerts Open' : 'गंभीर खुले मामले'}
          </div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-red-700 dark:text-red-300">
            {reports.filter((r) => r.severity === 'critical' && r.status !== 'resolved').length}
          </div>
        </div>
        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Active Water Savers' : 'सक्रिय नागरिक'}
          </div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-300">
            {leaderboardCount}
          </div>
        </div>
        <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Top Hotspot Ward' : 'प्रमुख प्रभावित वार्ड'}
          </div>
          <div className="mt-1 text-xl font-bold font-mono text-slate-900 dark:text-white">
            {hotspotsByWard[0]?.[0] ?? 'Ward 14'}
          </div>
        </div>
      </div>

      {/* Demand Chart + Broadcast Alert */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {lang === 'en' ? 'Ward-Wise Demand vs. Supplied Volume (MLD)' : 'वार्ड-वार मांग बनाम आपूर्ति (MLD)'}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demandChartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                <XAxis dataKey="ward" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="demandMLD" name={lang === 'en' ? 'Demand (MLD)' : 'मांग (MLD)'} fill="#64748b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="suppliedMLD" name={lang === 'en' ? 'Supplied (MLD)' : 'आपूर्ति (MLD)'} fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <form
          onSubmit={handlePublishAlert}
          className="xl:col-span-5 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-4 text-xs"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {lang === 'en' ? 'Publish Municipal Supply Alert' : 'नगर आपूर्ति अलर्ट प्रकाशित करें'}
          </h2>
          <div>
            <label htmlFor="adm-ward" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
              {lang === 'en' ? 'Target Ward' : 'लक्षित वार्ड'}
            </label>
            <input
              id="adm-ward"
              type="text"
              required
              maxLength={60}
              value={alertWard}
              onChange={(e) => setAlertWard(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="adm-title" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
              {lang === 'en' ? 'Alert Headline' : 'अलर्ट शीर्षक'}
            </label>
            <input
              id="adm-title"
              type="text"
              required
              maxLength={120}
              value={alertTitleEn}
              onChange={(e) => setAlertTitleEn(e.target.value)}
              placeholder={lang === 'en' ? 'e.g. Scheduled Valve Replacement' : 'जैसे: वाल्व प्रतिस्थापन सूचना'}
              className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-sky-200/45"
            />
          </div>
          <div>
            <label htmlFor="adm-sev" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
              {lang === 'en' ? 'Severity' : 'गंभीरता'}
            </label>
            <select
              id="adm-sev"
              value={alertSeverity}
              onChange={(e) => setAlertSeverity(e.target.value as SeverityLevel)}
              className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white"
            >
              <option value="nominal">{lang === 'en' ? 'Nominal' : 'सामान्य'}</option>
              <option value="warning">{lang === 'en' ? 'Warning' : 'चेतावनी'}</option>
              <option value="critical">{lang === 'en' ? 'Critical' : 'गंभीर'}</option>
            </select>
          </div>
          <div>
            <label htmlFor="adm-msg" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
              {lang === 'en' ? 'Message' : 'संदेश'}
            </label>
            <textarea
              id="adm-msg"
              rows={2}
              required
              maxLength={360}
              value={alertMessageEn}
              onChange={(e) => setAlertMessageEn(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold transition-colors"
          >
            {lang === 'en' ? 'Broadcast Alert' : 'अलर्ट प्रसारित करें'}
          </button>
          {alertFeedback && <p className="text-xs text-sky-700 dark:text-sky-300">{alertFeedback}</p>}
        </form>
      </div>

      {/* Complaint Dispatch Management Table */}
      <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-sky-200/80 dark:border-sky-300/15 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {lang === 'en' ? 'Complaint Resolution & Crew Dispatch' : 'शिकायत निवारण व टीम प्रेषण'}
          </h2>
          {actionMessage && (
            <span className="text-xs text-sky-700 dark:text-sky-300 font-medium">{actionMessage}</span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-sky-200/80 dark:border-sky-300/15 bg-sky-50/80 dark:bg-[#041833]/70 text-xs font-medium text-slate-600 dark:text-sky-200/80">
                <th className="py-2.5 px-4">{lang === 'en' ? 'Location' : 'स्थान'}</th>
                <th className="py-2.5 px-3">{lang === 'en' ? 'Type' : 'प्रकार'}</th>
                <th className="py-2.5 px-3">{lang === 'en' ? 'Current State' : 'वर्तमान स्थिति'}</th>
                <th className="py-2.5 px-4 text-right">{lang === 'en' ? 'Update Workflow' : 'कार्रवाई'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100 dark:divide-sky-300/10">
              {reports.map((rep) => (
                <tr key={rep.id} className="hover:bg-sky-50/70 dark:hover:bg-white/5">
                  <td className="py-2.5 px-4">
                    <div className="font-medium text-slate-900 dark:text-white text-xs">
                      {rep.locality}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-sky-200/70">{rep.ward}</div>
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-sky-100/85">
                    {rep.issueType.replace('_', ' ')}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadgeText
                      severity={
                        rep.status === 'resolved'
                          ? 'nominal'
                          : rep.status === 'dispatched'
                          ? 'warning'
                          : rep.severity
                      }
                      lang={lang}
                      labelOverride={rep.status}
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleStatusChange(rep, 'dispatched')}
                        className="px-2.5 py-1 text-xs rounded border border-sky-200 dark:border-sky-300/25 hover:bg-sky-50 dark:hover:bg-white/10 text-slate-700 dark:text-sky-100"
                      >
                        {lang === 'en' ? 'Dispatch' : 'टीम भेजें'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleStatusChange(rep, 'resolved')}
                        className="px-2.5 py-1 text-xs rounded bg-emerald-600 hover:bg-emerald-500 text-white"
                      >
                        {lang === 'en' ? 'Resolve' : 'हल करें'}
                      </button>
                    </div>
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
