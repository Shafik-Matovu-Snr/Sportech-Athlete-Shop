import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  ExternalLink,
  ArrowRight,
  Heart,
  HelpCircle,
  Lock,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ActiveScreen } from './AppSidebar';
import { HelpTab } from '../help/HelpCenterView';
import { SPORTS_LIST } from '../../data/initialProducts';
import { SportCategory } from '../../types';
import { siteContentService } from '../../services/siteContent';
import { useAuth } from '../../context/AuthContext';

interface AppFooterProps {
  onNavigate: (screen: ActiveScreen, helpTab?: HelpTab) => void;
  onSelectSport: (sport: SportCategory) => void;
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
}

export const AppFooter: React.FC<AppFooterProps> = ({
  onNavigate,
  onSelectSport,
  onOpenAccount,
  onOpenAdmin,
}) => {
  const { user, isAdmin } = useAuth();
  const [content, setContent] = useState(() => siteContentService.getSiteContent());

  useEffect(() => {
    const handleUpdate = () => {
      setContent(siteContentService.getSiteContent());
    };
    window.addEventListener('sportech_site_content_updated', handleUpdate);
    return () => window.removeEventListener('sportech_site_content_updated', handleUpdate);
  }, []);
  const topSports = SPORTS_LIST.slice(0, 8);

  const handleSportClick = (sportId: string) => {
    onSelectSport(sportId as SportCategory);
    onNavigate('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHelpClick = (tab: HelpTab) => {
    onNavigate('help', tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent('Hello Sportech Athlete Shop! I am inquiring about equipment and delivery in Kampala.');
    window.open(`https://wa.me/${content.contact.whatsappNumber}?text=${text}`, '_blank');
  };

  return (
    <footer className="bg-gradient-to-b from-[#1E4FE8] via-[#1A45DB] to-[#11319F] text-white border-t border-blue-400/30 text-left mt-auto shadow-2xl relative overflow-hidden">
      {/* Subtle athletic texture overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

      {/* 1. TOP VALUE BANNER */}
      <div className="border-b border-white/15 bg-white/10 backdrop-blur-sm py-8 px-4 sm:px-8 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 text-white border border-white/30 flex items-center justify-center shrink-0 shadow-sm">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Same-Day Kampala Fulfillment</h4>
              <p className="text-xs text-blue-100 mt-0.5">
                Dispatched from {content.contact.physicalAddress || content.about.facilityLocation || 'Our Kampala Dispatch Center'}.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-400/20 text-white border border-emerald-300/40 flex items-center justify-center shrink-0 shadow-sm">
              <ShieldCheck className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">100% Federation Certified Gear</h4>
              <p className="text-xs text-blue-100 mt-0.5">
                FIFA, FIBA &amp; World Athletics compliant. Direct brand imports.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 text-white border border-amber-300/40 flex items-center justify-center shrink-0 shadow-sm">
              <CreditCard className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Local Mobile Money &amp; Cash</h4>
              <p className="text-xs text-blue-100 mt-0.5">
                MTN MoMo, Airtel Money, Visa/Mastercard, or Cash on Delivery.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN 4-COLUMN FOOTER DIRECTORY */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 lg:py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          
          {/* Brand & Mission Column (2 Cols on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <BrandLogo variant="compact" onClick={() => onNavigate('home')} />
            </div>

            <p className="text-xs text-blue-100 leading-relaxed max-w-sm">
              Sportech Athlete Shop is Uganda’s premier sports equipment infrastructure, supplying authentic match gear, training hardware, and apparel to athletes, clubs, and academies across East Africa.
            </p>

            <div className="space-y-2 pt-2 text-xs text-blue-100">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-200 shrink-0 mt-0.5" />
                <span className="text-white">{content.contact.physicalAddress}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sky-200 shrink-0" />
                <a href={`tel:${content.contact.phone}`} className="text-white hover:text-sky-200 transition-colors font-medium">
                  {content.contact.phone}
                </a>
                <span className="text-blue-300">·</span>
                <a href={`tel:${content.contact.secondaryPhone}`} className="text-white hover:text-sky-200 transition-colors font-medium">
                  {content.contact.secondaryPhone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-200 shrink-0" />
                <a href={`mailto:${content.contact.supportEmail}`} className="text-white hover:text-sky-200 transition-colors font-medium">
                  {content.contact.supportEmail}
                </a>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleWhatsApp}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Dispatch Desk</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">
              Store Navigation
            </h4>
            <ul className="space-y-2 text-xs text-blue-100">
              <li>
                <button
                  onClick={() => {
                    onNavigate('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home Landing Page
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onNavigate('catalog');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  All Equipment Catalog
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onNavigate('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Sportech Shop
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onNavigate('contact');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact Us &amp; Inquiries
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onNavigate('dashboard');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Athlete Hub &amp; Orders
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onNavigate('schedule');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Delivery Schedule
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenAccount}
                  className="hover:text-white transition-colors cursor-pointer text-sky-200 font-semibold"
                >
                  Athlete Sign In / Profile
                </button>
              </li>
            </ul>
          </div>

          {/* Sports Disciplines Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">
              Sports Disciplines
            </h4>
            <ul className="space-y-2 text-xs text-blue-100">
              {topSports.map((sp) => (
                <li key={sp.id}>
                  <button
                    onClick={() => handleSportClick(sp.id)}
                    className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <span>{sp.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Help & Support Hub Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-sky-300" />
              <span>Help &amp; Policies</span>
            </h4>
            <ul className="space-y-2 text-xs text-blue-100">
              <li>
                <button
                  onClick={() => handleHelpClick('order')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Place an Order
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleHelpClick('payment')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Payment Options (MoMo)
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleHelpClick('track')}
                  className="hover:text-white transition-colors cursor-pointer text-sky-200 font-semibold"
                >
                  Track Your Order
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleHelpClick('returns')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Return &amp; Refund Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleHelpClick('warranty')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Product Warranty
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleHelpClick('faqs')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Frequently Asked Questions
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleHelpClick('live_help')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Live Athlete Help Desk
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleHelpClick('whatsapp')}
                  className="hover:text-white transition-colors cursor-pointer text-emerald-300 font-medium"
                >
                  WhatsApp Support
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleHelpClick('message')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Send a Message / Quote
                </button>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* 3. BOTTOM COPYRIGHT & TRUST BAR */}
      <div className="border-t border-white/15 bg-[#0C2270]/90 px-4 sm:px-8 py-5 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-white font-medium">© {new Date().getFullYear()} Sportech Athlete Shop Uganda.</span>
            <span>All rights reserved.</span>
            <span className="hidden sm:inline text-blue-400">·</span>
            <span className="text-blue-100">{content.contact.city ? `${content.contact.city}, ${content.contact.country}` : 'Uganda Hub'}</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[11px] text-blue-100 font-medium">Accepted: MTN MoMo · Airtel Money · Visa · Cash</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
