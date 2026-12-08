import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Droplets,
  Leaf,
  Moon,
  Sun,
  Users,
  Wrench,
} from 'lucide-react';
import { AquaPage, Language, WardSupplyZone } from '../types/aquagrid';

interface CoverPageViewProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  wards: WardSupplyZone[];
  openReportsCount: number;
  onEnterApp: (targetPage?: AquaPage) => void;
}

export function CoverPageView({
  lang,
  onChangeLang,
  darkMode,
  onToggleDarkMode,
  wards,
  openReportsCount,
  onEnterApp,
}: CoverPageViewProps) {
  const [networkReady, setNetworkReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setNetworkReady(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const avgAvailability = Math.round(
    wards.reduce((sum, w) => sum + w.availabilityPct, 0) / wards.length
  );

  return (
    <div
      className={`relative min-h-screen text-white flex flex-col justify-between overflow-hidden select-none ${
        darkMode
          ? 'bg-gradient-to-b from-[#031227] via-[#072C59] to-[#03162F]'
          : 'bg-gradient-to-b from-[#06244D] via-[#0B4684] to-[#041D3D]'
      }`}
    >
      {/* Scenic Jabalpur Waterfall & Deep Water Ripple Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* Radial Sky & Aqua Glow Behind Emblem */}
        <div className="animate-aquagrid-drift-a absolute top-1/4 left-1/2 -translate-x-1/2 h-[30rem] w-[30rem] sm:h-[38rem] sm:w-[38rem] rounded-full bg-sky-400/25 blur-3xl" />
        <div className="animate-aquagrid-drift-b absolute bottom-12 left-1/2 -translate-x-1/2 h-[22rem] w-[44rem] rounded-full bg-cyan-400/20 blur-3xl" />

        {/* Subtle Top-Edge Architectural Hydro Grid */}
        <div className="absolute inset-0 aquagrid-bg-grid opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />

        {/* Left & Right Marble-Rocks Cliffs & Cascading Waterfalls (Dhuandhar / Narmada silhouette) */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-55"
        >
          <defs>
            <linearGradient id="cliffLeft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#082449" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#031124" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id="cliffRight" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#082449" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#031124" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id="waterCascade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.65" />
              <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Left Cliff */}
          <path
            d="M0,180 L160,210 L250,275 L310,390 L335,540 L290,670 L0,690 Z"
            fill="url(#cliffLeft)"
          />
          {/* Left Waterfall Cascades */}
          <path d="M175,260 L215,275 L235,635 L155,645 Z" fill="url(#waterCascade)" />
          <path d="M245,320 L272,332 L292,645 L235,645 Z" fill="url(#waterCascade)" opacity="0.7" />

          {/* Right Cliff */}
          <path
            d="M1440,170 L1270,215 L1175,285 L1125,410 L1100,545 L1145,675 L1440,695 Z"
            fill="url(#cliffRight)"
          />
          {/* Right Waterfall Cascades */}
          <path d="M1225,265 L1268,255 L1295,645 L1205,640 Z" fill="url(#waterCascade)" />
          <path d="M1165,330 L1195,320 L1210,645 L1155,640 Z" fill="url(#waterCascade)" opacity="0.65" />

          {/* Distant Horizon Ridge */}
          <path
            d="M0,655 Q360,615 720,645 T1440,650 L1440,900 L0,900 Z"
            fill="#021229"
            fillOpacity="0.68"
          />
        </svg>

        {/* Concentric Glowing Water Ripples Below Emblem */}
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 w-[36rem] h-40 flex items-center justify-center">
          <span className="animate-aquagrid-ripple absolute w-72 h-20 rounded-[100%] border border-sky-300/45" />
          <span className="animate-aquagrid-ripple [animation-delay:2.2s] absolute w-96 h-24 rounded-[100%] border border-cyan-300/35" />
          <span className="animate-aquagrid-ripple [animation-delay:4.4s] absolute w-[30rem] h-28 rounded-[100%] border border-sky-200/25" />
        </div>

        {/* Gentle Rising Water Mist Particles */}
        <span className="animate-aquagrid-rise [animation-delay:0.4s] absolute bottom-32 left-[18%] h-1.5 w-1.5 rounded-full bg-sky-200/60" />
        <span className="animate-aquagrid-rise [animation-delay:2.6s] absolute bottom-28 left-[34%] h-2 w-2 rounded-full bg-cyan-200/50" />
        <span className="animate-aquagrid-rise [animation-delay:1.5s] absolute bottom-36 right-[30%] h-1.5 w-1.5 rounded-full bg-sky-200/55" />
        <span className="animate-aquagrid-rise [animation-delay:4.2s] absolute bottom-24 right-[16%] h-2 w-2 rounded-full bg-cyan-300/45" />
      </div>

      {/* Top Row: Jabalpur Brand Quote + Motto + Quick Controls */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-6 lg:px-10 pt-6 pb-2 flex items-start justify-between gap-6">
        {/* Top-Left Regional Civic Identity */}
        <div className="space-y-0.5">
          <div className="text-xl sm:text-2xl font-bold tracking-tight font-display text-white">
            {lang === 'en' ? 'Jabalpur' : 'जबलपुर'}
          </div>
          <div className="text-[11px] sm:text-xs tracking-wide text-sky-200/90">
            {lang === 'en' ? 'Our River · Our Responsibility' : 'हमारी नदी · हमारी ज़िम्मेदारी'}
          </div>
        </div>

        {/* Top-Right Motto & Accessibility Controls */}
        <div className="flex flex-col items-end gap-2.5">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-0.5 bg-white/10 border border-white/15 rounded-md backdrop-blur-sm">
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'en'
                    ? 'bg-white text-slate-900'
                    : 'text-sky-100 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('hi')}
                className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'hi'
                    ? 'bg-white text-slate-900'
                    : 'text-sky-100 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label="Toggle color theme"
              className="p-1.5 rounded-md bg-white/10 border border-white/15 text-sky-100 hover:bg-white/20 transition-colors backdrop-blur-sm"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('dashboard')}
              className="px-3 py-1.5 text-xs font-medium text-sky-100 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-md transition-colors whitespace-nowrap shrink-0 backdrop-blur-sm"
            >
              {lang === 'en' ? 'Skip' : 'आगे बढ़ें'}
            </button>
          </div>

          <p className="hidden sm:block text-xs italic text-sky-100/85 text-right max-w-[14rem]">
            {lang === 'en'
              ? '"Every Drop Builds a Better Tomorrow"'
              : '"हर बूँद एक बेहतर कल बनाती है"'}
          </p>
        </div>
      </header>

      {/* Center Splash Hero */}
      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-6 py-6 flex flex-col items-center justify-center text-center space-y-6">
        {/* Backlit Glowing AquaGrid Droplet Icon */}
        <div className="relative flex items-center justify-center">
          <div className="absolute -inset-4 rounded-full bg-sky-400/30 blur-2xl" />
          <div className="relative p-2.5 rounded-[2.25rem] bg-white/15 border border-sky-200/35 backdrop-blur-md shadow-2xl">
            <img
              src="/assets/aistudio/Designer_cb404efa.png"
              alt="AquaGrid — Smart Water, Sustainable Future"
              referrerPolicy="no-referrer"
              className="w-40 h-40 sm:w-48 sm:h-48 rounded-[1.75rem] object-cover bg-white"
            />
          </div>
        </div>

        {/* Brand Title & Tagline */}
        <div className="space-y-2">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight font-display">
            <span className="text-white">Aqua</span>
            <span className="text-sky-300">Grid</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-100/95 font-medium [text-wrap:balance]">
            {lang === 'en'
              ? 'Smart Water. Sustainable Future.'
              : 'स्मार्ट जल. टिकाऊ भविष्य.'}
          </p>
        </div>

        {/* Circular Network Ring + Immediate Primary Action */}
        <div className="flex flex-col items-center space-y-4 pt-1">
          <div className="flex items-center gap-3 text-xs sm:text-sm text-sky-100/90">
            <span className="relative inline-flex h-5 w-5 items-center justify-center" aria-hidden="true">
              <span className="absolute inset-0 rounded-full border-2 border-sky-300/25" />
              <span
                className={`absolute inset-0 rounded-full border-2 border-t-sky-300 border-r-transparent border-b-transparent border-l-transparent ${
                  networkReady ? '' : 'animate-spin'
                }`}
              />
            </span>
            <span className="tabular-nums">
              {networkReady
                ? lang === 'en'
                  ? `Water Network Ready · ${wards.length} Wards · ${avgAvailability}% Avg Supply`
                  : `जल नेटवर्क तैयार · ${wards.length} वार्ड · ${avgAvailability}% औसत आपूर्ति`
                : lang === 'en'
                ? 'Initializing Water Network...'
                : 'जल नेटवर्क प्रारंभ हो रहा है...'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onEnterApp('dashboard')}
              className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold text-slate-950 bg-white hover:bg-sky-50 rounded-xl shadow-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>{lang === 'en' ? 'Enter Dashboard' : 'डैशबोर्ड खोलें'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('leakage')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-xl backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <Wrench className="w-4 h-4 text-sky-300" aria-hidden="true" />
              <span>
                {lang === 'en'
                  ? `Report Leak (${openReportsCount})`
                  : `रिसाव दर्ज करें (${openReportsCount})`}
              </span>
            </button>
          </div>
        </div>
      </main>

      {/* Bottom 3 Civic Pillars (Clickable Direct Module Links) */}
      <footer className="relative z-10 max-w-3xl w-full mx-auto px-6 pb-8 pt-4">
        <div className="grid grid-cols-3 gap-3 sm:gap-6 border-t border-white/15 pt-5">
          <button
            type="button"
            onClick={() => onEnterApp('supply')}
            className="group flex flex-col items-center gap-2 p-2.5 rounded-xl hover:bg-white/10 transition-colors text-center"
          >
            <div className="w-10 h-10 rounded-full bg-sky-500/20 border border-sky-300/30 flex items-center justify-center group-hover:bg-sky-500/30 transition-colors">
              <Droplets className="w-5 h-5 text-sky-300" aria-hidden="true" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-sky-100 leading-tight">
              {lang === 'en' ? 'Cleaner Jabalpur' : 'स्वच्छ जबलपुर'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEnterApp('assistant')}
            className="group flex flex-col items-center gap-2 p-2.5 rounded-xl hover:bg-white/10 transition-colors text-center"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-300/30 flex items-center justify-center group-hover:bg-emerald-500/30 transition-colors">
              <Leaf className="w-5 h-5 text-emerald-300" aria-hidden="true" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-sky-100 leading-tight">
              {lang === 'en' ? 'Greener Tomorrow' : 'हरित कल'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEnterApp('community')}
            className="group flex flex-col items-center gap-2 p-2.5 rounded-xl hover:bg-white/10 transition-colors text-center"
          >
            <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-300/30 flex items-center justify-center group-hover:bg-cyan-500/30 transition-colors">
              <Users className="w-5 h-5 text-sky-200" aria-hidden="true" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-sky-100 leading-tight">
              {lang === 'en' ? 'Stronger Together' : 'साझा प्रयास'}
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
}
