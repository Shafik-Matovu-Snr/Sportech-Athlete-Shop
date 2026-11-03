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
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { UserAvatar } from './UserAvatar';
import { HelpTab } from '../help/HelpCenterView';
import { ActiveScreen } from './AppSidebar';
import { siteContentService, ContactUsContent, HelpCenterContent, DEFAULT_HELP_CONTENT } from '../../services/siteContent';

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
  const [contactInfo, setContactInfo] = useState<ContactUsContent>(() => siteContentService.getSiteContent().contact);
  const [helpContent, setHelpContent] = useState<HelpCenterContent>(() => siteContentService.getSiteContent().help || DEFAULT_HELP_CONTENT);

  useEffect(() => {
    const handleContentUpdate = () => {
      const current = siteContentService.getSiteContent();
      setContactInfo(current.contact);
      setHelpContent(current.help || DEFAULT_HELP_CONTENT);
    };
    window.addEventListener('sportech_site_content_updated', handleContentUpdate);
    return () => window.removeEventListener('sportech_site_content_updated', handleContentUpdate);
  }, []);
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

  const ICON_MAP: Record<string, React.ReactNode> = {
    order: <ShoppingBag className="w-4 h-4 text-[#245BFF]" />,
    payment: <CreditCard className="w-4 h-4 text-amber-500" />,
    track: <Truck className="w-4 h-4 text-blue-600" />,
    returns: <RotateCcw className="w-4 h-4 text-purple-600" />,
    warranty: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
    faqs: <HelpCircle className="w-4 h-4 text-slate-600" />,
    live_help: <Headphones className="w-4 h-4 text-[#245BFF]" />,
    whatsapp: <MessageCircle className="w-4 h-4 text-emerald-500" />,
    message: <Mail className="w-4 h-4 text-sky-600" />,
  };

  const dynamicMenuItems = (helpContent.menuItems || DEFAULT_HELP_CONTENT.menuItems)
    .filter((it) => it.isActive !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .map((it) => ({
      id: it.id as HelpTab,
      title: it.title,
      subtitle: it.subtitle,
      badge: it.badge,
      icon: ICON_MAP[it.id] || <HelpCircle className="w-4 h-4 text-slate-600" />,
    }));

  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-slate-200/90 px-3 sm:px-4 lg:px-6 py-1.5 sm:py-2 flex items-center justify-between gap-3 min-h-[48px] sm:min-h-[52px]">
      {/* 1. LEFT SIDE: Mobile Hamburger Toggle */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 text-slate-600 hover:text-[#111111] hover:bg-slate-100 rounded-xl cursor-pointer shrink-0 transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* 2. CENTER: Nav buttons (Home, About Us, Contact Us) placed in the CENTER */}
      <nav className="hidden md:flex items-center justify-center gap-1.5 lg:gap-2.5 mx-auto">
        {/* Home Link */}
        <button
          onClick={() => onNavigate('home')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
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
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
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
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeScreen === 'contact'
              ? 'text-[#245BFF] bg-[#EEF3FF] shadow-2xs font-black'
              : 'text-slate-700 hover:text-black hover:bg-slate-100'
          }`}
        >
          <Phone className="w-3.5 h-3.5 shrink-0" />
          <span>Contact Us</span>
        </button>
      </nav>

      {/* 2. RIGHT SIDE: Search Bar -> Shopping Bag -> User Account -> Help Dropdown */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto justify-end">
        {/* a. Constrained Responsive Search Bar (Never forces buttons to overlap) */}
        <div className="relative w-32 sm:w-44 md:w-52 lg:w-60 focus-within:w-40 sm:focus-within:w-52 lg:focus-within:w-64 transition-all duration-200 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search gear..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F8FAFC] text-xs text-[#111111] placeholder:text-slate-400 pl-8.5 pr-3 py-2 rounded-full border border-slate-200 focus:bg-white focus:border-[#245BFF] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all shadow-2xs"
          />
        </div>

        {/* b. Shopping Bag Trigger */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative p-2 rounded-full bg-[#F8FAFC] border border-slate-200 hover:border-slate-300 hover:bg-[#EEF3FF] text-slate-700 hover:text-[#245BFF] transition-all cursor-pointer shadow-2xs shrink-0"
          aria-label="View Shopping Bag"
          title="Shopping Bag"
        >
          <ShoppingBag className="w-4 h-4" />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#245BFF] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center tabular-nums shadow-xs">
              {totalItems}
            </span>
          )}
        </button>

        {/* c. User Avatar / Sign In Button with Truncation to Prevent Overlapping */}
        <button
          onClick={onOpenAccount}
          className="flex items-center gap-2 py-1 px-2 sm:px-3 rounded-full bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 hover:border-slate-300 transition-all cursor-pointer group shrink-0"
          title={user ? (user.displayName || user.email || 'Athlete Profile') : 'Sign In to Sportech'}
        >
          <UserAvatar size="sm" showName={false} />
          <span className="font-gavency text-xs font-bold text-slate-800 whitespace-nowrap hidden sm:inline max-w-[90px] md:max-w-[120px] truncate transition-all">
            {user ? displayName : 'Sign In'}
          </span>
        </button>

        {/* d. Help Center Dropdown Button */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            onClick={() => setIsHelpDropdownOpen(!isHelpDropdownOpen)}
            className={`font-gavency px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border shrink-0 ${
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

          {/* Help Dropdown Menu */}
          {isHelpDropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
            >
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="font-soria text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Sportech Athlete Help Center
                </span>
                <span className="font-soria text-[10px] font-bold bg-[#EEF3FF] text-[#245BFF] px-2 py-0.5 rounded">
                  Kampala Hub
                </span>
              </div>

              <div className="grid grid-cols-1 divide-y divide-slate-100/80 max-h-[460px] overflow-y-auto">
                {dynamicMenuItems.map((item) => (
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
                        {item.badge && (
                          <span className="text-[10px] bg-blue-100 text-[#245BFF] font-bold px-1.5 py-0.2 rounded-full">
                            {item.badge}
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
                  href={`tel:${(contactInfo.phone || '').replace(/[^0-9+]/g, '')}`}
                  className="text-[#245BFF] hover:underline font-bold text-[11px]"
                >
                  {contactInfo.phone || 'Contact Support'}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
