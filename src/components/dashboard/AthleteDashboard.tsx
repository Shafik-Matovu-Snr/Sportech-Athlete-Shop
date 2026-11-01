import React from 'react';
import {
  Trophy,
  Flame,
  FileText,
  CheckCircle2,
  ChevronRight,
  Plus,
  Compass,
  ArrowRight,
  ShoppingBag,
  Zap,
  Shield,
  Truck,
} from 'lucide-react';
import { Product, SportCategory } from '../../types';
import { formatUGX } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

interface AthleteDashboardProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onNavigateToCatalog: (sport?: SportCategory) => void;
  onOpenAddProduct: () => void;
  onNavigateToSchedule: () => void;
}

export const AthleteDashboard: React.FC<AthleteDashboardProps> = ({
  products,
  onSelectProduct,
  onNavigateToCatalog,
  onOpenAddProduct,
  onNavigateToSchedule,
}) => {
  const { user, userProfile, isAdmin } = useAuth();
  const { addToCart } = useCart();

  const athleteName = user?.displayName
    ? user.displayName.split(' ')[0]
    : userProfile?.fullName
    ? userProfile.fullName.split(' ')[0]
    : user?.email
    ? user.email.split('@')[0]
    : 'Athlete';

  // Highlight products for the "My Courses" / "Featured Equipment" cards
  const featuredGear = products.slice(0, 2);

  // Relevant resources
  const resourceGear = products.slice(2, 5);

  const daysOfWeek = [
    { label: 'SU', date: '23' },
    { label: 'MO', date: '24' },
    { label: 'TU', date: '25' },
    { label: 'WE', date: '26', isToday: true },
    { label: 'TH', date: '27' },
    { label: 'FR', date: '28' },
    { label: 'SA', date: '29' },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 xl:p-10 space-y-8 max-w-[1600px] mx-auto font-gavency">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ======================================================== */}
        {/* LEFT / CENTER COLUMN (Matches Left Side of Screenshot)   */}
        {/* ======================================================== */}
        <div className="lg:col-span-8 space-y-8">
          {/* Hero Welcome Banner (Matching Orange Hero in screenshot, styled in Vivid Blue / Slate) */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#245BFF] via-[#1A4AE6] to-[#0B1E4D] p-6 sm:p-10 text-white shadow-md">
            {/* Background geometric accents */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-8 space-y-2.5">
                <h1 className="font-galgo text-xl sm:text-2xl md:text-3xl font-black tracking-tight uppercase text-white leading-tight">
                  Hi, {athleteName}!
                </h1>
                <p className="font-gavency text-blue-100 text-xs sm:text-sm lg:text-base font-medium leading-relaxed max-w-md">
                  Welcome back! Let's gear up for high performance today. Pro matchday equipment, conditioning kits, and travel gear await.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => onNavigateToCatalog()}
                    className="px-5 py-2.5 bg-white text-[#245BFF] hover:bg-blue-50 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-sm inline-flex items-center gap-2"
                  >
                    <span>Explore All Gear</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={onNavigateToSchedule}
                    className="px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Kampala Dispatch Schedule
                  </button>
                </div>
              </div>

              {/* Rocket / Athletic Icon graphic on right side of hero (matching rocket in screenshot) */}
              <div className="sm:col-span-4 flex justify-center sm:justify-end">
                <div className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center">
                  <div className="absolute inset-0 bg-white/10 rounded-full animate-pulse" />
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/20 backdrop-blur-xs border border-white/30 flex items-center justify-center shadow-inner">
                    <Trophy className="w-12 h-12 sm:w-14 sm:h-14 text-white drop-shadow-md" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 text-2xl">⚡</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 1: "Featured Equipment" (Matching "My Courses" in screenshot) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-casta text-base sm:text-lg md:text-xl font-bold text-[#111111]">
                Featured Equipment
              </h2>
              <button
                onClick={() => onNavigateToCatalog()}
                className="text-xs font-semibold text-[#245BFF] hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>View all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3-Card Row: 2 Equipment Cards + 1 "+ Add New Equipment" Card (Exact screenshot layout) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredGear.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => onSelectProduct(prod)}
                  className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col justify-between hover:border-[#245BFF] hover:shadow-sm transition-all duration-200 cursor-pointer group"
                >
                  {/* Visual Asset Container */}
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F8FAFC] mb-3.5 border border-slate-100 flex items-center justify-center">
                    {prod.imageUrl ? (
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <ShoppingBag className="w-8 h-8 text-slate-400" />
                    )}
                    <div className="absolute top-2 left-2 bg-white/95 px-2 py-0.5 rounded text-[10px] font-bold text-slate-700 uppercase tracking-wider shadow-2xs">
                      {(prod.sportName || prod.sport || 'Gear').split('/')[0]}
                    </div>
                  </div>

                  {/* Title & Level Info */}
                  <div className="space-y-1">
                    <h3 className="font-casta font-bold text-[#111111] text-sm sm:text-base group-hover:text-[#245BFF] transition-colors line-clamp-1">
                      {prod.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium">
                      Specialization: {prod.segmentName}
                    </p>
                  </div>

                  {/* Stock / Completion Progress Bar (matching green/grey progress bar in screenshot) */}
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#245BFF] h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, (prod.stockQuantity / 25) * 100)}%`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <span className="text-[#111111] font-semibold">
                        In Stock: {prod.stockQuantity} pairs
                      </span>
                      <span className="text-[#245BFF] font-bold tabular-nums">
                        {formatUGX(prod.price)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Card 3: "+ Add New Equipment" (Dashed card matching "+ Add New Course" in screenshot!) */}
              <div
                onClick={onOpenAddProduct}
                className="bg-[#F8FAFC]/80 rounded-2xl border-2 border-dashed border-slate-200 hover:border-[#245BFF] hover:bg-[#EEF3FF]/40 p-6 flex flex-col items-center justify-center text-center transition-all cursor-pointer group min-h-[260px]"
              >
                <div className="w-14 h-14 rounded-full bg-white border border-slate-200 group-hover:border-[#245BFF] group-hover:bg-[#245BFF] text-[#245BFF] group-hover:text-white flex items-center justify-center transition-all shadow-2xs mb-3">
                  <Plus className="w-6 h-6 transition-transform group-hover:scale-110" />
                </div>
                <h3 className="font-bold text-sm text-[#111111] group-hover:text-[#245BFF] transition-colors">
                  {isAdmin ? 'Add New Equipment' : 'Request Equipment'}
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-[180px]">
                  {isAdmin
                    ? 'Create new product entry, set SKU, stock & pricing'
                    : 'Submit custom gear request to academy equipment desk'}
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: "Relevant Equipment & Resources" (Matching "Relevant Resources" in screenshot) */}
          <div className="space-y-4">
            <h2 className="font-casta text-base sm:text-lg md:text-xl font-bold text-[#111111]">
              Relevant Resources &amp; Gear
            </h2>

            {resourceGear.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white border border-slate-200/90 text-center space-y-2">
                <p className="text-xs font-bold text-slate-800">Additional Resources &amp; Equipment</p>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  Stocked sports equipment and training gear added by the administrator will automatically appear here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {resourceGear.map((prod) => (
                  <div
                    key={prod.id}
                    onClick={() => onSelectProduct(prod)}
                    className="bg-white rounded-2xl border border-slate-200/90 p-4 hover:border-[#245BFF] hover:shadow-sm transition-all duration-200 cursor-pointer flex flex-col justify-between group"
                  >
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F8FAFC] mb-3 border border-slate-100 flex items-center justify-center">
                      {prod.imageUrl ? (
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <ShoppingBag className="w-6 h-6 text-slate-400" />
                      )}
                      <div className="absolute top-2 right-2 bg-white/95 px-2 py-0.5 rounded text-[10px] font-bold text-[#245BFF] shadow-2xs">
                        {formatUGX(prod.price)}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-bold text-[#111111] text-xs group-hover:text-[#245BFF] transition-colors line-clamp-1">
                        {prod.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        {prod.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-mono">{prod.brand}</span>
                      <span className="text-[#245BFF] font-semibold group-hover:underline">Inspect Specs →</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* RIGHT COLUMN (Matches Right Side Widgets in Screenshot)  */}
        {/* ======================================================== */}
        <div className="lg:col-span-4 space-y-6">
          {/* Widget 1: Weekly Progress / Dispatch Schedule (Matching "Weekly Progress" in screenshot) */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="font-casta font-bold text-base text-[#111111]">
                Weekly Dispatch
              </h3>
              <span className="font-soria text-[11px] font-bold text-[#16803C] uppercase tracking-wider">Kampala Active</span>
            </div>

            {/* Days Calendar Strip */}
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {daysOfWeek.map((d, idx) => (
                <div
                  key={idx}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center transition-all ${
                    d.isToday
                      ? 'bg-[#245BFF] text-white shadow-xs font-bold'
                      : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-[10px] font-semibold uppercase">{d.label}</span>
                  <span className="font-galgo text-sm font-black tabular-nums mt-0.5">{d.date}</span>
                  {d.isToday && (
                    <span className="w-1 h-1 rounded-full bg-white mt-1" />
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 text-xs text-slate-500 border-t border-slate-100 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#245BFF]" />
                <span>Next Courier Run: 2:00 PM</span>
              </span>
              <button
                onClick={onNavigateToSchedule}
                className="text-[#245BFF] font-semibold hover:underline cursor-pointer"
              >
                Schedule →
              </button>
            </div>
          </div>

          {/* Widget 2: Recent Equipment Tasks & Orders (Matching "Recent Tasks" in screenshot) */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="font-casta font-bold text-base text-[#111111]">
                Recent Tasks &amp; Dispatches
              </h3>
              <button
                onClick={onNavigateToSchedule}
                className="text-[11px] font-semibold text-[#245BFF] hover:underline cursor-pointer"
              >
                All Orders
              </button>
            </div>

            <div className="space-y-2.5">
              {/* Task Row 1 */}
              <div
                onClick={() => onNavigateToCatalog('football')}
                className="p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FF] border border-slate-100 transition-colors flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-[#245BFF] flex items-center justify-center shrink-0">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#111111] group-hover:text-[#245BFF] transition-colors">
                      Matchday Boots Batch
                    </h4>
                    <p className="text-[11px] text-slate-400">Restocked · Kampala Central</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#245BFF] transition-transform group-hover:translate-x-0.5" />
              </div>

              {/* Task Row 2 */}
              <div
                onClick={() => onNavigateToCatalog('running')}
                className="p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FF] border border-slate-100 transition-colors flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#245BFF] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#111111] group-hover:text-[#245BFF] transition-colors">
                      Distance Carbon Racers
                    </h4>
                    <p className="text-[11px] text-slate-400">Spec Check: Passed</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#245BFF] transition-transform group-hover:translate-x-0.5" />
              </div>

              {/* Task Row 3 */}
              <div
                onClick={onNavigateToSchedule}
                className="p-3 rounded-xl bg-[#EDF7F0]/60 hover:bg-[#EDF7F0] border border-[#BBF7D0]/60 transition-colors flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#EDF7F0] text-[#16803C] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#111111] group-hover:text-[#16803C] transition-colors">
                      Express Courier Dispatched
                    </h4>
                    <p className="text-[11px] text-[#16803C] font-medium">Lugogo Center · Order En Route</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#16803C] transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </div>

          {/* Widget 3: Discipline Activity Breakdown (Matching "Activity" in screenshot) */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3.5 shadow-2xs">
            <h3 className="font-casta font-bold text-base text-[#111111]">
              Discipline Activity &amp; Demand
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between text-slate-600 mb-1 font-medium">
                  <span>Football &amp; Matchday</span>
                  <span className="font-bold text-[#111111] tabular-nums">85%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#245BFF] h-full rounded-full" style={{ width: '85%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-600 mb-1 font-medium">
                  <span>Marathon &amp; Athletics</span>
                  <span className="font-bold text-[#111111] tabular-nums">92%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#245BFF] h-full rounded-full" style={{ width: '92%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-600 mb-1 font-medium">
                  <span>Basketball &amp; Court</span>
                  <span className="font-bold text-[#111111] tabular-nums">74%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#245BFF] h-full rounded-full" style={{ width: '74%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-600 mb-1 font-medium">
                  <span>Gym &amp; Conditioning</span>
                  <span className="font-bold text-[#111111] tabular-nums">68%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#245BFF] h-full rounded-full" style={{ width: '68%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
