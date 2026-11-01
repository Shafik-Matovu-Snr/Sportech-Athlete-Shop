import React, { useState } from 'react';
import {
  Sparkles,
  Phone,
  Plus,
  Trash2,
  Eye,
  Check,
  ChevronRight,
  Trophy,
  Layers,
  ArrowRight,
  Image as ImageIcon,
  Sliders,
} from 'lucide-react';
import {
  HomePageContent,
  TopBannerContent,
  HeroAdvertsContent,
  TopBannerDeal,
  HeroAdvertSlide,
  AdvertTheme,
  DEFAULT_TOP_BANNER,
  DEFAULT_HERO_ADVERTS,
} from '../../services/siteContent';
import { SPORTS_LIST } from '../../data/initialProducts';

interface AdvertsAndBannerCMSProps {
  content: HomePageContent;
  onChange: (updated: HomePageContent) => void;
}

export const AdvertsAndBannerCMS: React.FC<AdvertsAndBannerCMSProps> = ({
  content,
  onChange,
}) => {
  const [subTab, setSubTab] = useState<'top_banner' | 'hero_adverts'>('top_banner');

  const topBanner: TopBannerContent = content.topBanner || DEFAULT_TOP_BANNER;
  const heroAdverts: HeroAdvertsContent = content.heroAdverts || DEFAULT_HERO_ADVERTS;

  // New Deal Form State
  const [newDealKicker, setNewDealKicker] = useState('FLASH DEAL');
  const [newDealHeadline, setNewDealHeadline] = useState('');
  const [newDealPercentage, setNewDealPercentage] = useState('30% OFF');
  const [newDealAction, setNewDealAction] = useState('Shop Now');
  const [isAddingDeal, setIsAddingDeal] = useState(false);

  // New Advert Slide Form State
  const [isAddingSlide, setIsAddingSlide] = useState(false);
  const [newSlideTheme, setNewSlideTheme] = useState<AdvertTheme>('vivid_blue');
  const [newSlidePrefix, setNewSlidePrefix] = useState('Super Deals');
  const [newSlideTag, setNewSlideTag] = useState('LIMITED STOCK');
  const [newSlideHeadline, setNewSlideHeadline] = useState('');
  const [newSlideSubtitle, setNewSlideSubtitle] = useState('');
  const [newSlideDate, setNewSlideDate] = useState('Daily Drop |');
  const [newSlideTime, setNewSlideTime] = useState('3PM FLASH DROP');
  const [newSlidePill, setNewSlidePill] = useState('');
  const [newSlideTcs, setNewSlideTcs] = useState('T&Cs apply');
  const [newSlideDiscover, setNewSlideDiscover] = useState('Discover');
  const [newSlideSport, setNewSlideSport] = useState('football');
  const [newSlideImage, setNewSlideImage] = useState(
    'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1200&q=80'
  );
  const [newSlideBadge, setNewSlideBadge] = useState('FIFA QUALITY PRO');
  const [newSlideBadgeSub, setNewSlideBadgeSub] = useState('Official Match Partner');

  // Helpers to update top banner
  const updateTopBanner = (patch: Partial<TopBannerContent>) => {
    const updated: TopBannerContent = { ...topBanner, ...patch };
    onChange({
      ...content,
      topBanner: updated,
    });
  };

  const handleAddDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDealHeadline.trim()) return;

    const newDeal: TopBannerDeal = {
      id: `deal-${Date.now()}`,
      kicker: newDealKicker.trim().toUpperCase() || 'DEAL',
      headline: newDealHeadline.trim().toUpperCase(),
      percentageCut: newDealPercentage.trim().toUpperCase() || 'SPECIAL',
      actionText: newDealAction.trim() || 'Shop Now',
    };

    updateTopBanner({
      deals: [...(topBanner.deals || []), newDeal],
    });

    setNewDealHeadline('');
    setIsAddingDeal(false);
  };

  const handleDeleteDeal = (dealId: string) => {
    updateTopBanner({
      deals: (topBanner.deals || []).filter((d) => d.id !== dealId),
    });
  };

  const handleUpdateDeal = (dealId: string, patch: Partial<TopBannerDeal>) => {
    updateTopBanner({
      deals: (topBanner.deals || []).map((d) => (d.id === dealId ? { ...d, ...patch } : d)),
    });
  };

  // Helpers to update hero adverts
  const updateHeroAdverts = (patch: Partial<HeroAdvertsContent>) => {
    const updated: HeroAdvertsContent = { ...heroAdverts, ...patch };
    onChange({
      ...content,
      heroAdverts: updated,
    });
  };

  const handleAddSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlideHeadline.trim()) return;

    const newSlide: HeroAdvertSlide = {
      id: `slide-${Date.now()}`,
      theme: newSlideTheme,
      badgePrefix: newSlidePrefix.trim() || 'Special Drop',
      badgeTag: newSlideTag.trim() || 'LIMITED STOCK',
      headlineTitle: newSlideHeadline.trim(),
      headlineSubtitle: newSlideSubtitle.trim(),
      scheduleDate: newSlideDate.trim(),
      scheduleTime: newSlideTime.trim(),
      productPillText: newSlidePill.trim() || 'Pro Match Equipment | UGX 150K',
      tcsText: newSlideTcs.trim() || 'T&Cs apply',
      discoverLinkText: newSlideDiscover.trim() || 'Discover',
      sportCategory: newSlideSport,
      visualImage: newSlideImage.trim(),
      visualBadge: newSlideBadge.trim() || 'CERTIFIED MATCH GEAR',
      visualBadgeSubtitle: newSlideBadgeSub.trim(),
      isActive: true,
    };

    updateHeroAdverts({
      slides: [...(heroAdverts.slides || []), newSlide],
    });

    setNewSlideHeadline('');
    setNewSlideSubtitle('');
    setNewSlidePill('');
    setIsAddingSlide(false);
  };

  const handleDeleteSlide = (slideId: string) => {
    updateHeroAdverts({
      slides: (heroAdverts.slides || []).filter((s) => s.id !== slideId),
    });
  };

  const handleToggleSlideActive = (slideId: string) => {
    updateHeroAdverts({
      slides: (heroAdverts.slides || []).map((s) =>
        s.id === slideId ? { ...s, isActive: !s.isActive } : s
      ),
    });
  };

  const handleUpdateSlide = (slideId: string, patch: Partial<HeroAdvertSlide>) => {
    updateHeroAdverts({
      slides: (heroAdverts.slides || []).map((s) => (s.id === slideId ? { ...s, ...patch } : s)),
    });
  };

  return (
    <div className="space-y-6 text-xs text-left">
      {/* Sub-Tabs: Top Banner vs Hero Advert Flyers */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setSubTab('top_banner')}
          className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'top_banner'
              ? 'bg-[#245BFF] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Top Notice &amp; Deals Ticker (Above Navigation)</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('hero_adverts')}
          className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'hero_adverts'
              ? 'bg-[#245BFF] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Hero Advert Flyers &amp; Slideshow ({heroAdverts.slides?.length || 0})</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* SECTION 1: TOP BANNER & DEALS TICKER (Words Above Nav) */}
      {/* ======================================================== */}
      {subTab === 'top_banner' && (
        <div className="space-y-6">
          {/* Main Controls Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#245BFF]" />
                  <span>Top Deals Ribbon Settings (Above Home, About, Contact, Search)</span>
                </h3>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Ultra-slim 32px announcement bar. Text shrinks cleanly without line breaks or expanding the height.
                </p>
              </div>

              {/* Status Toggle */}
              <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-slate-800">
                <input
                  type="checkbox"
                  checked={topBanner.isActive !== false}
                  onChange={(e) => updateTopBanner({ isActive: e.target.checked })}
                  className="w-4 h-4 text-[#245BFF] rounded cursor-pointer"
                />
                <span>Enable Top Ribbon</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Hotline Display Number
                </label>
                <input
                  type="text"
                  value={topBanner.hotlineDisplay || ''}
                  onChange={(e) => updateTopBanner({ hotlineDisplay: e.target.value })}
                  placeholder="0200 804 020"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Hotline Dial Number (tel:)
                </label>
                <input
                  type="text"
                  value={topBanner.hotlineNumber || ''}
                  onChange={(e) => updateTopBanner({ hotlineNumber: e.target.value })}
                  placeholder="0200804020"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Action Button Label
                </label>
                <input
                  type="text"
                  value={topBanner.actionButtonText || ''}
                  onChange={(e) => updateTopBanner({ actionButtonText: e.target.value })}
                  placeholder="Shop Deals"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Announcements & Deals Ticker Manager */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  Active Deal Announcements ({topBanner.deals?.length || 0})
                </h4>
                <p className="text-slate-500 text-[11px]">
                  These announcements rotate automatically every 3.8s in the slim ribbon.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddingDeal(!isAddingDeal)}
                className="px-3 py-1.5 rounded-lg bg-[#245BFF] hover:bg-blue-600 text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAddingDeal ? 'Cancel' : 'Add Deal Announcement'}</span>
              </button>
            </div>

            {/* Add Deal Form Accordion */}
            {isAddingDeal && (
              <form
                onSubmit={handleAddDeal}
                className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-3 animate-in fade-in"
              >
                <h5 className="font-bold text-blue-900 text-xs">Create New Deal Announcement</h5>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-600 text-[11px] font-semibold mb-1">
                      Kicker Badge
                    </label>
                    <input
                      type="text"
                      value={newDealKicker}
                      onChange={(e) => setNewDealKicker(e.target.value)}
                      placeholder="FLASH SALE"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 font-bold uppercase text-xs"
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-600 text-[11px] font-semibold mb-1">
                      Headline Words
                    </label>
                    <input
                      type="text"
                      value={newDealHeadline}
                      onChange={(e) => setNewDealHeadline(e.target.value)}
                      placeholder="PRO MATCH GEAR & FOOTBALL BOOTS CUT BY"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 font-semibold text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 text-[11px] font-semibold mb-1">
                      Discount / Tag
                    </label>
                    <input
                      type="text"
                      value={newDealPercentage}
                      onChange={(e) => setNewDealPercentage(e.target.value)}
                      placeholder="35% - 50%"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 font-mono font-bold text-xs"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingDeal(false)}
                    className="px-3 py-1.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded bg-[#245BFF] hover:bg-blue-600 text-white font-bold cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Save to Ribbon</span>
                  </button>
                </div>
              </form>
            )}

            {/* List of Deals with Inline Editing */}
            <div className="space-y-2.5">
              {(topBanner.deals || []).map((deal, idx) => (
                <div
                  key={deal.id || idx}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group hover:border-blue-300 transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    {/* Kicker badge */}
                    <input
                      type="text"
                      value={deal.kicker}
                      onChange={(e) =>
                        handleUpdateDeal(deal.id, { kicker: e.target.value.toUpperCase() })
                      }
                      className="px-2 py-0.5 rounded bg-[#245BFF] text-white font-black text-[10px] uppercase max-w-[120px] focus:outline-none"
                    />

                    {/* Headline */}
                    <input
                      type="text"
                      value={deal.headline}
                      onChange={(e) => handleUpdateDeal(deal.id, { headline: e.target.value })}
                      className="flex-1 min-w-[200px] px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-900 font-semibold text-xs focus:border-[#245BFF] focus:outline-none"
                    />

                    {/* Percentage */}
                    <input
                      type="text"
                      value={deal.percentageCut}
                      onChange={(e) =>
                        handleUpdateDeal(deal.id, { percentageCut: e.target.value.toUpperCase() })
                      }
                      className="px-2 py-0.5 rounded bg-[#DC2626] text-white font-mono font-black text-[10px] max-w-[90px] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => handleDeleteDeal(deal.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer transition-colors"
                      title="Delete this announcement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SECTION 2: HERO ADVERT FLYERS & SLIDESHOW */}
      {/* ======================================================== */}
      {subTab === 'hero_adverts' && (
        <div className="space-y-6">
          {/* Main Controls Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#245BFF]" />
                  <span>Hero Advert Flyers &amp; Slideshow Manager</span>
                </h3>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Promotional flyers styled strictly with brand colors: Black, Vivid Blue, Athletic Red, and White.
                </p>
              </div>

              {/* Status Toggle & Speed */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-slate-600 text-[11px] font-semibold">Slide Duration:</span>
                  <select
                    value={heroAdverts.autoplaySpeedMs || 4000}
                    onChange={(e) =>
                      updateHeroAdverts({ autoplaySpeedMs: parseInt(e.target.value) })
                    }
                    className="px-2 py-1 bg-slate-50 border border-slate-300 rounded font-bold text-xs"
                  >
                    <option value="3000">3 Seconds</option>
                    <option value="4000">4 Seconds (Default)</option>
                    <option value="5000">5 Seconds</option>
                    <option value="6000">6 Seconds</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-slate-800">
                  <input
                    type="checkbox"
                    checked={heroAdverts.isActive !== false}
                    onChange={(e) => updateHeroAdverts({ isActive: e.target.checked })}
                    className="w-4 h-4 text-[#245BFF] rounded cursor-pointer"
                  />
                  <span>Enable Slider</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-600 text-[11px]">
                Active Flyers: <strong>{(heroAdverts.slides || []).filter((s) => s.isActive).length}</strong> of {(heroAdverts.slides || []).length}
              </span>

              <button
                type="button"
                onClick={() => setIsAddingSlide(!isAddingSlide)}
                className="px-3.5 py-1.5 rounded-lg bg-[#245BFF] hover:bg-blue-600 text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAddingSlide ? 'Cancel' : 'Create New Advert Flyer'}</span>
              </button>
            </div>
          </div>

          {/* Add Slide Accordion Form */}
          {isAddingSlide && (
            <form
              onSubmit={handleAddSlide}
              className="bg-white border-2 border-blue-400 rounded-2xl p-5 shadow-md space-y-4 animate-in fade-in"
            >
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#245BFF]" />
                <span>Create New Sportech Advert Flyer</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Brand Theme Selector */}
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Brand Color Theme (Strict)
                  </label>
                  <select
                    value={newSlideTheme}
                    onChange={(e) => setNewSlideTheme(e.target.value as AdvertTheme)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold"
                  >
                    <option value="vivid_blue">Vivid Blue (#245BFF) &amp; Black</option>
                    <option value="black_blue">Deep Carbon Black &amp; Vivid Blue</option>
                    <option value="athletic_red">Athletic Red (#DC2626) &amp; Black</option>
                    <option value="monochrome_dark">Monochrome Dark &amp; White</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Badge Prefix</label>
                  <input
                    type="text"
                    value={newSlidePrefix}
                    onChange={(e) => setNewSlidePrefix(e.target.value)}
                    placeholder="Super Deals"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Badge Tag</label>
                  <input
                    type="text"
                    value={newSlideTag}
                    onChange={(e) => setNewSlideTag(e.target.value)}
                    placeholder="LIMITED STOCK"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold uppercase"
                  />
                </div>

                {/* Headlines */}
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-bold mb-1">
                    Major Headline Title
                  </label>
                  <input
                    type="text"
                    value={newSlideHeadline}
                    onChange={(e) => setNewSlideHeadline(e.target.value)}
                    placeholder="Treasure Hunt"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Headline Subtitle
                  </label>
                  <input
                    type="text"
                    value={newSlideSubtitle}
                    onChange={(e) => setNewSlideSubtitle(e.target.value)}
                    placeholder="Find it &amp; Win it."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                  />
                </div>

                {/* Schedule Kickers */}
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Schedule Date Prefix</label>
                  <input
                    type="text"
                    value={newSlideDate}
                    onChange={(e) => setNewSlideDate(e.target.value)}
                    placeholder="Mon. 2nd |"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Schedule Time / Drop</label>
                  <input
                    type="text"
                    value={newSlideTime}
                    onChange={(e) => setNewSlideTime(e.target.value)}
                    placeholder="3PM FLASH DROP"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                  />
                </div>

                {/* Target Sport */}
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Link to Sport Category</label>
                  <select
                    value={newSlideSport}
                    onChange={(e) => setNewSlideSport(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                  >
                    {SPORTS_LIST.map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        {sp.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Product Pill */}
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-bold mb-1">
                    Product Pill Button Label
                  </label>
                  <input
                    type="text"
                    value={newSlidePill}
                    onChange={(e) => setNewSlidePill(e.target.value)}
                    placeholder="Nike Flight FIFA Pro Match Ball | 165K"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">T&amp;Cs Text</label>
                  <input
                    type="text"
                    value={newSlideTcs}
                    onChange={(e) => setNewSlideTcs(e.target.value)}
                    placeholder="T&amp;Cs apply"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium"
                  />
                </div>

                {/* Image URL */}
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-bold mb-1">
                    Flyer Equipment Image URL
                  </label>
                  <input
                    type="url"
                    value={newSlideImage}
                    onChange={(e) => setNewSlideImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Certification Badge</label>
                  <input
                    type="text"
                    value={newSlideBadge}
                    onChange={(e) => setNewSlideBadge(e.target.value)}
                    placeholder="FIFA QUALITY PRO"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold uppercase"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddingSlide(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Save Advert Flyer</span>
                </button>
              </div>
            </form>
          )}

          {/* List of Advert Flyers with Inline Controls & Visual Preview */}
          <div className="space-y-4">
            {(heroAdverts.slides || []).map((slide, idx) => (
              <div
                key={slide.id || idx}
                className={`bg-white border rounded-2xl p-4 sm:p-5 shadow-2xs transition-all ${
                  slide.isActive ? 'border-slate-200' : 'border-slate-200 opacity-60 bg-slate-50/50'
                }`}
              >
                <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                  {/* Left: Thumbnail & Flyer Details */}
                  <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-slate-900 overflow-hidden shrink-0 border border-slate-200 relative">
                      <img
                        src={slide.visualImage}
                        alt={slide.headlineTitle}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-1 right-1">
                        <span
                          className={`w-2.5 h-2.5 rounded-full inline-block ${
                            slide.theme === 'athletic_red'
                              ? 'bg-[#DC2626]'
                              : slide.theme === 'vivid_blue'
                              ? 'bg-[#245BFF]'
                              : 'bg-slate-300'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-slate-400 text-[10px]">
                          #{idx + 1}
                        </span>
                        <span className="bg-[#245BFF] text-white font-black text-[9px] px-1.5 py-0.2 rounded uppercase">
                          {slide.badgeTag}
                        </span>
                        <span className="bg-slate-100 text-slate-700 font-bold text-[10px] px-2 py-0.5 rounded capitalize">
                          Theme: {slide.theme.replace('_', ' ')}
                        </span>
                        <span className="text-slate-400 text-[10px]">·</span>
                        <span className="text-slate-500 font-medium text-[10px]">
                          Category: {slide.sportCategory}
                        </span>
                      </div>

                      <h4 className="font-black text-slate-900 text-sm sm:text-base tracking-tight truncate">
                        {slide.headlineTitle} · {slide.headlineSubtitle}
                      </h4>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                        <span className="font-mono font-semibold text-[#245BFF]">
                          {slide.scheduleDate} {slide.scheduleTime}
                        </span>
                        <span className="text-slate-300">|</span>
                        <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                          {slide.productPillText}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions: Theme, Toggle Active, Delete */}
                  <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto">
                    {/* Theme select */}
                    <select
                      value={slide.theme}
                      onChange={(e) =>
                        handleUpdateSlide(slide.id, { theme: e.target.value as AdvertTheme })
                      }
                      className="px-2.5 py-1 bg-slate-50 border border-slate-300 rounded font-bold text-xs"
                    >
                      <option value="vivid_blue">Vivid Blue</option>
                      <option value="black_blue">Deep Black &amp; Blue</option>
                      <option value="athletic_red">Athletic Red</option>
                      <option value="monochrome_dark">Monochrome Dark</option>
                    </select>

                    {/* Active toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggleSlideActive(slide.id)}
                      className={`px-3 py-1 rounded font-bold text-xs cursor-pointer transition-colors ${
                        slide.isActive
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      }`}
                    >
                      {slide.isActive ? 'Active' : 'Disabled'}
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => handleDeleteSlide(slide.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer transition-colors"
                      title="Delete flyer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
