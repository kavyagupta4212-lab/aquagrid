import { useState } from 'react';
import { Droplets } from 'lucide-react';

interface AquaPhotoFrameProps {
  src: string;
  alt: string;
  caption?: string;
  subtitle?: string;
  heightClass?: string;
  className?: string;
}

export function AquaPhotoFrame({
  src,
  alt,
  caption,
  subtitle,
  heightClass = 'h-44',
  className = '',
}: AquaPhotoFrameProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-sky-200/80 dark:border-sky-300/20 bg-gradient-to-br from-[#06244D] via-[#0B4684] to-[#031227] ${heightClass} ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
        />
      ) : (
        <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-sky-200 p-4 text-center">
          <Droplets className="w-7 h-7 text-sky-300" aria-hidden="true" />
          <span className="text-xs font-medium">{alt}</span>
        </div>
      )}

      {(caption || subtitle) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#031227]/95 via-[#031227]/60 to-transparent px-4 pt-10 pb-3">
          {caption && (
            <div className="text-xs sm:text-sm font-semibold text-white leading-snug">
              {caption}
            </div>
          )}
          {subtitle && (
            <div className="text-[11px] text-sky-200/90 mt-0.5 leading-snug">
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
