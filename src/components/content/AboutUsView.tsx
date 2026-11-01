import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Target,
  Eye,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  Users,
  Award,
  Sparkles,
  Edit3,
  Phone,
  Mail,
  ArrowRight,
  Clock,
  Zap,
  Shield,
  Activity,
  Compass,
} from 'lucide-react';
import { siteContentService, AboutUsContent } from '../../services/siteContent';
import { useAuth } from '../../context/AuthContext';
import { SPORTS_LIST } from '../../data/initialProducts';
import { SportIcon } from '../common/SportIcon';

interface AboutUsViewProps {
  onNavigateToCatalog: () => void;
  onNavigateToContact: () => void;
  onOpenAdmin?: () => void;
}

export const AboutUsView: React.FC<AboutUsViewProps> = ({
  onNavigateToCatalog,
  onNavigateToContact,
  onOpenAdmin,
}) => {
  const { user, isAdmin } = useAuth();
  const [content, setContent] = useState<AboutUsContent>(() => siteContentService.getSiteContent().about);

  useEffect(() => {
    const handleUpdate = () => {
      setContent(siteContentService.getSiteContent().about);
    };
    window.addEventListener('sportech_site_content_updated', handleUpdate);
    siteContentService.syncFromFirestore().then((c) => {
      if (c && c.about) setContent(c.about);
    }).catch(() => {});
    return () => window.removeEventListener('sportech_site_content_updated', handleUpdate);
  }, []);

  const previewSports = SPORTS_LIST.slice(0, 6);

  const heroTitle = content?.heroTitle || 'Equipping Uganda’s Athletes. Elevating East African Performance.';
  const heroSubtitle = content?.heroSubtitle || 'Direct access to certified sports gear, competition equipment, and athletic apparel engineered for excellence on and off the field.';
  const story = content?.story || 'Sportech Athlete Shop was founded in Kampala to solve a fundamental challenge faced by Ugandan athletes, academies, and coaches: accessing authentic, performance-grade sports equipment without prohibitive import delays or counterfeit risks.';
  const mission = content?.mission || 'To empower athletes and sports institutions across Uganda and East Africa with authentic equipment, transparent pricing, and rapid local fulfillment.';
  const vision = content?.vision || 'To be the most trusted athletic supply infrastructure in East Africa, powering talent from grassroots discovery to international podiums.';
  const facilityLocation = content?.facilityLocation || '';
  const facilityDescription = content?.facilityDescription || 'Showroom, equipment testing bay, and rapid dispatch center located in the heart of Uganda’s sports district.';
  const stats = content?.stats || {
    disciplines: '12+ Disciplines',
    athletesEquipped: '8,500+ Athletes',
    fulfillmentRate: '99.4% On-Time',
    genuineGuarantee: '100% Certified',
  };
  const pillars = content?.pillars || [
    {
      title: 'Certified Authentic Gear',
      description: 'Every ball, spike, boot, and timer is sourced through verified brand channels and tested against international federation specs.',
    },
    {
      title: 'Same-Day Kampala Fulfillment',
      description: 'Centralized warehouse at Lugogo enables 2–4 hour delivery in Kampala and next-day express logistics for upcountry sports hubs.',
    },
    {
      title: 'Flexible Local Payments',
      description: 'Order seamlessly using MTN Mobile Money, Airtel Money, Visa/Mastercard, or Cash on Pickup at our showroom.',
    },
    {
      title: 'Academy & Institutional Support',
      description: 'Specialized bulk packages, custom sizing, and seasonal equipment reserves for schools, federations, and sports clubs.',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-12 animate-in fade-in duration-300">
      {/* 1. TOP HERO BANNER - High-impact showcase on warm white matching Home */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 lg:p-12 relative overflow-hidden shadow-sm border border-stone-200/90 text-slate-900">
        {/* Subtle geometric dot matrix overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#245BFF_1.2px,transparent_1.2px)] [background-size:24px_24px] opacity-[0.08] pointer-events-none" />
        
        {/* Ambient atmospheric glowing orbs */}
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-gradient-to-br from-[#245BFF]/15 to-sky-300/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-gradient-to-tr from-amber-200/20 to-blue-200/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Column: Rich visual hierarchy */}
          <div className="lg:col-span-7 space-y-5 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3FF] text-[#245BFF] border border-blue-200/80 text-xs font-bold uppercase tracking-wider shadow-2xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#245BFF] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#245BFF]" />
                </span>
                <span>About Sportech Athlete Shop</span>
              </span>

              {user && isAdmin && (
                <button
                  onClick={onOpenAdmin}
                  className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-xs font-bold flex items-center gap-1 hover:bg-amber-100 transition-all cursor-pointer shadow-2xs"
                  title="Edit this text in Admin Panel"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-700" />
                  <span>Edit in Admin</span>
                </button>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight leading-tight text-slate-900">
              {heroTitle.includes('.') ? (
                <>
                  <span>{heroTitle.split('.')[0]}.</span>
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#245BFF] via-blue-600 to-[#1238C7]">
                    {heroTitle.split('.').slice(1).join('.').trim()}
                  </span>
                </>
              ) : (
                heroTitle
              )}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-xl">
              {heroSubtitle}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={onNavigateToCatalog}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#245BFF] to-[#1A4AE6] hover:from-[#1A4AE6] hover:to-[#133BC7] text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-md shadow-blue-500/25 hover:shadow-lg hover:shadow-blue-500/40 hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer group"
              >
                <span>Explore Equipment Range</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={onNavigateToContact}
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-stone-50 text-slate-800 border border-stone-300 hover:border-stone-400 font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-2xs cursor-pointer hover:-translate-y-0.5"
              >
                Get in Touch
              </button>
            </div>

            {/* Quick Location & Federation Badge */}
            <div className="pt-4 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-500 font-medium">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#245BFF]" />
                <span>Lugogo Sports Complex, Kampala</span>
              </div>
              <span className="text-slate-300">·</span>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-semibold">Federation Compliant</span>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Athletic Hub & Credentials Showcase Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#FAF8F5] border border-slate-200/90 rounded-2xl p-5 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#245BFF] via-blue-400 to-[#1238C7]" />

              {/* Card Title & Live Hub Status */}
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    HQ &amp; Equipment Testing Bay
                  </span>
                </div>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                  Verified Hub
                </span>
              </div>

              {/* Center Athlete Crest & Quality Assurance Emblem */}
              <div className="my-4 p-4 rounded-xl bg-white border border-slate-200/80 flex items-center gap-4 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#245BFF] to-blue-700 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                  <Award className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                    Official Athlete Standards
                  </div>
                  <div className="text-[11px] text-slate-600 leading-snug mt-0.5">
                    100% genuine federation match balls, athletics track spikes, and competition gear.
                  </div>
                </div>
              </div>

              {/* Interactive Disciplines Preview Matrix */}
              <div className="space-y-2 text-left">
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                  <span>Equipping 12+ Key Disciplines</span>
                  <span className="text-[#245BFF] font-bold">Lugogo Ready</span>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {previewSports.map((sport) => (
                    <button
                      key={sport.id}
                      onClick={onNavigateToCatalog}
                      title={`Explore ${sport.name}`}
                      className="p-2 rounded-lg bg-white hover:bg-[#245BFF] hover:text-white border border-slate-200 hover:border-blue-400 transition-all flex items-center justify-center cursor-pointer shadow-2xs group/icon"
                    >
                      <SportIcon sportId={sport.id} size="sm" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Specs Ticker */}
              <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600 text-[11px] flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#245BFF]" />
                  <span>Kampala Dispatch in 2–4h</span>
                </span>
                <button
                  onClick={onNavigateToContact}
                  className="text-[#245BFF] hover:text-blue-700 font-bold text-[11px] uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer group/visit"
                >
                  <span>Visit Bay</span>
                  <ArrowRight className="w-3 h-3 group-hover/visit:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 2. METRICS ROW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="group bg-white hover:bg-slate-50/80 p-5 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md hover:-translate-y-1 transition-all duration-200 relative overflow-hidden text-left">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#245BFF] to-blue-400" />
          <div className="flex items-center justify-between">
            <div className="text-lg sm:text-xl md:text-2xl font-black text-[#245BFF] tracking-tight tabular-nums">
              {stats.disciplines}
            </div>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#245BFF] flex items-center justify-center group-hover:scale-110 transition-transform">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-2">
            Sports Covered
          </div>
        </div>

        <div className="group bg-white hover:bg-slate-50/80 p-5 rounded-2xl border border-slate-200/90 hover:border-slate-400 hover:shadow-md hover:-translate-y-1 transition-all duration-200 relative overflow-hidden text-left">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-slate-700 to-slate-900" />
          <div className="flex items-center justify-between">
            <div className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight tabular-nums">
              {stats.athletesEquipped}
            </div>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-2">
            Athletes &amp; Clubs
          </div>
        </div>

        <div className="group bg-white hover:bg-slate-50/80 p-5 rounded-2xl border border-slate-200/90 hover:border-emerald-400 hover:shadow-md hover:-translate-y-1 transition-all duration-200 relative overflow-hidden text-left">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
          <div className="flex items-center justify-between">
            <div className="text-lg sm:text-xl md:text-2xl font-black text-emerald-600 tracking-tight">
              {stats.fulfillmentRate}
            </div>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-2">
            Kampala Dispatch Speed
          </div>
        </div>

        <div className="group bg-white hover:bg-slate-50/80 p-5 rounded-2xl border border-slate-200/90 hover:border-amber-400 hover:shadow-md hover:-translate-y-1 transition-all duration-200 relative overflow-hidden text-left">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 to-yellow-400" />
          <div className="flex items-center justify-between">
            <div className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              {stats.genuineGuarantee}
            </div>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-2">
            Verified Authenticity
          </div>
        </div>
      </div>

      {/* Our Story & Background */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-2xs space-y-6 text-left">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#245BFF]">
            Our Origins &amp; Mission
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
          Built by Athletes, for East African Athletes
        </h2>

        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {story}
        </p>

        {/* Mission & Vision Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="group p-6 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/90 hover:border-blue-300 hover:shadow-md hover:-translate-y-1 transition-all duration-200 space-y-3 relative overflow-hidden text-left">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#245BFF] to-blue-400 opacity-80 group-hover:opacity-100 transition-opacity" />
            <div className="w-11 h-11 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-[#245BFF] transition-colors">Our Mission</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {mission}
            </p>
          </div>

          <div className="group p-6 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/90 hover:border-indigo-300 hover:shadow-md hover:-translate-y-1 transition-all duration-200 space-y-3 relative overflow-hidden text-left">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 to-sky-400 opacity-80 group-hover:opacity-100 transition-opacity" />
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Our Vision</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {vision}
            </p>
          </div>
        </div>
      </div>

      {/* Core Operational Pillars */}
      <div className="space-y-6 text-left">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            How Sportech Delivers Quality
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Our operational standards ensure you never compromise on athletic performance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pillars.map((pillar, idx) => (
            <div
              key={idx}
              className="group bg-white hover:bg-slate-50/80 p-6 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 space-y-2 relative overflow-hidden text-left"
            >
              <div className="absolute top-0 inset-x-0 h-0.5 bg-[#245BFF] opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#245BFF] shrink-0 group-hover:scale-110 transition-transform" />
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#245BFF] transition-colors">{pillar.title}</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pl-6">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Facilities & Showroom */}
      <div className="group bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-left shadow-2xs relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#245BFF] via-blue-500 to-indigo-600" />
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#245BFF]">
            <MapPin className="w-4 h-4 text-[#245BFF]" />
            <span>HQ &amp; Equipment Testing Bay</span>
          </div>
          <h3 className="text-lg font-black text-slate-900">
            {facilityLocation}
          </h3>
          <p className="text-xs text-slate-600 max-w-xl">
            {facilityDescription}
          </p>
        </div>

        <button
          onClick={onNavigateToContact}
          className="relative z-10 px-5 py-3 rounded-xl bg-gradient-to-r from-[#245BFF] to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer shrink-0 flex items-center gap-2 shadow-md shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-0.5 group/btn"
        >
          <span>Visit Showroom</span>
          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};
