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
  AlertCircle,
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
    const text = encodeURIComponent('Hello Sportech Athlete Shop! I have an inquiry regarding sports equipment and delivery.');
    window.open(`https://wa.me/${content.whatsappNumber}?text=${text}`, '_blank');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="text-left">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#EEF3FF] text-[#245BFF] border border-blue-200 uppercase tracking-wider">
              Athlete Support &amp; Inquiries
            </span>
            {user && isAdmin && (
              <button
                onClick={onOpenAdmin}
                className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-300 text-[11px] font-bold flex items-center gap-1 hover:bg-amber-100 transition-colors cursor-pointer"
                title="Edit contact info in Admin Panel"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit in Admin</span>
              </button>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Contact Sportech Athlete Shop
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Reach our equipment specialists in Kampala for orders, team custom kits, or sizing inquiries.
          </p>
        </div>

        {/* WhatsApp Direct Action */}
        <button
          onClick={handleWhatsAppClick}
          className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Chat on WhatsApp</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Grid: Contact Cards + Message Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
        
        {/* Left Column: Direct Channels & Hours (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Channels Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Direct Contact Channels
            </h2>

            {/* Phone */}
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="text-xs text-slate-500 font-semibold uppercase">Telephone Inquiries</div>
                <div className="text-sm font-bold text-slate-900">
                  <a href={`tel:${content.phone}`} className="hover:text-[#245BFF] transition-colors">
                    {content.phone}
                  </a>
                </div>
                <div className="text-xs text-slate-600">
                  <a href={`tel:${content.secondaryPhone}`} className="hover:text-[#245BFF] transition-colors">
                    {content.secondaryPhone}
                  </a>
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="text-xs text-slate-500 font-semibold uppercase">Official Email</div>
                <div className="text-sm font-bold text-slate-900">
                  <a href={`mailto:${content.supportEmail}`} className="hover:text-[#245BFF] transition-colors">
                    {content.supportEmail}
                  </a>
                </div>
                <div className="text-xs text-slate-600">
                  Orders: {content.ordersEmail}
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="text-xs text-slate-500 font-semibold uppercase">Showroom &amp; Dispatch</div>
                <div className="text-xs font-bold text-slate-900 leading-snug">
                  {content.physicalAddress}
                </div>
                <div className="text-[11px] text-slate-500">
                  {content.city}, {content.country}
                </div>
              </div>
            </div>
          </div>

          {/* Operating Hours Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#245BFF]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Working &amp; Dispatch Hours
              </h2>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between pb-2 border-b border-slate-100">
                <span className="text-slate-600 font-medium">Monday – Friday</span>
                <span className="font-bold text-slate-900">{content.openingHoursWeekdays.replace('Monday – Friday: ', '')}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100">
                <span className="text-slate-600 font-medium">Saturday</span>
                <span className="font-bold text-slate-900">{content.openingHoursSaturdays.replace('Saturday: ', '')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 font-medium">Sunday</span>
                <span className="font-bold text-slate-900">{content.openingHoursSundays.replace('Sunday: ', '')}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 bg-[#F8FAFC] p-3 rounded-xl leading-relaxed">
              <span className="font-bold text-slate-700">Pick-up Notice: </span>
              {content.pickupInstructions}
            </div>
          </div>
        </div>

        {/* Right Column: Send a Message Form (7 Cols) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Send Sportech a Message
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Fill out the inquiry form below and an equipment specialist will reply within 30 minutes during business hours.
              </p>
            </div>

            {isSubmitted ? (
              <div className="p-8 text-center bg-[#F8FAFC] rounded-2xl border border-emerald-200 space-y-4 animate-in fade-in">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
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
                  className="px-5 py-2.5 rounded-xl bg-[#245BFF] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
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
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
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
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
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
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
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
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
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
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Sending Message...' : 'Submit Message to Sportech Desk'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
