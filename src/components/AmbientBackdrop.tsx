interface AmbientBackdropProps {
  variant?: 'cover' | 'workspace';
}

export function AmbientBackdrop({ variant = 'workspace' }: AmbientBackdropProps) {
  const isCover = variant === 'cover';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Architectural Hydro-Grid Overlay */}
      <div className="absolute inset-0 aquagrid-bg-grid [mask-image:radial-gradient(ellipse_at_50%_30%,black_35%,transparent_85%)] opacity-70 dark:opacity-35" />

      {/* 2. Slow-Drifting Atmospheric Water Caustic Washes */}
      <div
        className={`animate-aquagrid-drift-a absolute -top-28 -left-24 rounded-full blur-3xl ${
          isCover
            ? 'h-[32rem] w-[32rem] bg-sky-300/35 dark:bg-sky-400/20'
            : 'h-[28rem] w-[28rem] bg-sky-300/30 dark:bg-sky-400/18'
        }`}
      />
      <div
        className={`animate-aquagrid-drift-b absolute top-1/4 -right-28 rounded-full blur-3xl ${
          isCover
            ? 'h-[30rem] w-[30rem] bg-cyan-200/35 dark:bg-cyan-400/18'
            : 'h-[26rem] w-[26rem] bg-cyan-200/25 dark:bg-cyan-400/15'
        }`}
      />
      <div className="animate-aquagrid-drift-a [animation-delay:4s] absolute -bottom-32 left-1/3 h-[26rem] w-[26rem] rounded-full bg-blue-200/30 dark:bg-sky-500/12 blur-3xl" />

      {/* 3. Subtle Cliff & Waterfall Edge Silhouettes (Matching Splash Screen Identity) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="hidden dark:block absolute inset-0 h-full w-full opacity-35"
      >
        <defs>
          <linearGradient id="wsCliffLeft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#082449" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#020E20" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="wsCliffRight" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#082449" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#020E20" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="wsCascade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#38BDF8" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,220 L130,255 L205,335 L235,510 L195,690 L0,715 Z"
          fill="url(#wsCliffLeft)"
        />
        <path d="M145,285 L182,300 L198,645 L132,650 Z" fill="url(#wsCascade)" />
        <path
          d="M1440,210 L1305,250 L1225,340 L1200,520 L1245,695 L1440,720 Z"
          fill="url(#wsCliffRight)"
        />
        <path d="M1260,290 L1295,280 L1315,650 L1245,645 Z" fill="url(#wsCascade)" />
      </svg>

      {/* 4. Subtle Concentric Hydro-Ripples */}
      <div
        className={`absolute ${
          isCover ? 'top-28 right-[14%]' : 'top-20 right-[6%]'
        } h-64 w-64 sm:h-80 sm:w-80 flex items-center justify-center`}
      >
        <span className="animate-aquagrid-ripple absolute inset-0 rounded-full border border-sky-400/25 dark:border-sky-300/20" />
        <span className="animate-aquagrid-ripple [animation-delay:2.3s] absolute inset-6 rounded-full border border-cyan-400/20 dark:border-cyan-300/15" />
        <span className="animate-aquagrid-ripple [animation-delay:4.6s] absolute inset-12 rounded-full border border-sky-300/20 dark:border-sky-200/12" />
      </div>

      {/* 5. Gentle Rising Micro-Droplets */}
      <div className="absolute inset-0">
        <span className="animate-aquagrid-rise [animation-delay:0s] absolute bottom-20 left-[12%] h-2 w-2 rounded-full bg-sky-400/35 dark:bg-sky-300/35" />
        <span className="animate-aquagrid-rise [animation-delay:2.1s] absolute bottom-28 left-[28%] h-1.5 w-1.5 rounded-full bg-cyan-400/35 dark:bg-cyan-200/35" />
        <span className="animate-aquagrid-rise [animation-delay:4.4s] absolute bottom-16 left-[54%] h-2.5 w-2.5 rounded-full bg-sky-300/30 dark:bg-sky-300/25" />
        <span className="animate-aquagrid-rise [animation-delay:1.4s] absolute bottom-24 right-[22%] h-1.5 w-1.5 rounded-full bg-blue-400/30 dark:bg-sky-200/30" />
        <span className="animate-aquagrid-rise [animation-delay:5.8s] absolute bottom-14 right-[10%] h-2 w-2 rounded-full bg-cyan-400/30 dark:bg-teal-200/25" />
      </div>

      {/* 6. Seamless Horizon Wave Contours */}
      <div
        className={`absolute inset-x-0 bottom-0 overflow-hidden ${
          isCover ? 'h-32 sm:h-40 opacity-75 dark:opacity-50' : 'h-24 sm:h-28 opacity-55 dark:opacity-40'
        }`}
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="animate-aquagrid-wave-slow absolute bottom-0 left-0 h-full w-[200%] text-sky-200/70 dark:text-sky-500/20 fill-current"
        >
          <path d="M0,96 C180,144 360,48 540,96 C720,144 900,48 1080,96 C1260,144 1350,72 1440,96 L1440,160 L0,160 Z" />
          <path
            transform="translate(1440, 0)"
            d="M0,96 C180,144 360,48 540,96 C720,144 900,48 1080,96 C1260,144 1350,72 1440,96 L1440,160 L0,160 Z"
          />
        </svg>
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="animate-aquagrid-wave-slower absolute bottom-0 left-0 h-full w-[200%] text-cyan-200/60 dark:text-cyan-400/15 fill-current"
        >
          <path d="M0,118 C240,68 480,152 720,112 C960,72 1200,148 1440,108 L1440,160 L0,160 Z" />
          <path
            transform="translate(1440, 0)"
            d="M0,118 C240,68 480,152 720,112 C960,72 1200,148 1440,108 L1440,160 L0,160 Z"
          />
        </svg>
      </div>
    </div>
  );
}
