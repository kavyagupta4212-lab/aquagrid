import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { AQUAGRID_IMAGES } from '../assets/aquagridImages';
import { CONSERVATION_CHALLENGES, WARD_SUPPLY_ZONES } from '../data/aquagridData';
import { CitizenProfileDoc, Language } from '../types/aquagrid';
import { AquaPhotoFrame } from './AquaPhotoFrame';

interface ConservationAssistantViewProps {
  lang: Language;
  user: User | null;
  profile: CitizenProfileDoc | null;
  completedChallengeIds: string[];
  onCompleteChallenge: (challengeId: string, points: number, litersPerDay: number) => Promise<void>;
  onRequireSignIn: () => void;
}

interface AiAdviceResponse {
  summary: string;
  potentialDailySavingsLiters: number;
  recommendations: Array<{
    title: string;
    action: string;
    estimatedSavingsLitersPerDay: number;
    difficulty: string;
  }>;
}

export function ConservationAssistantView({
  lang,
  user,
  profile,
  completedChallengeIds,
  onCompleteChallenge,
  onRequireSignIn,
}: ConservationAssistantViewProps) {
  const [householdSize, setHouseholdSize] = useState<number>(4);
  const [dailyLiters, setDailyLiters] = useState<number>(610);
  const [areaName, setAreaName] = useState<string>(WARD_SUPPLY_ZONES[0].name.en);
  const [roofAreaSqm, setRoofAreaSqm] = useState<number>(110);
  const [question, setQuestion] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiAdvice, setAiAdvice] = useState<AiAdviceResponse | null>(null);

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAi(true);
    setAiError(null);
    try {
      const res = await fetch('/api/conservation-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          householdSize,
          dailyLiters,
          areaName,
          roofAreaSqm,
          language: lang,
          question,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get AI recommendations.');
      }
      setAiAdvice(data as AiAdviceResponse);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI advisor.');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-sky-200/80 dark:border-sky-300/15 pb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-300 mb-1">
            {lang === 'en' ? 'Personalized AI Advisory & Citizen Challenges' : 'एआई जल संरक्षण सलाह व नागरिक चुनौतियाँ'}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {lang === 'en' ? 'Water Conservation Assistant' : 'जल संरक्षण सहायक'}
          </h1>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500 dark:text-sky-200/75">
            {lang === 'en' ? 'Your Conservation Score' : 'आपका संरक्षण स्कोर'}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-300">
            {profile?.conservationScore ?? 780} pts
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Gemini AI Recommendations Panel */}
        <div className="xl:col-span-7 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-300" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {lang === 'en' ? 'AI Water-Saving Recommendations' : 'एआई-आधारित जल बचत सुझाव'}
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-sky-200/75">
              {lang === 'en' ? 'Tailored for Jabalpur' : 'जबलपुर के लिए अनुकूलित'}
            </span>
          </div>

          <form onSubmit={handleAskAi} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="ai-area" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
                  {lang === 'en' ? 'Locality' : 'क्षेत्र'}
                </label>
                <select
                  id="ai-area"
                  value={areaName}
                  onChange={(e) => setAreaName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white"
                >
                  {WARD_SUPPLY_ZONES.map((w) => (
                    <option key={w.id} value={w.name.en}>
                      {w.name[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ai-members" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
                  {lang === 'en' ? 'Members' : 'सदस्य'}
                </label>
                <input
                  id="ai-members"
                  type="number"
                  min={1}
                  max={20}
                  value={householdSize}
                  onChange={(e) => setHouseholdSize(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white font-mono"
                />
              </div>
              <div>
                <label htmlFor="ai-usage" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
                  {lang === 'en' ? 'Daily Liters' : 'दैनिक लीटर'}
                </label>
                <input
                  id="ai-usage"
                  type="number"
                  min={50}
                  max={5000}
                  value={dailyLiters}
                  onChange={(e) => setDailyLiters(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="ai-roof" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
                  {lang === 'en' ? 'Roof Area (sq.m)' : 'छत क्षेत्रफल (वर्ग मी.)'}
                </label>
                <input
                  id="ai-roof"
                  type="number"
                  min={10}
                  max={5000}
                  value={roofAreaSqm}
                  onChange={(e) => setRoofAreaSqm(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ai-question" className="block font-medium text-slate-700 dark:text-sky-100/90 mb-1">
                  {lang === 'en' ? 'Specific Goal or Question (Optional)' : 'विशेष प्रश्न या लक्ष्य (वैकल्पिक)'}
                </label>
                <input
                  id="ai-question"
                  type="text"
                  maxLength={300}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? 'e.g. How to store enough water during Ramnagara repair?'
                      : 'जैसे: रामनगरा मरम्मत के दौरान पानी कैसे बचाएं?'
                  }
                  className="w-full px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/25 bg-white/95 dark:bg-[#041833]/85 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-sky-200/45"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingAi}
              className="px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors"
            >
              {loadingAi
                ? lang === 'en'
                  ? 'Generating Personalized Plan...'
                  : 'व्यक्तिगत योजना बन रही है...'
                : lang === 'en'
                ? 'Generate AI Recommendations'
                : 'एआई सुझाव प्राप्त करें'}
            </button>
          </form>

          {aiError && (
            <div className="p-3.5 rounded-lg border border-red-200 dark:border-red-400/30 bg-red-50 dark:bg-red-950/50 text-xs text-red-800 dark:text-red-200">
              {aiError}
            </div>
          )}

          {aiAdvice && (
            <div className="pt-4 border-t border-sky-200/80 dark:border-sky-300/15 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-700 dark:text-sky-100/90 leading-relaxed max-w-xl">
                  {aiAdvice.summary}
                </p>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-slate-500 dark:text-sky-200/75">
                    {lang === 'en' ? 'Potential Savings' : 'संभावित दैनिक बचत'}
                  </div>
                  <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                    -{aiAdvice.potentialDailySavingsLiters} L/day
                  </div>
                </div>
              </div>

              <div className="divide-y divide-sky-100 dark:divide-sky-300/10">
                {aiAdvice.recommendations.map((rec, i) => (
                  <div key={i} className="py-3 first:pt-1 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {rec.title}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-sky-700 dark:text-sky-300 font-medium">
                        ~{rec.estimatedSavingsLitersPerDay} L/day · {rec.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-sky-100/80 leading-relaxed">
                      {rec.action}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Water-Saving Challenges */}
        <div className="xl:col-span-5 space-y-5">
          <AquaPhotoFrame
            src={AQUAGRID_IMAGES.smartMeter}
            alt={lang === 'en' ? 'Smart household flow meter and low-flow tap aerator' : 'स्मार्ट घरेलू जल मीटर व कम प्रवाह एरेटर'}
            caption={lang === 'en' ? 'Low-Flow Aerators & Smart Metering' : 'कम प्रवाह एरेटर व स्मार्ट मीटर'}
            subtitle={lang === 'en' ? 'Cut household tap flow by up to 40%' : 'घरेलू नल खपत में 40% तक की बचत'}
            heightClass="h-44"
          />

          <div className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Active Water-Saving Challenges' : 'सक्रिय जल संरक्षण चुनौतियाँ'}
            </h2>
          <div className="divide-y divide-sky-100 dark:divide-sky-300/10">
            {CONSERVATION_CHALLENGES.map((ch) => {
              const done = completedChallengeIds.includes(ch.id);
              return (
                <div key={ch.id} className="py-3.5 first:pt-1 last:pb-0 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {ch.title[lang]}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-sky-200/75 font-mono tabular-nums">
                        +{ch.points} pts · ~{ch.savingsLitersPerDay} L/day
                      </div>
                    </div>
                    {done ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{lang === 'en' ? 'Completed' : 'पूर्ण'}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!user) {
                            onRequireSignIn();
                            return;
                          }
                          void onCompleteChallenge(ch.id, ch.points, ch.savingsLitersPerDay);
                        }}
                        className="px-3 py-1.5 text-xs font-medium rounded-md border border-sky-200 dark:border-sky-300/25 hover:bg-sky-50 dark:hover:bg-white/10 text-slate-800 dark:text-sky-100 whitespace-nowrap shrink-0"
                      >
                        {lang === 'en' ? 'Complete' : 'पूर्ण करें'}
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-sky-100/80 leading-relaxed">
                    {ch.description[lang]}
                  </p>
                </div>
              );
            })}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
