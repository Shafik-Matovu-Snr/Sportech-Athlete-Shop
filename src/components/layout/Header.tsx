import React from 'react';
import { ShoppingBag, User, ShieldCheck, Search, Trophy, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { SportCategory } from '../../types';
import { SPORTS_LIST } from '../../data/initialProducts';

interface HeaderProps {
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
  onSelectSport: (sport: SportCategory | null) => void;
  activeSport: SportCategory | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAccount,
  onOpenAdmin,
  onSelectSport,
  activeSport,
  searchQuery,
  setSearchQuery,
}) => {
  const { totalItems, setIsCartOpen } = useCart();
  const { user, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white/98 backdrop-blur-md text-[#111111] border-b border-slate-200/90 shadow-2xs">
      {/* Top Academic & Athletic Hub Announcement Strip */}
      <div className="bg-[#F8FAFC] border-b border-slate-200/80 py-1.5 px-4 text-center text-xs text-slate-600 font-medium">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#245BFF] flex items-center gap-1 uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5" />
              <span>Sportech Academy &amp; Athlete Hub</span>
            </span>
            <span className="hidden md:inline text-slate-300">·</span>
            <span className="hidden md:inline text-slate-500">
              Lugogo Sports Complex &amp; National Training Grounds
            </span>
          </div>

          <div className="flex items-center gap-3 text-slate-500 font-medium">
            <span className="hidden sm:inline">Kampala &amp; Upcountry Express Courier</span>
            <span className="text-slate-300">·</span>
            <span className="text-[#16803C] font-semibold">UGX Live Catalog</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar (Strict 3-Zone Contract) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Distinctive Brand Mark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => onSelectSport(null)}
            className="text-left group cursor-pointer focus-ring rounded-lg flex items-center gap-2.5"
          >
            <div className="w-9 h-9 rounded-lg bg-[#245BFF] text-white flex items-center justify-center font-black text-lg italic tracking-tight shadow-xs transition-transform group-hover:scale-102">
              S
            </div>
            <div>
              <span className="font-sans text-base sm:text-lg font-black tracking-tight text-[#111111] group-hover:text-[#245BFF] transition-colors block leading-none">
                SPORTECH
              </span>
              <span className="text-[10px] tracking-wider text-[#245BFF] uppercase font-bold mt-0.5 block">
                ATHLETE SHOP
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Navigation Links for Disciplines */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold tracking-normal text-slate-600">
          <button
            onClick={() => onSelectSport(null)}
            className={`transition-colors hover:text-[#245BFF] cursor-pointer py-1 relative ${
              activeSport === null
                ? 'text-[#245BFF] font-bold'
                : 'text-slate-600 hover:text-[#111111]'
            }`}
          >
            <span>All Disciplines</span>
            {activeSport === null && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#245BFF] rounded-full" />
            )}
          </button>

          {SPORTS_LIST.slice(0, 6).map((sp) => {
            const isActive = activeSport === sp.id;
            return (
              <button
                key={sp.id}
                onClick={() => onSelectSport(sp.id)}
                className={`transition-colors hover:text-[#245BFF] cursor-pointer py-1 relative flex items-center gap-1.5 ${
                  isActive
                    ? 'text-[#245BFF] font-bold'
                    : 'text-slate-600 hover:text-[#111111]'
                }`}
              >
                <span>{sp.icon}</span>
                <span>{sp.name.split('/')[0].trim()}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#245BFF] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Interactive Affordances (Search, Admin Portal, Account, Cart) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Quick Search */}
          <div className="relative hidden md:block w-48 lg:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search gear, boots..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F8FAFC] text-xs text-[#111111] placeholder:text-slate-400 pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 focus:bg-white focus:border-[#245BFF] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
            />
          </div>

          {/* Admin Command Portal */}
          {isAdmin && (
            <button
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#245BFF] bg-[#EEF3FF] border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
              title="Open Admin Product & Order Manager"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#245BFF]" />
              <span className="hidden sm:inline">Admin Portal</span>
            </button>
          )}

          {/* User Account / Student Profile */}
          <button
            onClick={onOpenAccount}
            className="flex items-center gap-1.5 px-3 py-1.5 text-slate-700 hover:text-[#111111] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer text-xs font-semibold"
            title={user ? user.email || 'Athlete Profile' : 'Sign In'}
          >
            <User className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">
              {user ? (user.displayName ? user.displayName.split(' ')[0] : 'Account') : 'Sign In'}
            </span>
          </button>

          {/* Shopping Bag Trigger in Vivid Blue (#245BFF) */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center gap-2 px-3.5 py-1.5 btn-vivid-blue rounded-lg cursor-pointer text-xs font-bold tracking-wide"
            aria-label="View Shopping Bag"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums font-bold">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Horizontal Disciplines Scrollbar */}
      <div className="flex lg:hidden overflow-x-auto px-4 py-2 bg-[#F8FAFC] border-t border-slate-200/80 gap-2 text-xs font-semibold scrollbar-none">
        <button
          onClick={() => onSelectSport(null)}
          className={`px-3 py-1.5 rounded-lg whitespace-nowrap text-xs transition-colors shrink-0 ${
            activeSport === null
              ? 'bg-[#245BFF] text-white shadow-2xs font-bold'
              : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          All Disciplines
        </button>
        {SPORTS_LIST.map((sp) => {
          const isActive = activeSport === sp.id;
          return (
            <button
              key={sp.id}
              onClick={() => onSelectSport(sp.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap flex items-center gap-1 text-xs transition-colors shrink-0 ${
                isActive
                  ? 'bg-[#245BFF] text-white shadow-2xs font-bold'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              <span>{sp.icon}</span>
              <span>{sp.name.split('/')[0].trim()}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
