import React, { useState } from 'react';

interface BrandLogoProps {
  variant?: 'sidebar' | 'header' | 'footer' | 'compact' | 'modal';
  className?: string;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'sidebar',
  className = '',
  onClick,
}) => {
  const [imgError, setImgError] = useState(false);
  const primarySrc = '/assets/aistudio/Sportech_Athlete_Shop_Trimmed.png';
  const originalSrc = '/assets/aistudio/Sportech_Athlete_Shop_NoBG_2dc49ed1.png';

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget;
    if (target.src.includes('Trimmed')) {
      target.src = originalSrc;
    } else {
      setImgError(true);
    }
  };

  // Sidebar variant: Decreased size with a circular border in its own logo colors (Vivid Blue #245BFF & Athletic Red #EF4444)
  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full flex items-center gap-3 text-left cursor-pointer group focus-ring rounded-xl p-1.5 transition-all hover:bg-slate-50/90 ${className}`}
        aria-label="Sportech Athlete Shop Home"
      >
        {/* Circular insignia badge with circular border in logo colors */}
        <div className="relative p-[2.5px] rounded-full bg-gradient-to-br from-[#245BFF] via-[#3B82F6] to-[#EF4444] shadow-xs shrink-0 ring-2 ring-blue-500/10 group-hover:scale-105 transition-transform duration-200">
          <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-white flex items-center justify-center p-1.5 overflow-hidden">
            {!imgError ? (
              <img
                src={primarySrc}
                alt="Sportech Athlete Shop"
                onError={handleImgError}
                className="w-full h-full object-contain filter drop-shadow-2xs"
              />
            ) : (
              <span className="font-display font-black text-xl text-[#245BFF] italic">S</span>
            )}
          </div>
        </div>

        {/* Brand Typography with modern SaaS hierarchy */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="font-display font-black text-lg tracking-tight text-slate-900 leading-none">
              SPORTECH
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#245BFF] leading-none">
              Athlete Shop
            </span>
            <span className="w-1 h-1 rounded-full bg-[#EF4444]" />
            <span className="text-[9px] font-bold text-[#EF4444] uppercase tracking-wider leading-none">
              Pro Kit
            </span>
          </div>
          <p className="text-[9px] font-semibold text-slate-400 tracking-tight mt-1 italic leading-none truncate">
            &ldquo;Your Sports Kit Shop&rdquo;
          </p>
        </div>
      </button>
    );
  }

  // Header / Top bar variant
  if (variant === 'header') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`flex items-center gap-2.5 cursor-pointer group focus-ring rounded-lg p-1 transition-all ${className}`}
        aria-label="Sportech Athlete Shop Home"
      >
        <div className="relative p-[2px] rounded-full bg-gradient-to-br from-[#245BFF] via-[#3B82F6] to-[#EF4444] shadow-xs shrink-0 group-hover:scale-105 transition-transform">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white flex items-center justify-center p-1 overflow-hidden">
            {!imgError ? (
              <img
                src={primarySrc}
                alt="Sportech Athlete Shop"
                onError={handleImgError}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="font-display font-black text-base text-[#245BFF] italic">S</span>
            )}
          </div>
        </div>
        <div className="hidden sm:block text-left">
          <span className="font-display font-black text-sm tracking-tight text-slate-900 block leading-none">
            Sportech
          </span>
          <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#245BFF] block leading-none mt-0.5">
            Athlete Shop
          </span>
        </div>
      </button>
    );
  }

  // Footer variant
  if (variant === 'footer') {
    return (
      <div className={`flex items-center gap-3.5 ${className}`}>
        <div className="relative p-[2.5px] rounded-full bg-gradient-to-br from-[#245BFF] via-[#3B82F6] to-[#EF4444] shadow-xs shrink-0">
          <div className="w-13 h-13 rounded-full bg-white flex items-center justify-center p-1.5 overflow-hidden">
            {!imgError ? (
              <img
                src={primarySrc}
                alt="Sportech Athlete Shop"
                onError={handleImgError}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="font-display font-black text-xl text-[#245BFF] italic">S</span>
            )}
          </div>
        </div>
        <div>
          <span className="font-display font-black text-lg tracking-tight text-slate-900 block leading-none">
            SPORTECH
          </span>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#245BFF] block mt-1 leading-none">
            Athlete Shop · Uganda
          </span>
          <p className="text-[10px] font-semibold text-[#EF4444] italic mt-0.5 leading-none">
            &ldquo;Your Sports Kit Shop&rdquo;
          </p>
        </div>
      </div>
    );
  }

  // Modal variant
  if (variant === 'modal') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="relative p-[2px] rounded-full bg-gradient-to-br from-[#245BFF] via-[#3B82F6] to-[#EF4444] shadow-xs shrink-0">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center p-1 overflow-hidden">
            {!imgError ? (
              <img
                src={primarySrc}
                alt="Sportech Athlete Shop"
                onError={handleImgError}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="font-display font-black text-base text-[#245BFF] italic">S</span>
            )}
          </div>
        </div>
        <div className="text-left">
          <span className="font-display font-black text-base tracking-tight text-slate-900 block leading-none">
            Sportech
          </span>
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#245BFF] block mt-0.5 leading-none">
            Athlete Shop
          </span>
        </div>
      </div>
    );
  }

  // Compact variant
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center cursor-pointer group ${className}`}
      aria-label="Sportech Athlete Shop"
    >
      <div className="relative p-[2px] rounded-full bg-gradient-to-br from-[#245BFF] via-[#3B82F6] to-[#EF4444] shadow-xs shrink-0 group-hover:scale-105 transition-transform">
        <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center p-1 overflow-hidden">
          {!imgError ? (
            <img
              src={primarySrc}
              alt="Sportech Athlete Shop"
              onError={handleImgError}
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="font-display font-black text-xs text-[#245BFF] italic">S</span>
          )}
        </div>
      </div>
    </button>
  );
};
