import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Trophy } from 'lucide-react';
import { SportCategory } from '../../types';
import {
  siteContentService,
  HeroAdvertSlide,
  DEFAULT_HERO_ADVERTS,
  AdvertTheme,
} from '../../services/siteContent';

interface JumiaHeroAdvertSliderProps {
  onNavigateToCatalog: (sport?: SportCategory) => void;
  onSelectDealProduct?: (productName: string) => void;
}

export const JumiaHeroAdvertSlider: React.FC<JumiaHeroAdvertSliderProps> = ({
  onNavigateToCatalog,
  onSelectDealProduct,
}) => {
  const [advertsConfig, setAdvertsConfig] = useState(() => {
    const home = siteContentService.getSiteContent().home;
    return home.heroAdverts || DEFAULT_HERO_ADVERTS;
  });

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Sync with Admin CMS updates
  useEffect(() => {
    const handleUpdate = () => {
      const home = siteContentService.getSiteContent().home;
      if (home.heroAdverts) {
        setAdvertsConfig(home.heroAdverts);
      }
    };
    window.addEventListener('sportech_site_content_updated', handleUpdate);
    return () => window.removeEventListener('sportech_site_content_updated', handleUpdate);
  }, []);

  const rawSlides = advertsConfig?.slides || DEFAULT_HERO_ADVERTS.slides;
  const activeSlides = rawSlides.filter((s) => s.isActive !== false);
  const slides = activeSlides.length > 0 ? activeSlides : DEFAULT_HERO_ADVERTS.slides;

  const autoplaySpeed = advertsConfig?.autoplaySpeedMs || 4000;

  // Auto-advance every 4 seconds (pauses on hover)
  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, autoplaySpeed);

    return () => clearInterval(interval);
  }, [isPaused, slides.length, autoplaySpeed]);

  if (advertsConfig?.isActive === false || slides.length === 0) {
    return null;
  }

  const currentSlide: HeroAdvertSlide = slides[currentSlideIndex % slides.length] || slides[0];

  const handleNext = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleAction = () => {
    if (onSelectDealProduct && currentSlide.productPillText) {
      onSelectDealProduct(currentSlide.productPillText);
    }
    onNavigateToCatalog(currentSlide.sportCategory as SportCategory);
  };

  // Strictly brand-compliant theme backgrounds & badges (Black, Vivid Blue, Athletic Red, White)
  const getThemeStyling = (theme: AdvertTheme) => {
    switch (theme) {
      case 'athletic_red':
        return {
          accentGradient: 'from-[#DC2626] to-[#991B1B]',
          badgeBg: 'bg-[#DC2626]',
          scheduleTimeColor: 'text-[#DC2626]',
          indicatorActive: 'bg-[#DC2626]',
        };
      case 'black_blue':
        return {
          accentGradient: 'from-[#1A4AE6] via-[#1238C7] to-[#0B0D13]',
          badgeBg: 'bg-[#245BFF]',
          scheduleTimeColor: 'text-[#245BFF]',
          indicatorActive: 'bg-[#245BFF]',
        };
      case 'monochrome_dark':
        return {
          accentGradient: 'from-[#1A1F2C] to-[#0B0D13]',
          badgeBg: 'bg-[#245BFF]',
          scheduleTimeColor: 'text-slate-100',
          indicatorActive: 'bg-[#245BFF]',
        };
      case 'vivid_blue':
      default:
        return {
          accentGradient: 'from-[#245BFF] to-[#1238C7]',
          badgeBg: 'bg-[#245BFF]',
          scheduleTimeColor: 'text-sky-300',
          indicatorActive: 'bg-[#245BFF]',
        };
    }
  };

  const themeStyle = getThemeStyling(currentSlide.theme);

  return (
    <div
      className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-4 sm:my-5"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Container matching Jumia advert style with angled split banner — strictly brand colors */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl shadow-2xl bg-[#0B0D13] border border-white/10 min-h-[320px] sm:min-h-[360px] lg:min-h-[390px] flex flex-col justify-center">
        {/* RIGHT SIDE VIBRANT COLOR BACKDROP with Angled Cut (Polygon clip) — Brand colors only */}
        <div
          className={`absolute top-0 right-0 bottom-0 w-full sm:w-[60%] lg:w-[55%] bg-gradient-to-br ${themeStyle.accentGradient} transition-all duration-700 ease-in-out`}
          style={{
            clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0% 100%)',
          }}
        />

        {/* Ambient Dark Gradient on Left (Deep Carbon Black) */}
        <div className="absolute top-0 left-0 bottom-0 w-full sm:w-[50%] bg-[#0B0D13] z-0" />

        {/* Main Content Layout Grid */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 items-center h-full p-5 sm:p-8 lg:p-10 gap-6">
          {/* Left Text & Deal Information */}
          <div className="sm:col-span-7 lg:col-span-6 space-y-3.5 sm:space-y-4 text-left">
            {/* Top Deal Badge */}
            <div className="flex items-center gap-2">
              <span className="font-sans font-black text-lg sm:text-xl text-white tracking-tight flex items-center gap-1.5">
                <span>{currentSlide.badgePrefix}</span>
                <span className="text-white/60">•</span>
              </span>
              <span
                className={`${themeStyle.badgeBg} text-white font-black text-[10px] sm:text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-md`}
              >
                {currentSlide.badgeTag}
              </span>
            </div>

            {/* Main Headline */}
            <div className="space-y-0.5">
              <h2 className="font-sans font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight leading-tight">
                {currentSlide.headlineTitle}
              </h2>
              <p className="font-sans font-bold text-lg sm:text-xl lg:text-2xl text-slate-200 tracking-tight">
                {currentSlide.headlineSubtitle}
              </p>
            </div>

            {/* Schedule Kicker: e.g. "Mon. 2nd | 3PM FLASH DROP" */}
            <div className="flex items-center gap-2 text-xs sm:text-sm font-black tracking-tight text-white font-mono">
              <span>{currentSlide.scheduleDate}</span>
              <span className={`text-sm sm:text-base ${themeStyle.scheduleTimeColor}`}>
                {currentSlide.scheduleTime}
              </span>
            </div>

            {/* Product Price Tag Pill Button + T&Cs */}
            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              <button
                onClick={handleAction}
                className="bg-white hover:bg-slate-100 text-[#0B0D13] font-black text-xs sm:text-sm px-4 sm:px-5 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 flex items-center gap-2 cursor-pointer"
              >
                <span>{currentSlide.productPillText}</span>
              </button>
              <span className="text-[11px] text-white/70 font-medium">
                {currentSlide.tcsText}
              </span>
            </div>

            {/* Discover Link with Arrow */}
            <div className="pt-1">
              <button
                onClick={handleAction}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-white/90 hover:text-white transition-colors cursor-pointer group"
              >
                <span className="underline underline-offset-4 decoration-white/40 group-hover:decoration-white">
                  {currentSlide.discoverLinkText}
                </span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right Product & Trophy Showcase Visual with Drop Shadow */}
          <div className="sm:col-span-5 lg:col-span-6 flex items-center justify-center relative">
            <div
              className="relative w-full max-w-sm sm:max-w-md aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 bg-black/40 group cursor-pointer"
              onClick={handleAction}
            >
              {/* Product Visual Photo */}
              <img
                src={currentSlide.visualImage}
                alt={currentSlide.headlineTitle}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Gradient Scrim for Contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

              {/* Top-Right Verified Badge */}
              <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md text-white border border-white/20 px-2.5 py-1 rounded-lg text-right">
                <div className="text-[10px] sm:text-xs font-black tracking-wider flex items-center gap-1 text-white">
                  <Trophy className="w-3 h-3 text-[#245BFF]" />
                  <span>{currentSlide.visualBadge}</span>
                </div>
                {currentSlide.visualBadgeSubtitle && (
                  <div className="text-[9px] text-slate-300 font-medium">
                    {currentSlide.visualBadgeSubtitle}
                  </div>
                )}
              </div>

              {/* Bottom Card Kicker */}
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                <div className="text-[11px] font-bold drop-shadow-md">
                  <span className="text-[#245BFF]">⚡ Kampala Fast Dispatch:</span> MoMo &amp; Airtel Pay
                </div>
                <div className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Circular Left and Right Carousel Control Arrows */}
        <button
          onClick={handlePrev}
          className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-xl flex items-center justify-center transition-all hover:scale-110 cursor-pointer z-20"
          aria-label="Previous advert"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={handleNext}
          className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-xl flex items-center justify-center transition-all hover:scale-110 cursor-pointer z-20"
          aria-label="Next advert"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Pagination Dot Indicator Pill */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 shadow-md">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                onClick={() => setCurrentSlideIndex(idx)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  idx === currentSlideIndex
                    ? `w-5 h-1.5 ${themeStyle.indicatorActive}`
                    : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/70'
                }`}
                aria-label={`Jump to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
