import React, { useState, useEffect } from 'react';
import { Phone, ArrowRight, Sparkles } from 'lucide-react';
import { siteContentService, TopBannerContent, DEFAULT_TOP_BANNER } from '../../services/siteContent';

interface JumiaTopBannerProps {
  onNavigateToCatalog: () => void;
  onCallForDeals?: () => void;
}

export const JumiaTopBanner: React.FC<JumiaTopBannerProps> = ({
  onNavigateToCatalog,
  onCallForDeals,
}) => {
  const [topBannerConfig, setTopBannerConfig] = useState<TopBannerContent>(() => {
    const home = siteContentService.getSiteContent().home;
    return home.topBanner || DEFAULT_TOP_BANNER;
  });

  const [currentDealIndex, setCurrentDealIndex] = useState(0);
  const [fadeAnim, setFadeAnim] = useState(true);

  // Sync with live site content changes from Admin Panel
  useEffect(() => {
    const handleUpdate = () => {
      const home = siteContentService.getSiteContent().home;
      if (home.topBanner) {
        setTopBannerConfig(home.topBanner);
      }
    };
    window.addEventListener('sportech_site_content_updated', handleUpdate);
    return () => window.removeEventListener('sportech_site_content_updated', handleUpdate);
  }, []);

  const deals = topBannerConfig?.deals?.length ? topBannerConfig.deals : DEFAULT_TOP_BANNER.deals;

  // Auto-rotate the deal ticker every 3.8 seconds
  useEffect(() => {
    if (deals.length <= 1) return;
    const timer = setInterval(() => {
      setFadeAnim(false);
      setTimeout(() => {
        setCurrentDealIndex((prev) => (prev + 1) % deals.length);
        setFadeAnim(true);
      }, 200);
    }, 3800);

    return () => clearInterval(timer);
  }, [deals.length]);

  if (topBannerConfig.isActive === false) {
    return null;
  }

  const activeDeal = deals[currentDealIndex % deals.length] || deals[0];

  const handleCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCallForDeals) {
      onCallForDeals();
    } else {
      const phoneNum = topBannerConfig.hotlineNumber || '0200804020';
      window.location.href = `tel:${phoneNum}`;
    }
  };

  return (
    <div className="w-full bg-[#0B0D13] text-white selection:bg-[#245BFF] selection:text-white border-b border-white/10 shrink-0 z-20">
      {/* ULTRA-COMPACT SLIM BILLBOARD RIBBON (Max 32px height, single line, no wrapping, words shrink) */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 h-8 sm:h-8.5 flex items-center justify-between gap-2 overflow-hidden text-[11px] sm:text-xs">
        {/* Left Side: Brand Star / Live Deal Badge (NO REPEATED SPORTECH TEXT) */}
        <div
          onClick={onNavigateToCatalog}
          className="flex items-center gap-1.5 shrink-0 cursor-pointer select-none"
        >
          <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#245BFF] text-white font-black text-[10px] shadow-xs">
            ★
          </span>
          <span className="font-sans font-black text-[10px] sm:text-[11px] uppercase tracking-wider text-white bg-white/10 px-1.5 py-0.5 rounded flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-[#245BFF]" />
            <span className="hidden xs:inline">DEALS</span>
          </span>
        </div>

        {/* Center: Live Deal Rotating Text (Strict single-line with auto-shrink & text-ellipsis) */}
        <div
          onClick={onNavigateToCatalog}
          className="flex-1 min-w-0 px-1 sm:px-2 cursor-pointer group flex items-center justify-center overflow-hidden"
          title="Click to view all discounted match equipment"
        >
          <div
            className={`flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap overflow-hidden text-ellipsis transition-all duration-200 ${
              fadeAnim ? 'opacity-100 scale-100' : 'opacity-0 scale-98'
            }`}
          >
            {/* Kicker badge */}
            <span className="bg-[#245BFF] text-white font-black text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded-full uppercase tracking-wider shrink-0 flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-white animate-ping" />
              {activeDeal.kicker}
            </span>

            {/* Headline with auto truncation */}
            <span className="text-[10px] sm:text-xs font-semibold text-slate-200 group-hover:text-white truncate max-w-[260px] sm:max-w-md md:max-w-lg">
              {activeDeal.headline}
            </span>

            {/* Percentage Cut in Red/White/Blue athletic contrast */}
            <span className="text-[10px] sm:text-xs font-black text-[#FFFFFF] bg-[#DC2626] px-1.5 py-0.2 rounded shrink-0 font-mono tracking-tight shadow-2xs">
              {activeDeal.percentageCut}
            </span>

            {/* Action Text */}
            <span className="hidden lg:inline-flex items-center gap-1 text-[10px] font-bold text-sky-400 group-hover:text-white shrink-0">
              <span>{activeDeal.actionText || 'Shop'}</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Right Side: Hotline & Slim Action Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Hotline Button */}
          <button
            onClick={handleCall}
            className="hidden md:flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2 py-0.5 rounded cursor-pointer transition-colors border border-white/10"
            title="Call Sportech athlete hotline"
          >
            <Phone className="w-2.5 h-2.5 text-[#245BFF]" />
            <span className="font-mono font-bold">{topBannerConfig.hotlineDisplay || '0200 804 020'}</span>
          </button>

          {/* Action Button */}
          <button
            onClick={onNavigateToCatalog}
            className="px-2.5 py-0.5 rounded bg-[#245BFF] hover:bg-[#1A4AE6] text-white font-extrabold text-[10px] sm:text-[11px] uppercase tracking-wider transition-all duration-150 shadow-2xs flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>{topBannerConfig.actionButtonText || 'Shop'}</span>
            <ArrowRight className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
