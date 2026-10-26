import React, { useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  CalendarDays,
  BarChart3,
  Settings,
  LogOut,
  User,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Filter,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SportCategory } from '../../types';
import { SPORTS_LIST } from '../../data/initialProducts';
import { BrandLogo } from './BrandLogo';
import { UserAvatar } from './UserAvatar';
import { SportIcon, getSportDisplayName } from '../common/SportIcon';
import { Home, Info, Phone, HelpCircle } from 'lucide-react';

export type ActiveScreen =
  | 'home'
  | 'dashboard'
  | 'catalog'
  | 'schedule'
  | 'admin'
  | 'about'
  | 'contact'
  | 'help';

interface AppSidebarProps {
  activeScreen: ActiveScreen;
  selectedSport: SportCategory | null;
  onSelectSport: (sport: SportCategory | null) => void;
  onNavigate: (screen: ActiveScreen) => void;
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
  onOpenUserOrders?: () => void;
  onOpenAdminOrders?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  activeScreen,
  selectedSport,
  onSelectSport,
  onNavigate,
  onOpenAccount,
  onOpenAdmin,
  onOpenUserOrders,
  onOpenAdminOrders,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const { user, isAdmin, logout } = useAuth();
  const [isEquipmentsOpen, setIsEquipmentsOpen] = useState(false);

  const handleNavigateScreen = (screen: ActiveScreen) => {
    onNavigate(screen);
    if (onCloseMobile) onCloseMobile();
  };

  const handleSelectDiscipline = (sport: SportCategory | null) => {
    onSelectSport(sport);
    onNavigate('catalog');
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#FFFFFF] border-r border-slate-200/90 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Logo Brand Header: Decreased size with circular border in logo colors */}
          <div className="p-3.5 sm:p-4 border-b border-slate-100 flex items-center justify-between bg-white">
            <BrandLogo
              variant="sidebar"
              onClick={() => handleNavigateScreen('home')}
            />
          </div>

          {/* Primary Navigation Links */}
          <nav className="p-3 space-y-1 flex-1 overflow-y-auto scrollbar-thin">
            {/* 0. Home Page Tab */}
            <button
              onClick={() => handleNavigateScreen('home')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeScreen === 'home'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-[#F8FAFC]'
              }`}
            >
              <Home
                className={`w-4 h-4 ${
                  activeScreen === 'home' ? 'text-[#245BFF]' : 'text-slate-400'
                }`}
              />
              <span>Home</span>
            </button>

            {/* 1. Athlete Dashboard Tab */}
            <button
              onClick={() => handleNavigateScreen('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeScreen === 'dashboard'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-[#F8FAFC]'
              }`}
            >
              <LayoutDashboard
                className={`w-4 h-4 ${
                  activeScreen === 'dashboard' ? 'text-[#245BFF]' : 'text-slate-400'
                }`}
              />
              <span>Athlete Hub</span>
            </button>

            {/* 2. Select Sport (Expandable Accordion Tab) */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setIsEquipmentsOpen(!isEquipmentsOpen)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeScreen === 'catalog'
                    ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-2xs'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-[#F8FAFC]'
                }`}
                aria-expanded={isEquipmentsOpen}
                title="Click to expand or collapse sports disciplines"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Compass
                    className={`w-4 h-4 shrink-0 ${
                      activeScreen === 'catalog' ? 'text-[#245BFF]' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">Select Sport</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {selectedSport && (
                    <span className="w-2 h-2 rounded-full bg-[#245BFF]" />
                  )}
                  <span className="text-slate-400 hover:text-[#245BFF]">
                    {isEquipmentsOpen ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </span>
                </div>
              </button>

              {/* Nested Sports Disciplines List (expanded under Select Sport) */}
              {isEquipmentsOpen && (
                <div className="pl-3 pr-1 py-1 space-y-1 border-l-2 border-blue-100 ml-4 animate-in fade-in duration-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Filter className="w-2.5 h-2.5" />
                      <span>Disciplines</span>
                    </span>
                    {selectedSport && (
                      <button
                        onClick={() => handleSelectDiscipline(null)}
                        className="text-[#245BFF] hover:underline normal-case font-semibold text-[11px]"
                      >
                        Reset All
                      </button>
                    )}
                  </div>

                  {/* All Equipments option (first item under select sport list) */}
                  <button
                    onClick={() => handleSelectDiscipline(null)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-all cursor-pointer text-left group ${
                      activeScreen === 'catalog' && selectedSport === null
                        ? 'bg-[#245BFF] text-white font-bold shadow-xs'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/80'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                          activeScreen === 'catalog' && selectedSport === null
                            ? 'bg-white/20 text-white'
                            : 'bg-blue-50 text-[#245BFF] group-hover:bg-blue-100'
                        }`}
                      >
                        <SportIcon sportId="all" size="xs" />
                      </span>
                      <span className="font-semibold truncate">All Equipments</span>
                    </span>
                  </button>

                  {/* Individual Sport Disciplines with professional SVG icons */}
                  {SPORTS_LIST.map((sp) => {
                    const isSelected = activeScreen === 'catalog' && selectedSport === sp.id;
                    const displayName = getSportDisplayName(sp.id);

                    return (
                      <button
                        key={sp.id}
                        onClick={() => handleSelectDiscipline(sp.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-all cursor-pointer text-left group ${
                          isSelected
                            ? 'bg-[#245BFF] text-white font-bold shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                        }`}
                        title={sp.description}
                      >
                        <span className="flex items-center gap-2.5 truncate min-w-0">
                          <span
                            className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-[#245BFF]'
                            }`}
                          >
                            <SportIcon sportId={sp.id} size="xs" />
                          </span>
                          <span className="truncate font-medium">{displayName}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. Schedule & Orders Tab */}
            <button
              onClick={() => handleNavigateScreen('schedule')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeScreen === 'schedule'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-[#F8FAFC]'
              }`}
            >
              <CalendarDays
                className={`w-4 h-4 ${
                  activeScreen === 'schedule' ? 'text-[#245BFF]' : 'text-slate-400'
                }`}
              />
              <span>Schedule &amp; Calendar</span>
            </button>

            {/* 4. My Orders (Athlete Direct Tracking) */}
            <button
              type="button"
              onClick={() => {
                if (onOpenUserOrders) {
                  onOpenUserOrders();
                } else {
                  onOpenAccount();
                }
                if (onCloseMobile) onCloseMobile();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-[#F8FAFC] transition-all cursor-pointer group"
              title="View my personal orders, tracking, and collection slips"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-slate-400 group-hover:text-[#245BFF] transition-colors" />
                <span>My Orders</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-blue-50 text-[#245BFF] border border-blue-100">
                User
              </span>
            </button>

            {/* 5. Customer Orders (Admin Order Management) */}
            <button
              type="button"
              onClick={() => {
                if (onOpenAdminOrders) {
                  onOpenAdminOrders();
                } else {
                  onOpenAdmin();
                }
                if (onCloseMobile) onCloseMobile();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-[#F8FAFC] transition-all cursor-pointer group"
              title="View all incoming customer orders, verify MoMo payments, and update dispatch"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-amber-500 group-hover:text-amber-600 transition-colors" />
                <span>Customer Orders</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                Admin
              </span>
            </button>

            {/* Separator */}
            <div className="pt-2 pb-1">
              <div className="h-px bg-slate-100" />
              <div className="px-3 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Information &amp; Help
              </div>
            </div>

            {/* About Us */}
            <button
              onClick={() => handleNavigateScreen('about')}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeScreen === 'about'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-[#F8FAFC]'
              }`}
            >
              <Info className={`w-4 h-4 ${activeScreen === 'about' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
              <span>About Us</span>
            </button>

            {/* Contact Us */}
            <button
              onClick={() => handleNavigateScreen('contact')}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeScreen === 'contact'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-[#F8FAFC]'
              }`}
            >
              <Phone className={`w-4 h-4 ${activeScreen === 'contact' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
              <span>Contact Us</span>
            </button>

            {/* Help Hub */}
            <button
              onClick={() => handleNavigateScreen('help')}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeScreen === 'help'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-[#F8FAFC]'
              }`}
            >
              <HelpCircle className={`w-4 h-4 ${activeScreen === 'help' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
              <span>Help Center</span>
            </button>
          </nav>
        </div>

        {/* Bottom Section: Dynamic User Profile & Controls */}
        <div className="p-3 border-t border-slate-100 space-y-1.5 bg-white">
          {/* Athlete Profile Card */}
          <div
            onClick={() => {
              onOpenAccount();
              if (onCloseMobile) onCloseMobile();
            }}
            className="p-2 rounded-xl bg-white border border-slate-200/80 hover:border-[#245BFF] transition-colors cursor-pointer shadow-2xs"
          >
            <UserAvatar size="sm" showName={true} />
          </div>

          <button
            onClick={() => {
              onOpenAccount();
              if (onCloseMobile) onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            <span>Profile &amp; Settings</span>
          </button>

          {user ? (
            <button
              onClick={() => {
                logout();
                if (onCloseMobile) onCloseMobile();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-[#D92D20] hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#D92D20]" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={() => {
                onOpenAccount();
                if (onCloseMobile) onCloseMobile();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#245BFF] bg-[#EEF3FF] hover:bg-blue-100 transition-colors cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-[#245BFF]" />
              <span>Sign In</span>
            </button>
          )}

        </div>
      </aside>
    </>
  );
};
