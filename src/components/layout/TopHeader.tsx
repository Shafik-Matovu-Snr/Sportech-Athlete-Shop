import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  Menu,
  ChevronDown,
  CreditCard,
  Truck,
  RotateCcw,
  ShieldCheck,
  HelpCircle,
  Headphones,
  MessageCircle,
  Mail,
  Home,
  Info,
  Phone,
  ExternalLink,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { UserAvatar } from './UserAvatar';
import { BrandLogo } from './BrandLogo';
import { HelpTab } from '../help/HelpCenterView';
import { ActiveScreen } from './AppSidebar';

interface TopHeaderProps {
  activeScreen: ActiveScreen;
  onNavigate: (screen: ActiveScreen, helpTab?: HelpTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenAccount: () => void;
  onToggleMobileMenu: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeScreen,
  onNavigate,
  searchQuery,
  setSearchQuery,
  onOpenAccount,
  onToggleMobileMenu,
}) => {
  const { totalItems, setIsCartOpen } = useCart();
  const { user, userProfile } = useAuth();
  const [isHelpDropdownOpen, setIsHelpDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsHelpDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleHelpItemClick = (tab: HelpTab) => {
    setIsHelpDropdownOpen(false);
    onNavigate('help', tab);
  };

  const displayName =
    userProfile?.fullName ||
    user?.displayName ||
    user?.providerData?.find((p) => Boolean(p.displayName))?.displayName ||
    (user?.email ? user.email.split('@')[0] : 'Sign In');

  const HELP_MENU_ITEMS: Array<{ id: HelpTab; title: string; subtitle: string; icon: React.ReactNode }> = [
    {
      id: 'order',
      title: 'Place an Order',
      subtitle: 'Ordering steps & sizing guide',
      icon: <ShoppingBag className="w-4 h-4 text-[#245BFF]" />,
    },
    {
      id: 'payment',
      title: 'Payment Options',
      subtitle: 'MTN MoMo, Airtel, Cash & Cards',
      icon: <CreditCard className="w-4 h-4 text-amber-500" />,
    },
    {
      id: 'track',
      title: 'Track Your Order',
      subtitle: 'Live Kampala dispatch status',
      icon: <Truck className="w-4 h-4 text-blue-600" />,
    },
    {
      id: 'returns',
      title: 'Return and Refund',
      subtitle: '7-day sizing exchange guarantee',
      icon: <RotateCcw className="w-4 h-4 text-purple-600" />,
    },
    {
      id: 'warranty',
      title: 'Warranty',
      subtitle: '100% genuine certified gear specs',
      icon: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
    },
    {
      id: 'faqs',
      title: 'FAQs',
      subtitle: 'Frequently asked athlete questions',
      icon: <HelpCircle className="w-4 h-4 text-slate-600" />,
    },
    {
      id: 'live_help',
      title: 'Live Help',
      subtitle: 'Instant online equipment support',
      icon: <Headphones className="w-4 h-4 text-[#245BFF]" />,
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      subtitle: '+256 700 888 999 direct chat',
      icon: <MessageCircle className="w-4 h-4 text-emerald-500" />,
    },
    {
      id: 'message',
      title: 'Send a Message',
      subtitle: 'Submit an inquiry or club quote',
      icon: <Mail className="w-4 h-4 text-sky-600" />,
    },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-slate-200/90 px-3 sm:px-4 lg:px-6 py-2.5 flex items-center justify-between gap-2 lg:gap-4 min-h-[58px]">
      {/* 1. LEFT SIDE: Mobile Menu Trigger + Brand Logo (Fixed shrink-0) */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-1.5 sm:p-2 text-slate-600 hover:text-[#111111] hover:bg-slate-100 rounded-lg cursor-pointer shrink-0"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand Logo in Header */}
        <div className="shrink-0 flex items-center">
          <BrandLogo variant="compact" onClick={() => onNavigate('home')} />
        </div>
      </div>

      {/* 2. CENTER SECTION: "Home", "About Us", "Contact Us" Link Tabs
          Uses flex-1 min-w-0 to fluidly adapt to screen resizing without ever overlapping the search bar */}
      <nav className="hidden md:flex items-center justify-center gap-1 lg:gap-2.5 flex-1 min-w-0 px-1 sm:px-2">
        {/* Home Link */}
        <button
          onClick={() => onNavigate('home')}
          className={`px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeScreen === 'home'
              ? 'text-[#245BFF] bg-[#EEF3FF] shadow-2xs font-black'
              : 'text-slate-700 hover:text-black hover:bg-slate-100'
          }`}
        >
          <Home className="w-3.5 h-3.5 shrink-0" />
          <span>Home</span>
        </button>

        {/* About Us Link */}
        <button
          onClick={() => onNavigate('about')}
          className={`px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeScreen === 'about'
              ? 'text-[#245BFF] bg-[#EEF3FF] shadow-2xs font-black'
              : 'text-slate-700 hover:text-black hover:bg-slate-100'
          }`}
        >
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>About Us</span>
        </button>

        {/* Contact Us Link */}
        <button
          onClick={() => onNavigate('contact')}
          className={`px-2.5 lg:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeScreen === 'contact'
              ? 'text-[#245BFF] bg-[#EEF3FF] shadow-2xs font-black'
              : 'text-slate-700 hover:text-black hover:bg-slate-100'
          }`}
        >
          <Phone className="w-3.5 h-3.5 shrink-0" />
          <span>Contact Us</span>
        </button>
      </nav>

      {/* 3. RIGHT SIDE: Search Bar -> Shopping Bag -> Sign In / Avatar -> "Help" Tab Button */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 ml-auto justify-end">
        {/* a. Adaptive Responsive Search Bar (Scales gracefully when leaving full screen) */}
        <div className="relative w-28 sm:w-36 md:w-40 lg:w-52 xl:w-64 focus-within:w-44 sm:focus-within:w-56 lg:focus-within:w-64 transition-all duration-200">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search gear..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F8FAFC] text-xs text-[#111111] placeholder:text-slate-400 pl-7 sm:pl-8.5 pr-2.5 py-1.5 sm:py-2 rounded-full border border-slate-200 focus:bg-white focus:border-[#245BFF] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all shadow-2xs"
          />
        </div>

        {/* b. Shopping Bag Trigger */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative p-2 rounded-full bg-[#F8FAFC] border border-slate-200 hover:border-slate-300 hover:bg-[#EEF3FF] text-slate-700 hover:text-[#245BFF] transition-all cursor-pointer shadow-2xs shrink-0"
          aria-label="View Shopping Bag"
        >
          <ShoppingBag className="w-4 h-4" />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#245BFF] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center tabular-nums shadow-xs">
              {totalItems}
            </span>
          )}
        </button>

        {/* c. Dynamic User Avatar / Sign In: Adapts dynamically to user name length */}
        <button
          onClick={onOpenAccount}
          className="flex items-center gap-1.5 sm:gap-2 py-1 px-1.5 sm:px-3 rounded-full bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 hover:border-slate-300 transition-all cursor-pointer group shrink-0"
          title={user ? (user.displayName || user.email || 'Athlete Profile') : 'Sign In to Sportech'}
        >
          <UserAvatar size="md" showName={false} />
          <span className="text-xs font-bold text-slate-800 whitespace-nowrap hidden sm:inline transition-all">
            {user ? displayName : 'Sign In'}
          </span>
        </button>

        {/* d. "Help" Tab Button - POSITIONED ON THE RIGHT AFTER SIGN IN */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            onClick={() => setIsHelpDropdownOpen(!isHelpDropdownOpen)}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${
              activeScreen === 'help' || isHelpDropdownOpen
                ? 'text-[#245BFF] bg-[#EEF3FF] border-blue-200 shadow-2xs font-black'
                : 'text-slate-700 bg-[#F8FAFC] border-slate-200 hover:text-black hover:bg-slate-100'
            }`}
            aria-expanded={isHelpDropdownOpen}
            title="Help, Order Tracking, Payment Options & WhatsApp"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#245BFF] shrink-0" />
            <span className="hidden sm:inline">Help</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 text-slate-500 shrink-0 ${
                isHelpDropdownOpen ? 'rotate-180 text-[#245BFF]' : ''
              }`}
            />
          </button>

          {/* Help Dropdown Menu - Aligned to the RIGHT so it opens inwards and never overflows */}
          {isHelpDropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
            >
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Sportech Athlete Help Center
                </span>
                <span className="text-[10px] font-bold bg-[#EEF3FF] text-[#245BFF] px-2 py-0.5 rounded">
                  Kampala Hub
                </span>
              </div>

              <div className="grid grid-cols-1 divide-y divide-slate-100/80 max-h-[460px] overflow-y-auto">
                {HELP_MENU_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleHelpItemClick(item.id)}
                    className="w-full px-4 py-2.5 flex items-start gap-3 hover:bg-[#F8FAFC] transition-colors text-left cursor-pointer group"
                  >
                    <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-white group-hover:shadow-2xs border border-slate-100 transition-all shrink-0 mt-0.5">
                      {item.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 group-hover:text-[#245BFF] transition-colors flex items-center gap-1.5">
                        <span>{item.title}</span>
                        {item.id === 'whatsapp' && (
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                            Fastest
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="p-3 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 text-[11px]">Need urgent phone support?</span>
                <a
                  href="tel:+256700888999"
                  className="text-[#245BFF] hover:underline font-bold text-[11px]"
                >
                  +256 700 888 999
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
