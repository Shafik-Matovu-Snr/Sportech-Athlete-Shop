import React from 'react';
import {
  Trophy,
  ArrowRight,
  ShieldCheck,
  Truck,
  CreditCard,
  PhoneCall,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  ExternalLink,
  HelpCircle,
  Clock,
  Compass,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { Product, SportCategory } from '../../types';
import { SportIcon, getSportDisplayName } from '../common/SportIcon';
import { ProductCard } from '../catalog/ProductCard';
import { formatUGX } from '../../utils/format';
import { siteContentService, HomePageContent } from '../../services/siteContent';

interface HomeLandingViewProps {
  products: Product[];
  onSelectProduct: (p: Product) => void;
  onNavigateToCatalog: (sport?: SportCategory) => void;
  onNavigateToAbout: () => void;
  onNavigateToContact: () => void;
  onNavigateToHelp: (tab?: string) => void;
}

export const HomeLandingView: React.FC<HomeLandingViewProps> = ({
  products,
  onSelectProduct,
  onNavigateToCatalog,
  onNavigateToAbout,
  onNavigateToContact,
  onNavigateToHelp,
}) => {
  const [homeContent, setHomeContent] = React.useState<HomePageContent>(() =>
    siteContentService.getSiteContent().home
  );

  React.useEffect(() => {
    const handleUpdate = () => {
      setHomeContent(siteContentService.getSiteContent().home);
    };
    window.addEventListener('sportech_site_content_updated', handleUpdate);
    siteContentService.syncFromFirestore().then((c) => setHomeContent(c.home));
    return () => window.removeEventListener('sportech_site_content_updated', handleUpdate);
  }, []);

  // Select 6-8 sample products across different sports
  const sampleProducts = products.filter((p) => p.isActive).slice(0, 8);

  // Active disciplines configured via admin CMS
  const activeDisciplines = (homeContent.disciplinesSection.disciplines || []).filter(
    (d) => d.isActive !== false
  );

  // Slider state for the 2-placeholder sports discipline carousel
  const [disciplineSlideIndex, setDisciplineSlideIndex] = React.useState(0);
  const [slideDirection, setSlideDirection] = React.useState<'next' | 'prev'>('next');
  const [isSliderPaused, setIsSliderPaused] = React.useState(false);

  // Automatically slide through remaining sports left-to-right every 4.5 seconds unless paused
  React.useEffect(() => {
    if (isSliderPaused || activeDisciplines.length <= 2) return;
    const interval = setInterval(() => {
      setSlideDirection('next');
      setDisciplineSlideIndex((prev) => (prev + 1) % activeDisciplines.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isSliderPaused, activeDisciplines.length]);

  const handleNextDiscipline = () => {
    if (activeDisciplines.length === 0) return;
    setSlideDirection('next');
    setDisciplineSlideIndex((prev) => (prev + 1) % activeDisciplines.length);
  };

  const handlePrevDiscipline = () => {
    if (activeDisciplines.length === 0) return;
    setSlideDirection('prev');
    setDisciplineSlideIndex((prev) => (prev - 1 + activeDisciplines.length) % activeDisciplines.length);
  };

  const handleJumpToDiscipline = (index: number) => {
    setSlideDirection(index > disciplineSlideIndex ? 'next' : 'prev');
    setDisciplineSlideIndex(index);
  };

  const [selectedCategoryTab, setSelectedCategoryTab] = React.useState<string>('all');

  // Filter sample products for the Live Inventory Highlight card based on interactive tab
  const highlightProducts = React.useMemo(() => {
    if (selectedCategoryTab === 'all') return sampleProducts.slice(0, 3);
    const filtered = sampleProducts.filter((p) => p.sport === selectedCategoryTab);
    return filtered.length > 0 ? filtered.slice(0, 3) : sampleProducts.slice(0, 3);
  }, [sampleProducts, selectedCategoryTab]);

  return (
    <div className="space-y-12 pb-16 animate-in fade-in duration-300">
      {/* 1. VISUAL HERO BANNER - High-impact athletic showcase on warm white */}
      <section className="relative overflow-hidden bg-[#FAF8F5] text-slate-900 border-b border-stone-200/90 shadow-2xs">
        {/* Athletic geometric track grid lines overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#245BFF_1.2px,transparent_1.2px)] [background-size:28px_28px] opacity-[0.08] pointer-events-none" />

        {/* Dynamic ambient athletic glow orbs */}
        <div className="absolute -top-32 -right-32 w-[30rem] h-[30rem] bg-gradient-to-br from-[#245BFF]/15 to-sky-300/10 rounded-full blur-3xl pointer-events-none" />
        <div
          className="absolute -bottom-32 -left-32 w-[28rem] h-[28rem] bg-gradient-to-tr from-amber-200/20 to-blue-200/15 rounded-full blur-3xl pointer-events-none"
        />

        {/* Athletic track curve watermark in background */}
        <svg
          className="absolute right-0 top-0 h-full w-2/3 pointer-events-none opacity-[0.07]"
          viewBox="0 0 800 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="800" cy="300" r="450" stroke="#245BFF" strokeWidth="2" strokeDasharray="8 8" />
          <circle cx="800" cy="300" r="380" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="800" cy="300" r="310" stroke="#245BFF" strokeWidth="2" />
          <circle cx="800" cy="300" r="240" stroke="#0F172A" strokeWidth="1.5" strokeDasharray="4 4" />
        </svg>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6 text-left">
              {/* Dynamic Live Hub Kicker with Radar Ping */}
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-stone-200/90 text-[#245BFF] text-xs font-semibold uppercase tracking-wider shadow-2xs">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <span>{homeContent.hero.kicker}</span>
                <span className="text-slate-300">·</span>
                <span className="text-slate-800 font-bold">{homeContent.hero.kickerLocation}</span>
              </div>

              {/* High-Impact Headline with Gradient Glow */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-slate-900 drop-shadow-2xs">
                {homeContent.hero.title}{' '}
                {homeContent.hero.titleGradient && (
                  <>
                    <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#245BFF] via-blue-600 to-[#1238C7]">
                      {homeContent.hero.titleGradient}
                    </span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 max-w-xl font-normal leading-relaxed">
                {homeContent.hero.subtitle}
              </p>

              {/* Call to Actions with Shimmer & Tactile Feedback */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => onNavigateToCatalog()}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#245BFF] to-[#1A4AE6] hover:from-[#1A4AE6] hover:to-[#133BC7] text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-md shadow-blue-500/25 hover:shadow-lg hover:shadow-blue-500/40 hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer group"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{homeContent.hero.primaryButtonText}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
                </button>

                <button
                  onClick={onNavigateToAbout}
                  className="px-6 py-3.5 rounded-xl bg-white hover:bg-stone-50 text-slate-800 border border-stone-300 hover:border-stone-400 font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-2xs cursor-pointer hover:-translate-y-0.5"
                >
                  {homeContent.hero.secondaryButtonText}
                </button>

                <button
                  onClick={() => onNavigateToHelp('track')}
                  className="px-4 py-3.5 rounded-xl text-slate-600 hover:text-[#245BFF] hover:bg-white font-semibold text-xs tracking-wider transition-all cursor-pointer flex items-center gap-2 group"
                >
                  <span className="w-2 h-2 rounded-full bg-[#245BFF] group-hover:scale-125 transition-transform" />
                  <HelpCircle className="w-4 h-4 text-[#245BFF]" />
                  <span>{homeContent.hero.trackOrderButtonText}</span>
                </button>
              </div>

              {/* Key Trust Pillars - Micro-Interactive Tiles on warm white */}
              <div className="pt-6 border-t border-stone-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-white hover:bg-white border border-stone-200/90 hover:border-blue-400/50 transition-all duration-200 flex items-center gap-3 shadow-2xs">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#245BFF] border border-blue-100 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-black text-slate-900 text-sm tabular-nums">
                      {homeContent.hero.badge1.title}
                    </div>
                    <div className="text-slate-500 text-[11px] font-medium leading-tight">
                      {homeContent.hero.badge1.subtitle}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white hover:bg-white border border-stone-200/90 hover:border-emerald-400/50 transition-all duration-200 flex items-center gap-3 shadow-2xs">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-black text-slate-900 text-sm">{homeContent.hero.badge2.title}</div>
                    <div className="text-slate-500 text-[11px] font-medium leading-tight">
                      {homeContent.hero.badge2.subtitle}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white hover:bg-white border border-stone-200/90 hover:border-amber-400/50 transition-all duration-200 flex items-center gap-3 shadow-2xs">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-black text-slate-900 text-sm">{homeContent.hero.badge3.title}</div>
                    <div className="text-slate-500 text-[11px] font-medium leading-tight">
                      {homeContent.hero.badge3.subtitle}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Visual Card Showcase - Dynamic Live Inventory Highlight */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-stone-200/90 rounded-2xl p-5 shadow-xl relative overflow-hidden group">
                {/* Subtle top edge accent */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#245BFF] via-blue-400 to-[#1238C7]" />

                {/* Card Header with Live Radar Status & Sport Count */}
                <div className="flex items-center justify-between pb-3.5 border-b border-stone-100">
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                    </span>
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <span>{homeContent.hero.testingBayTitle}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-blue-50 text-[#245BFF] border border-blue-200 font-mono font-bold">
                      Official Disciplines
                    </span>
                  </div>
                </div>

                {/* Interactive Category Filter Pills for Highlighting */}
                <div className="flex items-center gap-1.5 py-2.5 overflow-x-auto no-scrollbar border-b border-stone-100">
                  {[
                    { id: 'all', label: 'All Picks' },
                    { id: 'football', label: 'Football' },
                    { id: 'running', label: 'Running' },
                    { id: 'basketball', label: 'Basketball' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedCategoryTab(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
                        selectedCategoryTab === tab.id
                          ? 'bg-[#245BFF] text-white shadow-2xs'
                          : 'bg-stone-100 text-slate-600 hover:bg-stone-200 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Live Products List with Dynamic Tactile Hover */}
                <div className="mt-3.5 space-y-2.5">
                  {highlightProducts.length === 0 ? (
                    <div className="p-6 text-center rounded-xl bg-stone-50 border border-stone-200/80 space-y-2">
                      <ShoppingBag className="w-8 h-8 text-[#245BFF] mx-auto opacity-70" />
                      <p className="text-xs text-slate-900 font-bold">Store Catalog Ready</p>
                      <p className="text-[11px] text-slate-500">
                        Products added via the Admin Console will feature live here.
                      </p>
                    </div>
                  ) : (
                    highlightProducts.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => onSelectProduct(item)}
                        className="group/item flex items-center gap-3.5 p-2.5 rounded-xl bg-[#FAF8F5] hover:bg-white border border-stone-200/80 hover:border-blue-400 hover:shadow-md transition-all duration-200 cursor-pointer hover:-translate-y-0.5 relative overflow-hidden"
                      >
                        <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-stone-100 shrink-0 border border-stone-200 flex items-center justify-center">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-300"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <ShoppingBag className="w-6 h-6 text-slate-400" />
                          )}
                          <div className="absolute bottom-0 inset-x-0 bg-black/60 text-[9px] text-center text-white/90 font-medium py-0.5 backdrop-blur-2xs">
                            {item.brand}
                          </div>
                        </div>

                        <div className="flex-1 min-w-0 text-left">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-[#245BFF] font-bold uppercase tracking-wider truncate">
                              {item.sportName.split('/')[0]}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-stone-300" />
                            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Lugogo Stock
                            </span>
                          </div>
                          <div className="text-xs font-bold text-slate-900 truncate group-hover/item:text-[#245BFF] transition-colors">
                            {item.name}
                          </div>
                          <div className="text-xs font-black text-slate-900 mt-0.5 tracking-tight">
                            {formatUGX(item.price)}
                          </div>
                        </div>

                        <div className="shrink-0 p-2 rounded-lg bg-white text-slate-600 border border-stone-200 group-hover/item:bg-[#245BFF] group-hover/item:text-white group-hover/item:border-transparent transition-all duration-200 shadow-2xs">
                          <ArrowRight className="w-3.5 h-3.5 group-hover/item:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer Link with Smooth Hover */}
                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px]">{homeContent.hero.coachPrompt}</span>
                  <button
                    onClick={() => onNavigateToContact()}
                    className="text-[#245BFF] hover:text-blue-700 font-bold text-[11px] uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer group/coach"
                  >
                    <span>{homeContent.hero.coachButtonText}</span>
                    <ArrowRight className="w-3 h-3 group-hover/coach:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DISCIPLINES QUICK LAUNCHPAD - 2-Placeholder Interactive Slider */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        {(() => {
          const totalDisciplines = activeDisciplines.length;
          const slot1Index = totalDisciplines > 0 ? disciplineSlideIndex % totalDisciplines : 0;
          const slot2Index = totalDisciplines > 1 ? (disciplineSlideIndex + 1) % totalDisciplines : 0;
          const slot1Sport = totalDisciplines > 0 ? activeDisciplines[slot1Index] : null;
          const slot2Sport = totalDisciplines > 1 ? activeDisciplines[slot2Index] : slot1Sport;

          return (
            <div
              className="space-y-4"
              onMouseEnter={() => setIsSliderPaused(true)}
              onMouseLeave={() => setIsSliderPaused(false)}
            >
              {/* Header with Title and Slider Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                      <Compass className="w-5 h-5 text-[#245BFF]" />
                      <span>{homeContent.disciplinesSection.title}</span>
                    </h2>
                    {totalDisciplines > 0 && (
                      <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#245BFF] border border-blue-200">
                        Disciplines {slot1Index + 1} &amp; {slot2Index + 1} of {totalDisciplines}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {homeContent.disciplinesSection.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  {/* Slider Prev/Next Controls */}
                  <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                    <button
                      type="button"
                      onClick={handlePrevDiscipline}
                      title="Slide left to previous sport"
                      aria-label="Previous sport"
                      className="p-2 rounded-lg text-slate-600 hover:text-white hover:bg-[#245BFF] transition-all cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[11px] font-bold text-slate-500 px-1.5 font-mono">
                      {slot1Index + 1}/{totalDisciplines}
                    </span>
                    <button
                      type="button"
                      onClick={handleNextDiscipline}
                      title="Slide right to next sport"
                      aria-label="Next sport"
                      className="p-2 rounded-lg text-slate-600 hover:text-white hover:bg-[#245BFF] transition-all cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => onNavigateToCatalog()}
                    className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-[#245BFF] flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                  >
                    <span>{homeContent.disciplinesSection.viewAllButtonText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Two Sports Discipline Placeholders */}
              {totalDisciplines === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white border border-slate-200">
                  <p className="text-xs text-slate-500">No active sport disciplines configured.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                  {/* PLACEHOLDER 1 */}
                  {slot1Sport && (
                    <div
                      key={`slot-1-${slot1Sport.id}-${slot1Index}`}
                      className={`group relative bg-white rounded-2xl border border-slate-200/90 hover:border-[#245BFF] p-6 sm:p-7 shadow-xs hover:shadow-xl transition-all duration-300 text-left flex flex-col justify-between overflow-hidden cursor-pointer ${
                        slideDirection === 'next'
                          ? 'animate-in fade-in slide-in-from-right-6 duration-300'
                          : 'animate-in fade-in slide-in-from-left-6 duration-300'
                      }`}
                      onClick={() => onNavigateToCatalog(slot1Sport.id as SportCategory)}
                    >
                      {/* Top accent bar */}
                      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#245BFF] via-blue-400 to-[#1238C7]" />

                      {/* Header row in Placeholder 1 */}
                      <div>
                        <div className="flex items-center justify-between gap-2 pb-4">
                          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-[#245BFF] border border-blue-200/80">
                            {slot1Sport.badge || 'Featured Discipline'}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#245BFF]" />
                            Space 01 · {slot1Sport.shortName || slot1Sport.name}
                          </span>
                        </div>

                        {/* Middle Content */}
                        <div className="flex items-start gap-4 sm:gap-5 pt-1">
                          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#245BFF] to-[#1238C7] text-white flex items-center justify-center text-2xl sm:text-3xl shadow-md group-hover:scale-105 group-hover:shadow-lg transition-all duration-300 shrink-0">
                            {slot1Sport.icon ? (
                              <span>{slot1Sport.icon}</span>
                            ) : (
                              <SportIcon sportId={slot1Sport.id as any} size="md" />
                            )}
                          </div>
                          <div className="space-y-1 min-w-0">
                            <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-[#245BFF] transition-colors tracking-tight">
                              {slot1Sport.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2">
                              {slot1Sport.description ||
                                'Competition match balls, shoes, protective gear and authentic team kits.'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Footer CTA Button */}
                      <div className="pt-6">
                        <div className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] group-hover:bg-[#245BFF] text-slate-700 group-hover:text-white border border-slate-200/90 group-hover:border-transparent text-xs font-bold uppercase tracking-wider flex items-center justify-between transition-all duration-200 shadow-2xs">
                          <span>Explore {slot1Sport.shortName || slot1Sport.name} Equipment</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PLACEHOLDER 2 */}
                  {slot2Sport && (
                    <div
                      key={`slot-2-${slot2Sport.id}-${slot2Index}`}
                      className={`group relative bg-white rounded-2xl border border-slate-200/90 hover:border-[#245BFF] p-6 sm:p-7 shadow-xs hover:shadow-xl transition-all duration-300 text-left flex flex-col justify-between overflow-hidden cursor-pointer ${
                        slideDirection === 'next'
                          ? 'animate-in fade-in slide-in-from-right-6 duration-300'
                          : 'animate-in fade-in slide-in-from-left-6 duration-300'
                      }`}
                      onClick={() => onNavigateToCatalog(slot2Sport.id as SportCategory)}
                    >
                      {/* Top accent bar */}
                      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-[#245BFF]" />

                      {/* Header row in Placeholder 2 */}
                      <div>
                        <div className="flex items-center justify-between gap-2 pb-4">
                          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-200/80">
                            {slot2Sport.badge || 'Federation Grade'}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Space 02 · {slot2Sport.shortName || slot2Sport.name}
                          </span>
                        </div>

                        {/* Middle Content */}
                        <div className="flex items-start gap-4 sm:gap-5 pt-1">
                          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center text-2xl sm:text-3xl shadow-md group-hover:scale-105 group-hover:shadow-lg transition-all duration-300 shrink-0">
                            {slot2Sport.icon ? (
                              <span>{slot2Sport.icon}</span>
                            ) : (
                              <SportIcon sportId={slot2Sport.id as any} size="md" />
                            )}
                          </div>
                          <div className="space-y-1 min-w-0">
                            <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors tracking-tight">
                              {slot2Sport.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2">
                              {slot2Sport.description ||
                                'Competition match balls, shoes, protective gear and authentic team kits.'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Footer CTA Button */}
                      <div className="pt-6">
                        <div className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] group-hover:bg-emerald-600 text-slate-700 group-hover:text-white border border-slate-200/90 group-hover:border-transparent text-xs font-bold uppercase tracking-wider flex items-center justify-between transition-all duration-200 shadow-2xs">
                          <span>Explore {slot2Sport.shortName || slot2Sport.name} Equipment</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Slider Dots & Quick Sport Selector */}
              {totalDisciplines > 2 && (
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                  {/* Dot Indicators */}
                  <div className="flex items-center gap-1.5">
                    {activeDisciplines.map((sport, idx) => {
                      const isActiveSlot = idx === slot1Index || idx === slot2Index;
                      return (
                        <button
                          key={sport.id}
                          type="button"
                          onClick={() => handleJumpToDiscipline(idx)}
                          className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                            isActiveSlot
                              ? 'w-6 bg-[#245BFF]'
                              : 'w-2 bg-slate-300 hover:bg-slate-400'
                          }`}
                          title={`Slide to ${sport.name}`}
                          aria-label={`Slide to ${sport.name}`}
                        />
                      );
                    })}
                  </div>

                  {/* Quick Discipline Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full py-1">
                    {activeDisciplines.map((sport, idx) => {
                      const isActiveSlot = idx === slot1Index || idx === slot2Index;
                      return (
                        <button
                          key={sport.id}
                          type="button"
                          onClick={() => handleJumpToDiscipline(idx)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-tight transition-all cursor-pointer whitespace-nowrap ${
                            isActiveSlot
                              ? 'bg-[#245BFF] text-white shadow-2xs'
                              : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80'
                          }`}
                        >
                          <span className="mr-1">{sport.icon || '🏅'}</span>
                          <span>{sport.shortName || sport.name.split(' ')[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </section>

      {/* 3. SAMPLE PRODUCTS SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-3 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#EEF3FF] text-[#245BFF] border border-blue-200 uppercase tracking-wider">
                {homeContent.sampleGearSection.badge}
              </span>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {homeContent.sampleGearSection.title}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {homeContent.sampleGearSection.subtitle}
            </p>
          </div>

          <button
            onClick={() => onNavigateToCatalog()}
            className="px-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>{homeContent.sampleGearSection.exploreButtonText}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#245BFF]" />
          </button>
        </div>

        {sampleProducts.length === 0 ? (
          <div className="p-8 sm:p-12 rounded-2xl bg-white border border-slate-200/90 text-center space-y-3 shadow-2xs">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#245BFF] flex items-center justify-center mx-auto shadow-2xs">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Custom Gear &amp; Equipment Ready</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Store catalog is currently being stocked. Browse available sports disciplines or contact our equipment desk for specialized custom gear requests.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => onNavigateToCatalog()}
                className="px-5 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-sm transition-all"
              >
                Browse Disciplines
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sampleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. WHAT SPORTECH DOES - 3 Clean Visual Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-10 shadow-2xs">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#245BFF]">
              {homeContent.whyChooseSection.kicker}
            </span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {homeContent.whyChooseSection.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              {homeContent.whyChooseSection.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {homeContent.whyChooseSection.pillars.map((pillar, idx) => (
              <div
                key={idx}
                className="group p-6 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/90 hover:border-blue-400/50 hover:shadow-md hover:-translate-y-1 transition-all duration-200 space-y-4 relative overflow-hidden text-left"
              >
                <div
                  className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${
                    idx === 0
                      ? 'from-[#245BFF] to-blue-400'
                      : idx === 1
                      ? 'from-emerald-500 to-teal-400'
                      : 'from-amber-500 to-yellow-400'
                  } opacity-80 group-hover:opacity-100 transition-opacity`}
                />
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform ${
                    idx === 0
                      ? 'bg-[#EEF3FF] text-[#245BFF]'
                      : idx === 1
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {idx === 0 ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : idx === 1 ? (
                    <Truck className="w-5 h-5" />
                  ) : (
                    <CreditCard className="w-5 h-5" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#245BFF] transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. QUICK HELP & SUPPORT CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-2 text-left">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300">
              <PhoneCall className="w-4 h-4 text-emerald-400" />
              <span>{homeContent.supportCallout.kicker}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black">
              {homeContent.supportCallout.title}
            </h3>
            <p className="text-xs text-slate-300 max-w-xl">
              {homeContent.supportCallout.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigateToHelp('track')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              {homeContent.supportCallout.trackButtonText}
            </button>
            <button
              onClick={() => onNavigateToHelp('whatsapp')}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <span>{homeContent.supportCallout.whatsappButtonText}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
