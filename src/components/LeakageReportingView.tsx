import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { Camera, Crosshair, MapPin } from 'lucide-react';
import { JABALPUR_CENTER, WARD_SUPPLY_ZONES } from '../data/aquagridData';
import { Language, LeakageReportDoc, SeverityLevel, WardSupplyZone } from '../types/aquagrid';
import { AQUAGRID_IMAGES } from '../assets/aquagridImages';
import { AquaGridGoogleMap } from './AquaGridGoogleMap';
import { AquaPhotoFrame } from './AquaPhotoFrame';
import { StatusBadgeText } from './StatusBadgeText';

interface LeakageReportingViewProps {
  lang: Language;
  user: User | null;
  wards: WardSupplyZone[];
  reports: LeakageReportDoc[];
  onSubmitReport: (payload: {
    ward: string;
    locality: string;
    issueType: 'leakage' | 'low_pressure' | 'contamination' | 'burst';
    severity: SeverityLevel;
    description: string;
    lat: number;
    lng: number;
    photoName?: string;
  }) => Promise<void>;
  onRequireSignIn: () => void;
}

export function LeakageReportingView({
  lang,
  user,
  wards,
  reports,
  onSubmitReport,
  onRequireSignIn,
}: LeakageReportingViewProps) {
  const [ward, setWard] = useState<string>(WARD_SUPPLY_ZONES[0].ward);
  const [locality, setLocality] = useState<string>('Badanpur Lane 2, Shakti Nagar');
  const [issueType, setIssueType] = useState<'leakage' | 'low_pressure' | 'contamination' | 'burst'>('leakage');
  const [severity, setSeverity] = useState<SeverityLevel>('warning');
  const [description, setDescription] = useState<string>('');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: JABALPUR_CENTER.lat,
    lng: JABALPUR_CENTER.lng,
  });
  const [photoName, setPhotoName] = useState<string>('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'reported' | 'dispatched' | 'resolved'>('all');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredReports = useMemo(() => {
    if (statusFilter === 'all') return reports;
    return reports.filter((r) => r.status === statusFilter);
  }, [reports, statusFilter]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus(lang === 'en' ? 'Geolocation is not supported in this browser.' : 'ब्राउज़र में GPS समर्थित नहीं है।');
      return;
    }
    setGpsStatus(lang === 'en' ? 'Detecting coordinates...' : 'निर्देशांक प्राप्त किए जा रहे हैं...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        // Clamp to Jabalpur region if simulator returns distant IP location
        const inJabalpur = lat >= 22.0 && lat <= 24.5 && lng >= 78.5 && lng <= 81.5;
        if (inJabalpur) {
          setCoords({ lat, lng });
          setGpsStatus(`GPS locked: ${lat}, ${lng}`);
        } else {
          setCoords({ lat: 23.1686, lng: 79.9339 });
          setGpsStatus(
            lang === 'en'
              ? 'GPS outside Jabalpur bounds; centered to Jabalpur civic grid (23.1686, 79.9339).'
              : 'निर्देशांक जबलपुर सीमा से बाहर हैं; जबलपुर केंद्र पर सेट किया गया।'
          );
        }
      },
      () => {
        setGpsStatus(
          lang === 'en'
            ? 'Location permission denied. Click anywhere on the map to pick coordinates.'
            : 'लोकेशन अनुमति अस्वीकृत। निर्देशांक चुनने के लिए मानचित्र पर क्लिक करें।'
        );
      },
      { timeout: 6000 }
    );
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name.slice(0, 120));
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireSignIn();
      return;
    }
    if (description.trim().length < 5) {
      setFeedback(
        lang === 'en'
          ? 'Please enter at least 5 characters describing the issue.'
          : 'कृपया समस्या का कम से कम 5 अक्षरों में विवरण लिखें।'
      );
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      await onSubmitReport({
        ward: ward.slice(0, 60),
        locality: locality.trim().slice(0, 80),
        issueType,
        severity,
        description: description.trim().slice(0, 500),
        lat: coords.lat,
        lng: coords.lng,
        photoName: photoName || undefined,
      });
      setDescription('');
      setPhotoName('');
      setPhotoPreviewUrl(null);
      setFeedback(
        lang === 'en'
          ? 'Leakage report submitted to Firestore and pinned on the map.'
          : 'रिसाव शिकायत Firestore में दर्ज कर दी गई है और मानचित्र पर जुड़ गई है।'
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-sky-200/80 dark:border-sky-300/15 pb-5">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-300 mb-1">
          {lang === 'en' ? 'Citizen Pipeline Monitoring & GPS Pinning' : 'नागरिक पाइपलाइन निगरानी व जीपीएस टैगिंग'}
        </p>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {lang === 'en' ? 'Pipeline Leakage Reporting System' : 'पाइपलाइन रिसाव शिकायत प्रणाली'}
        </h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Report Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {lang === 'en' ? 'Submit New Water Issue' : 'नई जल समस्या दर्ज करें'}
          </h2>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label htmlFor="rep-ward" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
                {lang === 'en' ? 'Ward' : 'वार्ड'}
              </label>
              <select
                id="rep-ward"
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

            <div>
              <label htmlFor="rep-type" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
                {lang === 'en' ? 'Issue Type' : 'समस्या प्रकार'}
              </label>
              <select
                id="rep-type"
                value={issueType}
                onChange={(e) => setIssueType(e.target.value as typeof issueType)}
                className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white"
              >
                <option value="leakage">{lang === 'en' ? 'Pipe Leakage' : 'पाइप रिसाव'}</option>
                <option value="burst">{lang === 'en' ? 'Main Feeder Burst' : 'मुख्य पाइप फटना'}</option>
                <option value="low_pressure">{lang === 'en' ? 'Low Pressure' : 'कम दबाव'}</option>
                <option value="contamination">{lang === 'en' ? 'Contamination / Turbidity' : 'दूषित जल'}</option>
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label htmlFor="rep-locality" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
              {lang === 'en' ? 'Street / Landmark' : 'गली / प्रमुख स्थान'}
            </label>
            <input
              id="rep-locality"
              type="text"
              required
              maxLength={80}
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white"
            />
          </div>

          <div className="text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-700 dark:text-sky-100/90">
                {lang === 'en' ? 'GPS Coordinates (or click map)' : 'जीपीएस निर्देशांक (या मानचित्र पर क्लिक करें)'}
              </span>
              <button
                type="button"
                onClick={handleUseGps}
                className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300 font-medium hover:underline"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Detect GPS' : 'GPS प्राप्त करें'}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono tabular-nums">
              <div className="px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/20 bg-sky-50/80 dark:bg-[#041833]/80 text-slate-700 dark:text-sky-100">
                Lat: {coords.lat}
              </div>
              <div className="px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/20 bg-sky-50/80 dark:bg-[#041833]/80 text-slate-700 dark:text-sky-100">
                Lng: {coords.lng}
              </div>
            </div>
            {gpsStatus && <p className="text-[11px] text-slate-500 dark:text-sky-200/75">{gpsStatus}</p>}
          </div>

          <div className="text-xs">
            <span className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1.5">
              {lang === 'en' ? 'Severity' : 'गंभीरता'}
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-sky-100/70 dark:bg-[#041833]/80 border border-sky-200/60 dark:border-sky-300/15 rounded-lg">
              {(['nominal', 'warning', 'critical'] as const).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverity(sev)}
                  className={`py-1.5 px-2 rounded-md font-medium transition-colors ${
                    severity === sev
                      ? 'bg-white dark:bg-sky-500/25 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-sky-200/75'
                  }`}
                >
                  {sev === 'nominal'
                    ? lang === 'en'
                      ? 'Minor'
                      : 'सामान्य'
                    : sev === 'warning'
                    ? lang === 'en'
                      ? 'Moderate'
                      : 'मध्यम'
                    : lang === 'en'
                    ? 'Critical'
                    : 'गंभीर'}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs">
            <label htmlFor="rep-desc" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
              {lang === 'en' ? 'Issue Description' : 'समस्या विवरण'}
            </label>
            <textarea
              id="rep-desc"
              rows={3}
              required
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                lang === 'en'
                  ? 'Describe water flow loss, broken valve, or visible pipeline seepage...'
                  : 'पाइप रिसाव, टूटे वाल्व या कम दबाव के बारे में लिखें...'
              }
              className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-sky-200/45"
            />
          </div>

          <div className="text-xs space-y-2">
            <label className="block font-medium text-slate-700 dark:text-sky-100/90">
              {lang === 'en' ? 'Attach Photo Evidence (Optional)' : 'फ़ोटो संलग्न करें (वैकल्पिक)'}
            </label>
            <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-dashed border-sky-300 dark:border-sky-300/30 hover:bg-sky-50 dark:hover:bg-white/5 cursor-pointer text-slate-600 dark:text-sky-100/85 transition-colors">
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>{photoName || (lang === 'en' ? 'Choose photo...' : 'फ़ोटो चुनें...')}</span>
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            </label>
            {photoPreviewUrl && (
              <img
                src={photoPreviewUrl}
                alt="Leakage preview"
                className="w-full h-32 object-cover rounded-lg border border-sky-200 dark:border-sky-300/25"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors"
          >
            {submitting
              ? lang === 'en'
                ? 'Submitting...'
                : 'भेजा जा रहा है...'
              : user
              ? lang === 'en'
                ? 'Submit Leakage Report'
                : 'रिसाव शिकायत दर्ज करें'
              : lang === 'en'
              ? 'Sign In to Submit Report'
              : 'शिकायत दर्ज करने के लिए साइन इन करें'}
          </button>

          {feedback && (
            <p className="text-xs text-sky-700 dark:text-sky-300 font-medium">{feedback}</p>
          )}
        </form>

        {/* Right Side: Interactive Picker Map + Complaint Tracker */}
        <div className="xl:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-sky-100/85">
              <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300" aria-hidden="true" />
              <span>
                {lang === 'en'
                  ? 'Tap anywhere on the Jabalpur map to set the leakage GPS pin.'
                  : 'रिसाव स्थल चुनने के लिए जबलपुर मानचित्र पर कहीं भी क्लिक करें।'}
              </span>
            </div>
            <AquaGridGoogleMap
              lang={lang}
              wards={wards}
              reports={reports}
              pickedCoords={coords}
              onPickCoords={(lat, lng) => setCoords({ lat, lng })}
              heightClass="h-[340px]"
            />
          </div>

          <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sky-200/80 dark:border-sky-300/15 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {lang === 'en' ? 'Complaint Tracking Queue' : 'शिकायत स्थिति ट्रैकिंग'}
              </h2>
              <div className="flex items-center gap-1 p-1 bg-sky-100/70 dark:bg-[#041833]/80 border border-sky-200/60 dark:border-sky-300/15 rounded-lg">
                {(['all', 'reported', 'dispatched', 'resolved'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      statusFilter === st
                        ? 'bg-white dark:bg-sky-500/25 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-sky-200/75'
                    }`}
                  >
                    {st === 'all'
                      ? lang === 'en'
                        ? 'All'
                        : 'सभी'
                      : st === 'reported'
                      ? lang === 'en'
                        ? 'Reported'
                        : 'दर्ज'
                      : st === 'dispatched'
                      ? lang === 'en'
                        ? 'Dispatched'
                        : 'टीम भेजी गई'
                      : lang === 'en'
                      ? 'Resolved'
                      : 'निस्तारित'}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-sky-100 dark:divide-sky-300/10">
              {filteredReports.map((rep, idx) => (
                <div key={rep.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs text-slate-500 dark:text-sky-200/75 flex items-center gap-2">
                        <span className="font-mono font-medium text-slate-700 dark:text-sky-100">
                          {rep.ward}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{rep.issueType.replace('_', ' ')}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{rep.createdAtLabel}</span>
                      </div>
                      <StatusBadgeText
                        severity={
                          rep.status === 'resolved'
                            ? 'nominal'
                            : rep.status === 'dispatched'
                            ? 'warning'
                            : rep.severity
                        }
                        lang={lang}
                        labelOverride={
                          rep.status === 'resolved'
                            ? lang === 'en'
                              ? 'Resolved'
                              : 'निस्तारित'
                            : rep.status === 'dispatched'
                            ? lang === 'en'
                              ? 'Crew Dispatched'
                              : 'टीम रवाना'
                            : lang === 'en'
                            ? 'Reported'
                            : 'दर्ज'
                        }
                      />
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {rep.locality}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-sky-100/80 leading-relaxed">
                      {rep.description}
                    </p>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-sky-200/70">
                      GPS: {rep.lat}, {rep.lng}
                      {rep.photoName ? ` · Photo: ${rep.photoName}` : ''}
                    </div>
                  </div>
                  {rep.photoName && idx === 0 && (
                    <div className="w-full sm:w-36 shrink-0">
                      <AquaPhotoFrame
                        src={AQUAGRID_IMAGES.pipelineInspection}
                        alt={lang === 'en' ? `Field inspection photo for ${rep.locality}` : `${rep.locality} निरीक्षण फ़ोटो`}
                        heightClass="h-24"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
