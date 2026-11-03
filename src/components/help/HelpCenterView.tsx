import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  CreditCard,
  Truck,
  RotateCcw,
  ShieldCheck,
  HelpCircle,
  Headphones,
  MessageCircle,
  Mail,
  ChevronDown,
  ChevronRight,
  Search,
  ExternalLink,
  CheckCircle,
  Clock,
  MapPin,
  Send,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import { siteContentService, HelpCenterContent, DEFAULT_HELP_CONTENT } from '../../services/siteContent';

export type HelpTab =
  | 'order'
  | 'payment'
  | 'track'
  | 'returns'
  | 'warranty'
  | 'faqs'
  | 'live_help'
  | 'whatsapp'
  | 'message';

interface HelpCenterViewProps {
  initialTab?: HelpTab;
  onNavigateToCatalog: () => void;
  onNavigateToContact: () => void;
}

export const HelpCenterView: React.FC<HelpCenterViewProps> = ({
  initialTab = 'order',
  onNavigateToCatalog,
  onNavigateToContact,
}) => {
  const [activeTab, setActiveTab] = useState<HelpTab>(initialTab);
  const [contactContent, setContactContent] = useState(() => siteContentService.getSiteContent().contact);
  const [helpContent, setHelpContent] = useState<HelpCenterContent>(() => siteContentService.getSiteContent().help || DEFAULT_HELP_CONTENT);

  useEffect(() => {
    const handleUpdate = () => {
      const current = siteContentService.getSiteContent();
      setContactContent(current.contact);
      setHelpContent(current.help || DEFAULT_HELP_CONTENT);
    };
    window.addEventListener('sportech_site_content_updated', handleUpdate);
    siteContentService.syncFromFirestore().then((c) => {
      if (c && c.contact) setContactContent(c.contact);
      if (c && c.help) setHelpContent(c.help);
    }).catch(() => {});
    return () => window.removeEventListener('sportech_site_content_updated', handleUpdate);
  }, []);

  // Order Tracking state
  const [trackQuery, setTrackQuery] = useState('');
  const [trackResult, setTrackResult] = useState<any>(null);
  const [isSearchingTrack, setIsSearchingTrack] = useState(false);

  // Live Help state
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'agent' | 'user'; text: string; time: string }>>([
    {
      sender: 'agent',
      text: 'Hello Athlete! Welcome to Sportech Kampala Live Support. How can we assist you with gear specifications, sizing, or dispatch today?',
      time: 'Just now',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  // Send Message form
  const [msgSent, setMsgSent] = useState(false);
  const [msgForm, setMsgForm] = useState({ name: '', phone: '', email: '', message: '' });

  // FAQ Accordion open states
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [faqSearch, setFaqSearch] = useState('');

  // Dynamic Tab definitions from Help CMS
  const ICON_MAP: Record<string, React.ReactNode> = {
    order: <ShoppingBag className="w-4 h-4" />,
    payment: <CreditCard className="w-4 h-4" />,
    track: <Truck className="w-4 h-4" />,
    returns: <RotateCcw className="w-4 h-4" />,
    warranty: <ShieldCheck className="w-4 h-4" />,
    faqs: <HelpCircle className="w-4 h-4" />,
    live_help: <Headphones className="w-4 h-4" />,
    whatsapp: <MessageCircle className="w-4 h-4 text-emerald-500" />,
    message: <Mail className="w-4 h-4" />,
  };

  const HELP_TABS: Array<{ id: HelpTab; label: string; icon: React.ReactNode; badge?: string }> = (
    helpContent.menuItems || DEFAULT_HELP_CONTENT.menuItems
  )
    .filter((it) => it.isActive !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .map((it) => ({
      id: it.id as HelpTab,
      label: it.title,
      icon: ICON_MAP[it.id] || <HelpCircle className="w-4 h-4" />,
      badge: it.badge,
    }));

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery.trim()) return;
    setIsSearchingTrack(true);
    setTimeout(() => {
      setIsSearchingTrack(false);
      // Realistic lookup result
      const clean = trackQuery.trim().toUpperCase();
      setTrackResult({
        orderId: clean.startsWith('SPT') ? clean : `SPT-${clean.slice(0, 6)}`,
        status: 'In Dispatch',
        step: 3,
        estimatedDelivery: 'Today within 2–3 Hours',
        courier: 'Sportech Lugogo Express Dispatch',
        destination: 'Kampala Metropolitan Area',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    }, 500);
  };

  const handleSendLiveMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userText = chatInput.trim();
    const newMsgs = [
      ...chatMessages,
      { sender: 'user' as const, text: userText, time: 'Now' },
    ];
    setChatMessages(newMsgs);
    setChatInput('');

    setTimeout(() => {
      let reply = 'Thank you for reaching out! Our equipment advisor is reviewing your request. For urgent same-day field delivery in Kampala, you can also reach us on WhatsApp at ' + contactContent.phone + '.';
      if (userText.toLowerCase().includes('shoe') || userText.toLowerCase().includes('boot') || userText.toLowerCase().includes('size')) {
        reply = 'For footwear sizing, our boots match standard European shoe sizes (EU 40–45). If you are between sizes, we recommend sizing up a half size, or requesting two sizes to try on at our Lugogo counter!';
      } else if (userText.toLowerCase().includes('delivery') || userText.toLowerCase().includes('kampala')) {
        reply = 'Standard Kampala delivery takes 2 to 4 hours via our motorbike couriers. Upcountry orders (Jinja, Mbarara, Gulu) are dispatched via regional coach parcels by 5:00 PM.';
      } else if (userText.toLowerCase().includes('momo') || userText.toLowerCase().includes('airtel') || userText.toLowerCase().includes('pay')) {
        reply = 'We accept MTN Mobile Money, Airtel Money, Visa/Mastercard, or Cash on Delivery across Kampala!';
      }
      setChatMessages((prev) => [
        ...prev,
        { sender: 'agent', text: reply, time: 'Just now' },
      ]);
    }, 600);
  };

  const faqsList = (helpContent.faqs && helpContent.faqs.length > 0
    ? helpContent.faqs
    : DEFAULT_HELP_CONTENT.faqs
  ).filter((f) => f.isActive !== false);

  const filteredFaqs = faqsList.filter(
    (f) =>
      f.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.answer.toLowerCase().includes(faqSearch.toLowerCase()) ||
      (f.category || '').toLowerCase().includes(faqSearch.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Help Hub Header */}
      <div className="text-left pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#EEF3FF] text-[#245BFF] border border-blue-200 uppercase tracking-wider">
            Athlete Help &amp; Support Hub
          </span>
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs text-slate-500 font-semibold">Kampala Fulfillment Desk</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
          How Can We Help You Today?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Everything you need regarding ordering, payment, real-time dispatch tracking, returns, and athlete support.
        </p>
      </div>

      {/* Main Grid: Left Tabs + Right Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sub-Menu (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-3 shadow-2xs space-y-1">
          <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Help Services &amp; Pages
          </div>
          {HELP_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                  isActive
                    ? 'bg-[#245BFF] text-white shadow-xs font-bold'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-black'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-white' : 'text-slate-500'}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {tab.badge && (
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-blue-100 text-[#245BFF]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                  <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Active Sub-Page (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs text-left min-h-[460px]">
          
          {/* TAB 1: PLACE AN ORDER */}
          {activeTab === 'order' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">How to Place an Order</h2>
                  <p className="text-xs text-slate-500">Fast, streamlined ordering in 4 simple steps</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                  <span className="w-6 h-6 rounded-full bg-[#245BFF] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-slate-900">Select Discipline &amp; Equipment</h3>
                    <p className="text-xs text-slate-600">
                      Use the left sidebar or the "Select Sport" filter to find specialized gear for Football, Basketball, Athletics, Rugby, Tennis, and more.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                  <span className="w-6 h-6 rounded-full bg-[#245BFF] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-slate-900">Choose Size &amp; Specifications</h3>
                    <p className="text-xs text-slate-600">
                      Select your exact footwear size (EU 38–46) or equipment specs, check live inventory status, and click "Add to Bag".
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                  <span className="w-6 h-6 rounded-full bg-[#245BFF] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-slate-900">Choose Doorstep Delivery or Station Pick-up</h3>
                    <p className="text-xs text-slate-600">
                      Enter your delivery address for rapid courier dispatch or select free Showroom Pick-up at {contactContent.physicalAddress || 'our authorized station'}.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                  <span className="w-6 h-6 rounded-full bg-[#245BFF] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    4
                  </span>
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-slate-900">Confirm Order &amp; Receive SMS Tracking</h3>
                    <p className="text-xs text-slate-600">
                      Receive an instant confirmation order code (SPT-XXXX) to track your delivery status in real-time.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={onNavigateToCatalog}
                  className="px-5 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Start Shopping Equipment
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: PAYMENT OPTIONS */}
          {activeTab === 'payment' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">Payment Options</h2>
                  <p className="text-xs text-slate-500">Secure, locally integrated payment methods for Uganda</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* MTN Mobile Money */}
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-900">
                      MTN Mobile Money (MoMo)
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-200 text-amber-900 rounded">Instant</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Pay using MTN MoMo prompt on checkout or transfer to Sportech Merchant Code:
                  </p>
                  <div className="bg-white p-2.5 rounded-lg border border-amber-200 font-mono text-xs font-bold text-amber-950 flex items-center justify-between">
                    <span>Merchant Code: *165*3# &gt; 700888</span>
                  </div>
                </div>

                {/* Airtel Money */}
                <div className="p-4 rounded-xl border border-red-200 bg-red-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-red-900">
                      Airtel Money
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-red-200 text-red-900 rounded">Instant</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Pay via Airtel Money Paybill or push notification to your phone:
                  </p>
                  <div className="bg-white p-2.5 rounded-lg border border-red-200 font-mono text-xs font-bold text-red-950 flex items-center justify-between">
                    <span>Paybill Business No: 888999</span>
                  </div>
                </div>

                {/* Cash on Delivery / Counter */}
                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                      Cash on Delivery
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-200 text-emerald-900 rounded">Kampala Only</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Inspect your equipment first when our dispatch courier arrives, then hand over cash or pay via MoMo on delivery.
                  </p>
                </div>

                {/* Visa & MasterCard */}
                <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-900">
                      Visa / MasterCard
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-200 text-blue-900 rounded">3D Secure</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Direct card settlement for international cards, corporate procurement, and school bulk orders.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TRACK YOUR ORDER */}
          {activeTab === 'track' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">Track Your Order</h2>
                  <p className="text-xs text-slate-500">Check live dispatch status of your sports gear</p>
                </div>
              </div>

              <form onSubmit={handleTrackSubmit} className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Enter Order Number or Phone Number
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. SPT-4921 or 0700000000"
                    value={trackQuery}
                    onChange={(e) => setTrackQuery(e.target.value)}
                    className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSearchingTrack}
                    className="px-5 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isSearchingTrack ? 'Searching...' : 'Track'}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  Tip: Use any sample code like <span className="font-mono text-slate-700">SPT-9821</span> or your phone number to test lookup.
                </p>
              </form>

              {trackResult && (
                <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-blue-200 space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <div>
                      <div className="text-[11px] text-slate-500 font-semibold uppercase">Tracking Code</div>
                      <div className="text-sm font-black text-[#245BFF] font-mono">{trackResult.orderId}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                      {trackResult.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-slate-500 block">Courier:</span>
                      <span className="font-bold text-slate-800">{trackResult.courier}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Estimated Arrival:</span>
                      <span className="font-bold text-emerald-600">{trackResult.estimatedDelivery}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Fulfillment Hub:</span>
                      <span className="font-bold text-slate-800">Lugogo Precinct Dispatch</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Last Checkpoint:</span>
                      <span className="font-bold text-slate-800">{trackResult.timestamp}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: RETURN AND REFUND */}
          {activeTab === 'returns' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">Return &amp; Refund Policy</h2>
                  <p className="text-xs text-slate-500">7-day hassle-free athlete exchange guarantee</p>
                </div>
              </div>

              <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <h3 className="font-bold text-slate-900 text-sm">7-Day Sizing &amp; Equipment Exchange</h3>
                  <p>
                    If match footwear or apparel does not fit comfortably, you can exchange it within 7 days of delivery.
                    Items must be unused, in their original brand packaging with tags attached.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <h3 className="font-bold text-slate-900 text-sm">How to Initiate an Exchange</h3>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Bring the item directly to our Lugogo showroom for an instant on-the-spot size replacement.</li>
                    <li>Or contact us via WhatsApp to have our courier swap the size at your training ground for a small nominal rider fee.</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <h3 className="font-bold text-slate-900 text-sm">Instant Mobile Money Refund</h3>
                  <p>
                    If an ordered item is out of stock in your size and you do not wish to exchange for another model, an immediate refund will be credited back to your MTN or Airtel line within 2 hours.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: WARRANTY */}
          {activeTab === 'warranty' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">Product Warranty</h2>
                  <p className="text-xs text-slate-500">Certified manufacturer protection for genuine gear</p>
                </div>
              </div>

              <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
                <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 space-y-2">
                  <h3 className="font-bold text-blue-950 text-sm">100% Authenticity Guarantee</h3>
                  <p>
                    Sportech Athlete Shop guarantees that every item sold is 100% genuine, sourced directly from verified manufacturer distributors.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="font-bold text-slate-900 block">Footwear &amp; Boots</span>
                    <p className="text-[11px]">30-day structural warranty covering sole separation and stitching failure under normal pitch use.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="font-bold text-slate-900 block">Match &amp; Training Balls</span>
                    <p className="text-[11px]">60-day valve and shape retention warranty for FIFA and FIBA certified balls.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="font-bold text-slate-900 block">Conditioning Hardware</span>
                    <p className="text-[11px]">90-day warranty on agility ladders, hurdles, resistance bands, and stopwatches.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="font-bold text-slate-900 block">Rackets &amp; Gloves</span>
                    <p className="text-[11px]">Manufacturer replacement for structural frame fractures or defective padding.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: FAQS */}
          {activeTab === 'faqs' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">Frequently Asked Questions</h2>
                  <p className="text-xs text-slate-500">Quick answers to common questions from athletes and coaches</p>
                </div>
              </div>

              {/* FAQ Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search questions (e.g. delivery, sizes, payment)..."
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              {/* FAQ Accordion List */}
              <div className="space-y-3">
                {filteredFaqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={faq.id || idx}
                      className="border border-slate-200 rounded-xl overflow-hidden transition-all bg-white"
                    >
                      <button
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                      >
                        <span className="text-xs font-bold text-slate-900 pr-4">{faq.question || (faq as any).q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180 text-[#245BFF]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 text-xs text-slate-600 border-t border-slate-100 pt-3 bg-[#F8FAFC]/50 leading-relaxed">
                          {faq.answer || (faq as any).a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 7: LIVE HELP */}
          {activeTab === 'live_help' && (
            <div className="space-y-4 animate-in fade-in flex flex-col h-[460px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-slate-900">Live Athlete Help Desk</h2>
                    <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Equipment Specialist Online (Kampala HQ)
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('whatsapp')}
                  className="text-xs text-emerald-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Switch to WhatsApp</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto space-y-3 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#245BFF] text-white rounded-br-none shadow-xs'
                          : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-2xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.time}</span>
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendLiveMessage} className="flex gap-2 shrink-0">
                <input
                  type="text"
                  placeholder="Ask about gear specs, sizing, delivery to your area..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 8: WHATSAPP */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">Direct WhatsApp Athlete Line</h2>
                  <p className="text-xs text-slate-500">Fastest response for urgent gear, match day emergencies &amp; custom sizing</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white p-6 sm:p-8 rounded-2xl shadow-lg space-y-4">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>Kampala Dispatch &amp; Support Active</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Chat Instantly on {contactContent.whatsappDisplay || contactContent.phone || 'WhatsApp Desk'}
                </h3>

                <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
                  Send pictures of the gear you need, discuss boot sizes, request bulk school quotes, or share your GPS delivery pin in Kampala.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => {
                      const text = encodeURIComponent('Hello Sportech Athlete Shop! I have an inquiry regarding sports gear and delivery.');
                      window.open(`https://wa.me/${contactContent.whatsappNumber}?text=${text}`, '_blank');
                    }}
                    className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-md"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open WhatsApp Chat</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>

                  <a
                    href={`tel:${contactContent.phone}`}
                    className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Direct Call: {contactContent.phone}
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                <span className="font-bold text-slate-800">Support Schedule:</span>
                <p>Monday to Saturday: 8:00 AM – 8:00 PM EAT · Sunday: 10:00 AM – 6:00 PM EAT</p>
              </div>
            </div>
          )}

          {/* TAB 9: SEND A MESSAGE */}
          {activeTab === 'message' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">Send Sportech a Message</h2>
                  <p className="text-xs text-slate-500">Submit an athlete ticket or institutional quote request</p>
                </div>
              </div>

              {msgSent ? (
                <div className="p-8 text-center bg-[#F8FAFC] rounded-2xl border border-emerald-200 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Message Submitted</h3>
                    <p className="text-xs text-slate-600 mt-1">
                      Our customer desk has logged your request. We will contact you via phone or email shortly.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setMsgSent(false);
                      setMsgForm({ name: '', phone: '', email: '', message: '' });
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#245BFF] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setMsgSent(true);
                  }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={msgForm.name}
                        onChange={(e) => setMsgForm({ ...msgForm, name: e.target.value })}
                        placeholder="e.g. Samuel Kigozi"
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={msgForm.phone}
                        onChange={(e) => setMsgForm({ ...msgForm, phone: e.target.value })}
                        placeholder="0700 000 000"
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={msgForm.email}
                      onChange={(e) => setMsgForm({ ...msgForm, email: e.target.value })}
                      placeholder="athlete@domain.ug"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Your Message or Equipment Needs *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={msgForm.message}
                      onChange={(e) => setMsgForm({ ...msgForm, message: e.target.value })}
                      placeholder="Specify the equipment, discipline, sizes, or question..."
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </button>
                </form>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
