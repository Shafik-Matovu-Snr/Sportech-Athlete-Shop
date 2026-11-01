import React, { useState, useEffect } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle,
  MessageCircle,
  ExternalLink,
  Edit3,
  ShieldCheck,
  Building,
  Sparkles,
} from 'lucide-react';
import { siteContentService, ContactUsContent } from '../../services/siteContent';
import { useAuth } from '../../context/AuthContext';

interface ContactUsViewProps {
  onOpenAdmin?: () => void;
  onNavigateToHelp?: (tab?: string) => void;
}

export const ContactUsView: React.FC<ContactUsViewProps> = ({
  onOpenAdmin,
  onNavigateToHelp,
}) => {
  const { user, isAdmin } = useAuth();
  const [content, setContent] = useState<ContactUsContent>(() => siteContentService.getSiteContent().contact);

  // Form State
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    sport: 'Football',
    subject: '',
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      setContent(siteContentService.getSiteContent().contact);
    };
    window.addEventListener('sportech_site_content_updated', handleUpdate);
    siteContentService.syncFromFirestore().then((c) => {
      if (c && c.contact) setContent(c.contact);
    }).catch(() => {});
    return () => window.removeEventListener('sportech_site_content_updated', handleUpdate);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 600);
  };

  const handleWhatsAppClick = () => {
    const phoneNum = content?.whatsappNumber || (content?.phone ? content.phone.replace(/[^0-9]/g, '') : '');
    const text = encodeURIComponent('Hello Sportech Athlete Shop! I have an inquiry regarding sports equipment and delivery in Kampala.');
    window.open(`https://wa.me/${phoneNum}?text=${text}`, '_blank');
  };

  const formatHours = (val?: string, prefix?: string): string => {
    if (!val) return '8:00 AM – 6:00 PM';
    return prefix && val.includes(prefix) ? val.replace(prefix, '').trim() : val;
  };

  const phonePrimary = content?.phone || '';
  const phoneSecondary = content?.secondaryPhone || '';
  const supportEmail = content?.supportEmail || '';
  const ordersEmail = content?.ordersEmail || '';
  const address = content?.physicalAddress || '';
  const city = content?.city || 'Kampala';
  const country = content?.country || 'Uganda';
  const pickupNotice = content?.pickupInstructions || 'Showroom pick-up available at our dispatch center during operating hours.';

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111111] animate-in fade-in duration-300">
      {/* 1. UNIFORM HERO HEADER - High-impact, warm white athletic banner matching Home & Catalog */}
      <section className="relative overflow-hidden bg-[#FAF8F5] border-b border-stone-200/90 py-10 sm:py-12 px-4 sm:px-8">
        {/* Subtle geometric dot matrix overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#245BFF_1.2px,transparent_1.2px)] [background-size:28px_28px] opacity-[0.07] pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-gradient-to-br from-[#245BFF]/12 to-sky-300/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-gradient-to-tr from-amber-200/20 to-blue-200/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-left">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-stone-200/90 text-[#245BFF] text-xs font-bold uppercase tracking-wider shadow-2xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>Athlete Support &amp; Inquiries</span>
              </span>

              {user && isAdmin && (
                <button
                  onClick={onOpenAdmin}
                  className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-xs font-bold flex items-center gap-1 hover:bg-amber-100 transition-colors cursor-pointer shadow-2xs"
                  title="Edit contact info in Admin Panel"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-700" />
                  <span>Edit in Admin</span>
                </button>
              )}
            </div>

            <h1 className="font-galgo text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black uppercase text-slate-900 tracking-tight">
              Contact Sportech Athlete Shop
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl font-medium leading-relaxed">
              Reach our certified equipment specialists in Kampala for urgent dispatch, team custom kit printing, bulk orders, or sizing inquiries.
            </p>
          </div>

          {/* Quick WhatsApp Action Button */}
          <button
            onClick={handleWhatsAppClick}
            className="px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 flex items-center gap-2.5 cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 2. MAIN GRID: Contact Cards + Message Form on Warm White Surface */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
          
          {/* Left Column: Direct Channels & Hours (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Quick Channels Card */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="font-soria text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <Building className="w-4 h-4 text-[#245BFF]" />
                  <span>Direct Contact Channels</span>
                </h2>
                <span className="text-[10px] font-bold text-[#16803C] bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                  Lugogo Hub
                </span>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center shrink-0 shadow-2xs">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Telephone Inquiries</div>
                  <div className="text-sm font-bold text-slate-900 truncate">
                    <a href={`tel:${phonePrimary}`} className="hover:text-[#245BFF] transition-colors">
                      {phonePrimary}
                    </a>
                  </div>
                  <div className="text-xs text-slate-600 truncate">
                    <a href={`tel:${phoneSecondary}`} className="hover:text-[#245BFF] transition-colors">
                      {phoneSecondary}
                    </a>
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center shrink-0 shadow-2xs">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Official Email</div>
                  <div className="text-sm font-bold text-slate-900 truncate">
                    <a href={`mailto:${supportEmail}`} className="hover:text-[#245BFF] transition-colors">
                      {supportEmail}
                    </a>
                  </div>
                  <div className="text-xs text-slate-600 truncate">
                    Orders: {ordersEmail}
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center shrink-0 shadow-2xs">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Showroom &amp; Dispatch</div>
                  <div className="text-xs font-bold text-slate-900 leading-snug">
                    {address}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {city}, {country}
                  </div>
                </div>
              </div>
            </div>

            {/* Operating Hours Card */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Clock className="w-4 h-4 text-[#245BFF]" />
                <h2 className="font-soria text-xs font-bold uppercase tracking-wider text-slate-900">
                  Working &amp; Dispatch Hours
                </h2>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between pb-2 border-b border-slate-100">
                  <span className="text-slate-600 font-medium">Monday – Friday</span>
                  <span className="font-bold text-slate-900">{formatHours(content?.openingHoursWeekdays, 'Monday – Friday: ')}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-slate-100">
                  <span className="text-slate-600 font-medium">Saturday</span>
                  <span className="font-bold text-slate-900">{formatHours(content?.openingHoursSaturdays, 'Saturday: ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Sunday</span>
                  <span className="font-bold text-slate-900">{formatHours(content?.openingHoursSundays, 'Sunday: ')}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-600 bg-[#F8FAFC] p-3.5 rounded-xl leading-relaxed border border-slate-200/60">
                <span className="font-bold text-slate-800">Pick-up Notice: </span>
                {pickupNotice}
              </div>
            </div>
          </div>

          {/* Right Column: Send a Message Form (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
              <div>
                <h2 className="font-casta text-base sm:text-lg md:text-xl font-bold text-slate-900 tracking-tight">
                  Send Sportech a Message
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Fill out the inquiry form below and an equipment specialist will reply within 30 minutes during business hours.
                </p>
              </div>

              {isSubmitted ? (
                <div className="p-8 text-center bg-[#F8FAFC] rounded-2xl border border-emerald-200 space-y-4 animate-in fade-in">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-2xs">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Message Received!</h3>
                    <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto">
                      Thank you, <span className="font-bold">{form.name}</span>. Your inquiry regarding <span className="font-bold">{form.sport}</span> gear has been routed to our Kampala fulfillment desk.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setForm({ name: '', email: '', phone: '', sport: 'Football', subject: '', message: '' });
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g. Dennis Mukasa"
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Phone Number (MTN/Airtel) *
                      </label>
                      <input
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="0700 000 000"
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="athlete@domain.ug"
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Sport Discipline
                      </label>
                      <select
                        value={form.sport}
                        onChange={(e) => setForm({ ...form, sport: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none cursor-pointer"
                      >
                        <option value="Football">Football / Soccer</option>
                        <option value="Basketball">Basketball</option>
                        <option value="Athletics">Athletics &amp; Running</option>
                        <option value="Rugby">Rugby</option>
                        <option value="Tennis">Tennis &amp; Racket Sports</option>
                        <option value="Boxing">Boxing &amp; Combat</option>
                        <option value="Volleyball">Volleyball &amp; Netball</option>
                        <option value="Swimming">Swimming &amp; Aquatics</option>
                        <option value="Other">General / Other Discipline</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Subject / Reason for Inquiry
                    </label>
                    <input
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="e.g. Bulk academy order inquiry / Size replacement"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Detailed Message *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us about the gear you need, preferred delivery location in Uganda, or questions..."
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:ring-2 focus:ring-blue-100 focus:outline-none resize-none transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#245BFF] to-[#1A4AE6] hover:from-[#1A4AE6] hover:to-[#133BC7] text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-500/20 hover:shadow-blue-500/35 hover:-translate-y-0.5 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Sending Message...' : 'Submit Message to Sportech Desk'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};
