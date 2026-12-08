import { Award, BookOpen, Trophy } from 'lucide-react';
import { AQUAGRID_IMAGES } from '../assets/aquagridImages';
import { COMMUNITY_ARTICLES } from '../data/aquagridData';
import { CitizenProfileDoc, Language } from '../types/aquagrid';
import { AquaPhotoFrame } from './AquaPhotoFrame';

interface CommunityLeaderboardViewProps {
  lang: Language;
  leaderboard: CitizenProfileDoc[];
  currentUserProfile: CitizenProfileDoc | null;
}

const ALL_BADGES = [
  {
    id: 'Rainwater Pioneer',
    title: { en: 'Rainwater Pioneer', hi: 'वर्षा जल अग्रणी' },
    criteria: { en: 'Saved a rooftop harvesting plan', hi: 'छत जल संचयन योजना सहेजी' },
  },
  {
    id: 'Leakage Spotter',
    title: { en: 'Leakage Spotter', hi: 'रिसाव सूचक' },
    criteria: { en: 'Submitted a verified pipeline report', hi: 'पाइपलाइन रिसाव शिकायत दर्ज की' },
  },
  {
    id: '135 LPCD Champion',
    title: { en: '135 LPCD Champion', hi: '135 LPCD चैंपियन' },
    criteria: { en: 'Logged household usage under benchmark', hi: 'मानक सीमा में दैनिक उपयोग दर्ज किया' },
  },
  {
    id: 'RO Reuse Hero',
    title: { en: 'RO Reuse Hero', hi: 'आरओ जल पुनर्चक्रण नायक' },
    criteria: { en: 'Completed water-saving challenges', hi: 'जल बचत चुनौतियाँ पूर्ण कीं' },
  },
];

export function CommunityLeaderboardView({
  lang,
  leaderboard,
  currentUserProfile,
}: CommunityLeaderboardViewProps) {
  const earnedBadges = currentUserProfile?.badges ?? ['RO Reuse Hero'];

  return (
    <div className="space-y-6">
      <div className="border-b border-sky-200/80 dark:border-sky-300/15 pb-5">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-300 mb-1">
          {lang === 'en' ? 'Citizen Engagement & Conservation Recognition' : 'नागरिक सहभागिता व जल संरक्षण सम्मान'}
        </p>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {lang === 'en' ? 'Community Awareness & Leaderboard' : 'समुदाय जागरूकता व लीडरबोर्ड'}
        </h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Leaderboard */}
        <div className="xl:col-span-7 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-sky-200/80 dark:border-sky-300/15 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-sky-600 dark:text-sky-300" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {lang === 'en' ? 'Jabalpur Water Savers Leaderboard' : 'जबलपुर जल संरक्षण लीडरबोर्ड'}
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-sky-200/75">
              {lang === 'en' ? 'Ranked by score' : 'स्कोर अनुसार क्रम'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-sky-200/80 dark:border-sky-300/15 bg-sky-50/80 dark:bg-[#041833]/70 text-xs font-medium text-slate-600 dark:text-sky-200/80">
                  <th className="py-2.5 px-4">#</th>
                  <th className="py-2.5 px-3">{lang === 'en' ? 'Citizen' : 'नागरिक'}</th>
                  <th className="py-2.5 px-3 text-right">{lang === 'en' ? 'Water Saved' : 'बचत (ली.)'}</th>
                  <th className="py-2.5 px-4 text-right">{lang === 'en' ? 'Score' : 'स्कोर'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100 dark:divide-sky-300/10">
                {leaderboard.map((entry, idx) => {
                  const isMe = currentUserProfile && entry.uid === currentUserProfile.uid;
                  return (
                    <tr
                      key={entry.uid}
                      className={isMe ? 'bg-sky-100/70 dark:bg-sky-400/15' : 'hover:bg-sky-50/70 dark:hover:bg-white/5'}
                    >
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500 dark:text-sky-200/75">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-900 dark:text-white text-xs">
                          {entry.displayName} {isMe ? (lang === 'en' ? '(You)' : '(आप)') : ''}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-sky-200/70">
                          {entry.ward} · {entry.badges.slice(0, 2).join(' · ')}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-sky-100/85">
                        {entry.waterSavedLiters.toLocaleString('en-IN')} L
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold text-sky-700 dark:text-sky-300">
                        {entry.conservationScore}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Badges */}
        <div className="xl:col-span-5 bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-sky-600 dark:text-sky-300" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'en' ? 'Conservation Badges' : 'जल संरक्षण बैज'}
            </h2>
          </div>
          <div className="divide-y divide-sky-100 dark:divide-sky-300/10">
            {ALL_BADGES.map((b) => {
              const unlocked = earnedBadges.includes(b.id);
              return (
                <div key={b.id} className="py-3 first:pt-1 last:pb-0 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {b.title[lang]}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-sky-200/75">{b.criteria[lang]}</div>
                  </div>
                  <span
                    className={`text-xs font-medium whitespace-nowrap ${
                      unlocked
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-400 dark:text-sky-200/45'
                    }`}
                  >
                    {unlocked
                      ? lang === 'en'
                        ? 'Unlocked'
                        : 'अर्जित'
                      : lang === 'en'
                      ? 'Locked'
                      : 'लॉक'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Community Awareness Guides */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-300" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {lang === 'en' ? 'Jabalpur Water Awareness Briefings' : 'जबलपुर जल जागरूकता लेख'}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COMMUNITY_ARTICLES.map((art, idx) => {
            const artImages = [
              AQUAGRID_IMAGES.narmadaRiver,
              AQUAGRID_IMAGES.rainwaterRooftop,
              AQUAGRID_IMAGES.smartMeter,
            ];
            return (
              <article
                key={art.id}
                className="bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl overflow-hidden flex flex-col"
              >
                <AquaPhotoFrame
                  src={artImages[idx % artImages.length]}
                  alt={art.title[lang]}
                  heightClass="h-40"
                  className="rounded-none border-0 border-b border-sky-200/80 dark:border-sky-300/20"
                />
                <div className="p-5 space-y-2 flex-1">
                  <div className="text-xs font-medium text-sky-700 dark:text-sky-300">
                    {art.tag[lang]}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {art.title[lang]}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-sky-100/80 leading-relaxed">
                    {art.summary[lang]}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
