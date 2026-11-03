import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export interface DisciplineItem {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  description: string;
  badge?: string;
  isActive: boolean;
}

export interface HomeTrustBadge {
  title: string;
  subtitle: string;
}

export interface HomeValuePillar {
  title: string;
  description: string;
}

export interface TopBannerDeal {
  id: string;
  kicker: string;
  headline: string;
  percentageCut: string;
  actionText: string;
}

export interface TopBannerContent {
  isActive: boolean;
  deals: TopBannerDeal[];
  hotlineNumber: string;
  hotlineDisplay: string;
  actionButtonText: string;
  partnerTag: string;
}

export type AdvertTheme = 'vivid_blue' | 'black_blue' | 'athletic_red' | 'monochrome_dark';

export interface HeroAdvertSlide {
  id: string;
  theme: AdvertTheme;
  badgePrefix: string;
  badgeTag: string;
  headlineTitle: string;
  headlineSubtitle: string;
  scheduleDate: string;
  scheduleTime: string;
  productPillText: string;
  tcsText: string;
  discoverLinkText: string;
  sportCategory: string;
  visualImage: string;
  visualBadge: string;
  visualBadgeSubtitle?: string;
  isActive: boolean;
}

export interface HeroAdvertsContent {
  isActive: boolean;
  autoplaySpeedMs: number;
  slides: HeroAdvertSlide[];
}

export interface HomePageContent {
  topBanner?: TopBannerContent;
  heroAdverts?: HeroAdvertsContent;
  hero: {
    kicker: string;
    kickerLocation: string;
    title: string;
    titleGradient: string;
    subtitle: string;
    primaryButtonText: string;
    secondaryButtonText: string;
    trackOrderButtonText: string;
    badge1: HomeTrustBadge;
    badge2: HomeTrustBadge;
    badge3: HomeTrustBadge;
    testingBayTitle: string;
    testingBayLocation: string;
    coachPrompt: string;
    coachButtonText: string;
  };
  disciplinesSection: {
    title: string;
    subtitle: string;
    viewAllButtonText: string;
    disciplines: DisciplineItem[];
  };
  sampleGearSection: {
    badge: string;
    title: string;
    subtitle: string;
    exploreButtonText: string;
  };
  whyChooseSection: {
    kicker: string;
    title: string;
    subtitle: string;
    pillars: HomeValuePillar[];
  };
  supportCallout: {
    kicker: string;
    title: string;
    description: string;
    trackButtonText: string;
    whatsappButtonText: string;
  };
}

export interface AboutUsContent {
  heroTitle: string;
  heroSubtitle: string;
  story: string;
  mission: string;
  vision: string;
  facilityLocation: string;
  facilityDescription: string;
  stats: {
    disciplines: string;
    athletesEquipped: string;
    fulfillmentRate: string;
    genuineGuarantee: string;
  };
  pillars: Array<{
    title: string;
    description: string;
  }>;
}

export interface ContactUsContent {
  phone: string;
  secondaryPhone: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  supportEmail: string;
  ordersEmail: string;
  physicalAddress: string;
  city: string;
  country: string;
  openingHoursWeekdays: string;
  openingHoursSaturdays: string;
  openingHoursSundays: string;
  pickupInstructions: string;
}

export interface HelpMenuItem {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  iconName?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  isActive: boolean;
}

export interface HelpCenterContent {
  bannerTitle: string;
  bannerSubtitle: string;
  hotlineDisplay: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  supportEmail: string;
  menuItems: HelpMenuItem[];
  faqs: FaqItem[];
  returnsPolicyDays: string;
  returnsPolicySummary: string;
  warrantyPeriod: string;
  warrantySummary: string;
  liveHelpGreeting: string;
}

export interface SiteContent {
  home: HomePageContent;
  about: AboutUsContent;
  contact: ContactUsContent;
  help: HelpCenterContent;
  lastUpdated?: string;
}

export const DEFAULT_TOP_BANNER: TopBannerContent = {
  isActive: true,
  hotlineNumber: '0200804020',
  hotlineDisplay: '0200 804 020',
  actionButtonText: 'Shop Deals',
  partnerTag: 'Verified Athlete Partner · Kampala Lugogo',
  deals: [
    {
      id: 'deal-1',
      kicker: 'FLASH SALE',
      headline: 'PRO MATCH GEAR & FOOTBALL BOOTS CUT BY',
      percentageCut: '35% - 50%',
      actionText: 'Shop Now',
    },
    {
      id: 'deal-2',
      kicker: 'NEW DEALS',
      headline: '2026 OFFICIAL TOURNAMENT BALLS & SPIKES CUT BY',
      percentageCut: '30% OFF',
      actionText: 'Grab Deals',
    },
    {
      id: 'deal-3',
      kicker: 'MEGA DROP',
      headline: 'BASKETBALL, GYM & MARATHON APPAREL CUT BY',
      percentageCut: '40% OFF',
      actionText: 'View Offers',
    },
    {
      id: 'deal-4',
      kicker: 'LIMITED TIME',
      headline: 'FREE SAME-DAY KAMPALA DISPATCH ON ORDERS OVER',
      percentageCut: '200K UGX',
      actionText: 'Order MoMo',
    },
    {
      id: 'deal-5',
      kicker: 'GENUINE MATCH',
      headline: 'CERTIFIED FIFA & IAAF EQUIPMENT WITH WARRANTY',
      percentageCut: '100% AUTHENTIC',
      actionText: 'Explore Gear',
    },
  ],
};

export const DEFAULT_HERO_ADVERTS: HeroAdvertsContent = {
  isActive: true,
  autoplaySpeedMs: 4000,
  slides: [
    {
      id: 'fifa-matchball',
      theme: 'vivid_blue',
      badgePrefix: 'Super Deals',
      badgeTag: 'LIMITED STOCK',
      headlineTitle: 'Treasure Hunt',
      headlineSubtitle: 'Find it & Win it.',
      scheduleDate: 'Mon. 2nd |',
      scheduleTime: '3PM FLASH DROP',
      productPillText: 'Nike Flight FIFA Pro Match Ball | 165K',
      tcsText: 'T&Cs apply',
      discoverLinkText: 'Discover',
      sportCategory: 'football',
      visualImage: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1200&q=80',
      visualBadge: 'FIFA QUALITY PRO',
      visualBadgeSubtitle: 'Official Match Partner',
      isActive: true,
    },
    {
      id: 'marathon-vaporfly',
      theme: 'black_blue',
      badgePrefix: 'Speed Drop',
      badgeTag: 'ELITE MARATHON',
      headlineTitle: 'Podium Speed',
      headlineSubtitle: 'Break Your Record.',
      scheduleDate: 'Daily Deal |',
      scheduleTime: '10AM KAMPALA DROP',
      productPillText: 'Nike Vaporfly Carbon Marathon Spikes | 320K',
      tcsText: 'T&Cs apply',
      discoverLinkText: 'Explore Running',
      sportCategory: 'running',
      visualImage: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
      visualBadge: 'WORLD ATHLETICS SANCTIONED',
      visualBadgeSubtitle: 'High-Altitude Tested',
      isActive: true,
    },
    {
      id: 'fiba-basketball',
      theme: 'athletic_red',
      badgePrefix: 'Match Day',
      badgeTag: 'COURT CHAMPION',
      headlineTitle: 'Buzzer Beater',
      headlineSubtitle: 'Court Superiority.',
      scheduleDate: 'Fri. 6th |',
      scheduleTime: '5PM MTN DROP',
      productPillText: 'Molten BG5000 Pro Leather Ball | 185K',
      tcsText: 'T&Cs apply',
      discoverLinkText: 'Discover Court',
      sportCategory: 'basketball',
      visualImage: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80',
      visualBadge: 'FIBA APPROVED LEATHER',
      visualBadgeSubtitle: 'Uganda League Standard',
      isActive: true,
    },
    {
      id: 'training-kettlebell',
      theme: 'monochrome_dark',
      badgePrefix: 'Power Drop',
      badgeTag: 'CLUB WHOLESALE',
      headlineTitle: 'Pure Strength',
      headlineSubtitle: 'Heavyweight Conditioning.',
      scheduleDate: 'Active Now |',
      scheduleTime: 'SAVE 40% TODAY',
      productPillText: 'Competition Cast Iron Kettlebell Set | 145K',
      tcsText: 'T&Cs apply',
      discoverLinkText: 'View Strength',
      sportCategory: 'gym',
      visualImage: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=1200&q=80',
      visualBadge: 'HEAVY-DUTY CERTIFIED',
      visualBadgeSubtitle: 'Lugogo Gym Standards',
      isActive: true,
    },
  ],
};

export const DEFAULT_HOME_CONTENT: HomePageContent = {
  topBanner: DEFAULT_TOP_BANNER,
  heroAdverts: DEFAULT_HERO_ADVERTS,
  hero: {
    kicker: 'Uganda’s Official Athlete Store',
    kickerLocation: 'Lugogo Sports Hub',
    title: 'Equipping Champions.',
    titleGradient: 'Elevating Performance.',
    subtitle:
      'Sportech Athlete Shop is your direct gateway to genuine match equipment, competition footwear, and athletic training essentials across Uganda. Prompt Kampala fulfillment with local Mobile Money payment.',
    primaryButtonText: 'Shop All Equipment',
    secondaryButtonText: 'About Sportech',
    trackOrderButtonText: 'Track Order',
    badge1: {
      title: '2–4 Hours',
      subtitle: 'Kampala Express Delivery',
    },
    badge2: {
      title: '100% Genuine',
      subtitle: 'Federation Certified Gear',
    },
    badge3: {
      title: 'MTN & Airtel',
      subtitle: 'Mobile Money & Cash',
    },
    testingBayTitle: 'HQ & Equipment Testing Bay',
    testingBayLocation: 'Plot 12 Hannington Road, Lugogo',
    coachPrompt: 'Looking for specific competition specs?',
    coachButtonText: 'Talk to Coach',
  },
  disciplinesSection: {
    title: 'Browse by Sport Discipline',
    subtitle:
      'Select your sport to filter dedicated competition gear, boots, balls, and equipment',
    viewAllButtonText: 'View All Sports',
    disciplines: [
      {
        id: 'football',
        name: 'Football / Soccer',
        shortName: 'Football',
        icon: '⚽',
        description: 'Match balls, cleats & training cones',
        badge: 'Popular',
        isActive: true,
      },
      {
        id: 'running',
        name: 'Running & Athletics',
        shortName: 'Running',
        icon: '🏃',
        description: 'Pacing watches, spikes & hydration vests',
        badge: 'Track Ready',
        isActive: true,
      },
      {
        id: 'basketball',
        name: 'Basketball',
        shortName: 'Basketball',
        icon: '🏀',
        description: 'Indoor/outdoor balls, nets & ankle wraps',
        badge: 'Court Pro',
        isActive: true,
      },
      {
        id: 'gym',
        name: 'Gym & Conditioning',
        shortName: 'Gym & Fitness',
        icon: '🏋️',
        description: 'Dumbbells, resistance bands & lifting belts',
        badge: 'Core Gear',
        isActive: true,
      },
      {
        id: 'combat',
        name: 'Boxing & Combat Sports',
        shortName: 'Combat',
        icon: '🥊',
        description: 'Gloves, hand wraps & speed bags',
        badge: 'Fighter Grade',
        isActive: true,
      },
      {
        id: 'rugby',
        name: 'Rugby Union & 7s',
        shortName: 'Rugby',
        icon: '🏉',
        description: 'Match balls, headguards & mouthguards',
        badge: 'Lugogo Bay',
        isActive: true,
      },
      {
        id: 'tennis',
        name: 'Tennis & Rackets',
        shortName: 'Tennis',
        icon: '🎾',
        description: 'Tour balls, grips & tension strings',
        badge: 'Tournament',
        isActive: true,
      },
      {
        id: 'cycling',
        name: 'Cycling & Triathlon',
        shortName: 'Cycling',
        icon: '🚴',
        description: 'Aero helmets, bottle cages & pumps',
        badge: 'Endurance',
        isActive: true,
      },
    ],
  },
  sampleGearSection: {
    badge: 'Curated Gear',
    title: 'Sample Equipment & Training Gear',
    subtitle:
      'Top-selling competition and training essentials ready for immediate dispatch from our Lugogo warehouse',
    exploreButtonText: 'Explore All Gear',
  },
  whyChooseSection: {
    kicker: 'Engineered for Ugandan Athletes',
    title: 'Why Athletes & Clubs Choose Sportech',
    subtitle:
      'We bridge the gap between world-class international sports manufacturing and local sports grounds in Uganda.',
    pillars: [
      {
        title: '100% Certified Authentic Gear',
        description:
          'No counterfeit risks. Every match ball, track spike, agility cone, and boxing glove meets national federation and international safety standards.',
      },
      {
        title: 'Prompt Kampala & Regional Delivery',
        description:
          'Orders dispatched straight from Plot 12 Hannington Road, Lugogo. 2–4 hours in Kampala, and next-day express parcels to Jinja, Mbarara, and Gulu.',
      },
      {
        title: 'Mobile Money & Cash on Delivery',
        description:
          'Pay using MTN Mobile Money, Airtel Money, Visa/Mastercard, or inspect your gear at our Lugogo counter and pay cash on pick-up.',
      },
    ],
  },
  supportCallout: {
    kicker: 'Direct Athlete Support Available Daily',
    title: 'Need assistance with sizing, orders, or school team quotes?',
    description:
      'Access order tracking, return policies, payment guidance, or chat directly with our Kampala team on WhatsApp.',
    trackButtonText: 'Track Order',
    whatsappButtonText: 'WhatsApp Us',
  },
};

const DEFAULT_ABOUT_CONTENT: AboutUsContent = {
  heroTitle: 'Equipping Uganda’s Athletes. Elevating East African Performance.',
  heroSubtitle:
    'Direct access to certified sports gear, competition equipment, and athletic apparel engineered for excellence on and off the field.',
  story:
    'Sportech Athlete Shop was founded in Kampala to solve a fundamental challenge faced by Ugandan athletes, academies, and coaches: accessing authentic, performance-grade sports equipment without prohibitive import delays or counterfeit risks. From grassroots school sports to national league contenders, we source and curate certified match gear, agility tools, and conditioning hardware directly to your training grounds.',
  mission:
    'To empower athletes and sports institutions across Uganda and East Africa with authentic equipment, transparent pricing, and rapid local fulfillment.',
  vision:
    'To be the most trusted athletic supply infrastructure in East Africa, powering talent from grassroots discovery to international podiums.',
  facilityLocation: 'Lugogo Sports Precinct, Plot 12 Hannington Road, Kampala, Uganda',
  facilityDescription:
    'Showroom, equipment testing bay, and rapid dispatch center located in the heart of Uganda’s sports district.',
  stats: {
    disciplines: '12+ Disciplines',
    athletesEquipped: '8,500+ Athletes',
    fulfillmentRate: '99.4% On-Time',
    genuineGuarantee: '100% Certified',
  },
  pillars: [
    {
      title: 'Certified Authentic Gear',
      description:
        'Every ball, spike, boot, and timer is sourced through verified brand channels and tested against international federation specs.',
    },
    {
      title: 'Same-Day Kampala Fulfillment',
      description:
        'Centralized warehouse at Lugogo enables 2–4 hour delivery in Kampala and next-day express logistics for upcountry sports hubs.',
    },
    {
      title: 'Flexible Local Payments',
      description:
        'Order seamlessly using MTN Mobile Money, Airtel Money, Visa/Mastercard, or Cash on Pickup at our showroom.',
    },
    {
      title: 'Academy & Institutional Support',
      description:
        'Specialized bulk packages, custom sizing, and seasonal equipment reserves for schools, federations, and sports clubs.',
    },
  ],
};

const DEFAULT_CONTACT_CONTENT: ContactUsContent = {
  phone: '+256 700 888 999',
  secondaryPhone: '+256 788 123 456',
  whatsappNumber: '256700888999',
  whatsappDisplay: '+256 700 888 999',
  supportEmail: 'support@sportechathletes.ug',
  ordersEmail: 'orders@sportechathletes.ug',
  physicalAddress: 'Plot 12 Hannington Road, Lugogo Sports Precinct, Kampala, Uganda',
  city: 'Kampala',
  country: 'Uganda',
  openingHoursWeekdays: 'Monday – Friday: 8:00 AM – 7:00 PM EAT',
  openingHoursSaturdays: 'Saturday: 9:00 AM – 6:00 PM EAT',
  openingHoursSundays: 'Sunday: 10:00 AM – 4:00 PM EAT',
  pickupInstructions:
    'Showroom pick-up available at our Lugogo dispatch center during operating hours. Please bring your order confirmation code (SPT-XXXX).',
};

export const DEFAULT_HELP_CONTENT: HelpCenterContent = {
  bannerTitle: 'Athlete Help & Support Hub',
  bannerSubtitle: 'Everything you need regarding Kampala dispatch, verified mobile payments, sizing guides, and equipment warranties.',
  hotlineDisplay: '0200 804 020 / +256 700 888 999',
  whatsappDisplay: '+256 700 888 999',
  whatsappNumber: '256700888999',
  supportEmail: 'support@sportechathletes.ug',
  menuItems: [
    {
      id: 'order',
      title: 'Place an Order',
      subtitle: 'Ordering steps & sizing guide',
      badge: 'Popular',
      iconName: 'ShoppingBag',
      isActive: true,
      sortOrder: 1,
    },
    {
      id: 'payment',
      title: 'Payment Options',
      subtitle: 'MTN MoMo, Airtel, Cash & Cards',
      badge: 'Merchant Code',
      iconName: 'CreditCard',
      isActive: true,
      sortOrder: 2,
    },
    {
      id: 'track',
      title: 'Track Your Order',
      subtitle: 'Live Kampala dispatch status',
      badge: 'Live',
      iconName: 'Truck',
      isActive: true,
      sortOrder: 3,
    },
    {
      id: 'returns',
      title: 'Return and Refund',
      subtitle: '7-day sizing exchange guarantee',
      badge: '7-Day',
      iconName: 'RotateCcw',
      isActive: true,
      sortOrder: 4,
    },
    {
      id: 'warranty',
      title: 'Warranty',
      subtitle: '100% genuine certified gear specs',
      badge: 'Certified',
      iconName: 'ShieldCheck',
      isActive: true,
      sortOrder: 5,
    },
    {
      id: 'faqs',
      title: 'FAQs',
      subtitle: 'Frequently asked athlete questions',
      badge: '',
      iconName: 'HelpCircle',
      isActive: true,
      sortOrder: 6,
    },
    {
      id: 'live_help',
      title: 'Live Help',
      subtitle: 'Instant online equipment support',
      badge: 'Online',
      iconName: 'Headphones',
      isActive: true,
      sortOrder: 7,
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      subtitle: 'Direct chat with sports equipment desk',
      badge: 'Fast',
      iconName: 'MessageCircle',
      isActive: true,
      sortOrder: 8,
    },
    {
      id: 'message',
      title: 'Send a Message',
      subtitle: 'Email our Lugogo equipment specialists',
      badge: '',
      iconName: 'Mail',
      isActive: true,
      sortOrder: 9,
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'How fast is equipment delivery within Kampala?',
      answer: 'Orders placed before 4:00 PM EAT within Kampala (Kololo, Nakasero, Bugolobi, Ntinda, Mengo, etc.) are delivered within 2 to 4 hours via our dedicated Lugogo dispatch couriers.',
      category: 'Delivery',
      isActive: true,
    },
    {
      id: 'faq-2',
      question: 'Do you deliver sports gear upcountry across Uganda?',
      answer: 'Yes! We ship daily to Jinja, Mbarara, Gulu, Mbale, Fort Portal, and Arua via verified regional parcel carriers (Global Bus, YY Coaches, Baby Coach, etc.). Delivery usually takes 1 business day.',
      category: 'Delivery',
      isActive: true,
    },
    {
      id: 'faq-3',
      question: 'Which payment methods are accepted?',
      answer: 'We accept MTN MoMoPay (Merchant Code: 848539912), Airtel Money Pay (Merchant Code: 7271163), PesaPal API 3.0, and Cash on Delivery or Cash at our Lugogo Showroom pick-up counter.',
      category: 'Payments',
      isActive: true,
    },
    {
      id: 'faq-4',
      question: 'What if an ordered boot or jersey does not fit?',
      answer: 'We offer an immediate 7-day hassle-free size exchange. Simply bring the unused item with its original tags to our Lugogo counter, or request our dispatch rider to exchange it at your location.',
      category: 'Returns',
      isActive: true,
    },
    {
      id: 'faq-5',
      question: 'Are all products certified and original?',
      answer: '100% yes. Every item is sourced through official distributor channels and verified for competitive federation compliance (FIFA, World Athletics, FIBA).',
      category: 'Warranty',
      isActive: true,
    },
    {
      id: 'faq-6',
      question: 'Can I pick up my gear directly from Lugogo?',
      answer: 'Yes! Select "Station Pick-up" during checkout to collect your items from our Lugogo Sports Precinct showroom with zero delivery fees.',
      category: 'Pickup',
      isActive: true,
    },
  ],
  returnsPolicyDays: '7 Days',
  returnsPolicySummary: 'Hassle-free sizing exchanges on unused athletic footwear and apparel with original tags within 7 days of delivery.',
  warrantyPeriod: '30 to 90 Days',
  warrantySummary: 'Comprehensive structural warranty covering sole separation, stitching integrity, and valve/shape retention for certified balls.',
  liveHelpGreeting: 'Hello Athlete! Welcome to Sportech Kampala Live Support. How can we assist you with gear specifications, sizing, or dispatch today?',
};

const STORAGE_KEY = 'sportech_site_content_v2';
const FIRESTORE_DOC_PATH = 'site_content';
const FIRESTORE_DOC_ID = 'global';

export const siteContentService = {
  getSiteContent(): SiteContent {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          home: {
            ...DEFAULT_HOME_CONTENT,
            ...parsed.home,
            topBanner: {
              ...DEFAULT_TOP_BANNER,
              ...(parsed.home?.topBanner || {}),
              deals: (parsed.home?.topBanner?.deals && parsed.home.topBanner.deals.length > 0)
                ? parsed.home.topBanner.deals
                : DEFAULT_TOP_BANNER.deals,
            },
            heroAdverts: {
              ...DEFAULT_HERO_ADVERTS,
              ...(parsed.home?.heroAdverts || {}),
              slides: (parsed.home?.heroAdverts?.slides && parsed.home.heroAdverts.slides.length > 0)
                ? parsed.home.heroAdverts.slides
                : DEFAULT_HERO_ADVERTS.slides,
            },
            hero: { ...DEFAULT_HOME_CONTENT.hero, ...(parsed.home?.hero || {}) },
            disciplinesSection: {
              ...DEFAULT_HOME_CONTENT.disciplinesSection,
              ...(parsed.home?.disciplinesSection || {}),
              disciplines:
                parsed.home?.disciplinesSection?.disciplines &&
                parsed.home.disciplinesSection.disciplines.length > 0
                  ? parsed.home.disciplinesSection.disciplines
                  : DEFAULT_HOME_CONTENT.disciplinesSection.disciplines,
            },
            sampleGearSection: {
              ...DEFAULT_HOME_CONTENT.sampleGearSection,
              ...(parsed.home?.sampleGearSection || {}),
            },
            whyChooseSection: {
              ...DEFAULT_HOME_CONTENT.whyChooseSection,
              ...(parsed.home?.whyChooseSection || {}),
              pillars:
                parsed.home?.whyChooseSection?.pillars &&
                parsed.home.whyChooseSection.pillars.length > 0
                  ? parsed.home.whyChooseSection.pillars
                  : DEFAULT_HOME_CONTENT.whyChooseSection.pillars,
            },
            supportCallout: {
              ...DEFAULT_HOME_CONTENT.supportCallout,
              ...(parsed.home?.supportCallout || {}),
            },
          },
          about: { ...DEFAULT_ABOUT_CONTENT, ...parsed.about },
          contact: { ...DEFAULT_CONTACT_CONTENT, ...parsed.contact },
          help: {
            ...DEFAULT_HELP_CONTENT,
            ...(parsed.help || {}),
            menuItems: (parsed.help?.menuItems && parsed.help.menuItems.length > 0)
              ? parsed.help.menuItems
              : DEFAULT_HELP_CONTENT.menuItems,
            faqs: (parsed.help?.faqs && parsed.help.faqs.length > 0)
              ? parsed.help.faqs
              : DEFAULT_HELP_CONTENT.faqs,
          },
          lastUpdated: parsed.lastUpdated,
        };
      }
    } catch (e) {
      console.warn('Failed to load stored site content, using defaults', e);
    }
    return {
      home: DEFAULT_HOME_CONTENT,
      about: DEFAULT_ABOUT_CONTENT,
      contact: DEFAULT_CONTACT_CONTENT,
      help: DEFAULT_HELP_CONTENT,
    };
  },

  async syncFromFirestore(): Promise<SiteContent> {
    try {
      const docRef = doc(db, FIRESTORE_DOC_PATH, FIRESTORE_DOC_ID);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remote = snap.data() as Partial<SiteContent>;
        const current = this.getSiteContent();
        const merged: SiteContent = {
          home: {
            ...DEFAULT_HOME_CONTENT,
            ...current.home,
            ...(remote.home || {}),
            topBanner: {
              ...DEFAULT_TOP_BANNER,
              ...(current.home?.topBanner || {}),
              ...(remote.home?.topBanner || {}),
              deals: (remote.home?.topBanner?.deals && remote.home.topBanner.deals.length > 0)
                ? remote.home.topBanner.deals
                : (current.home?.topBanner?.deals || DEFAULT_TOP_BANNER.deals),
            },
            heroAdverts: {
              ...DEFAULT_HERO_ADVERTS,
              ...(current.home?.heroAdverts || {}),
              ...(remote.home?.heroAdverts || {}),
              slides: (remote.home?.heroAdverts?.slides && remote.home.heroAdverts.slides.length > 0)
                ? remote.home.heroAdverts.slides
                : (current.home?.heroAdverts?.slides || DEFAULT_HERO_ADVERTS.slides),
            },
            hero: { ...DEFAULT_HOME_CONTENT.hero, ...(current.home?.hero || {}), ...(remote.home?.hero || {}) },
            disciplinesSection: {
              ...DEFAULT_HOME_CONTENT.disciplinesSection,
              ...(current.home?.disciplinesSection || {}),
              ...(remote.home?.disciplinesSection || {}),
              disciplines: (remote.home?.disciplinesSection?.disciplines && remote.home.disciplinesSection.disciplines.length > 0)
                ? remote.home.disciplinesSection.disciplines
                : (current.home?.disciplinesSection?.disciplines || DEFAULT_HOME_CONTENT.disciplinesSection.disciplines),
            },
            sampleGearSection: {
              ...DEFAULT_HOME_CONTENT.sampleGearSection,
              ...(current.home?.sampleGearSection || {}),
              ...(remote.home?.sampleGearSection || {}),
            },
            whyChooseSection: {
              ...DEFAULT_HOME_CONTENT.whyChooseSection,
              ...(current.home?.whyChooseSection || {}),
              ...(remote.home?.whyChooseSection || {}),
            },
            supportCallout: {
              ...DEFAULT_HOME_CONTENT.supportCallout,
              ...(current.home?.supportCallout || {}),
              ...(remote.home?.supportCallout || {}),
            },
          },
          about: { ...DEFAULT_ABOUT_CONTENT, ...current.about, ...(remote.about || {}) },
          contact: { ...DEFAULT_CONTACT_CONTENT, ...current.contact, ...(remote.contact || {}) },
          help: {
            ...DEFAULT_HELP_CONTENT,
            ...(current.help || {}),
            ...(remote.help || {}),
            menuItems: (remote.help?.menuItems && remote.help.menuItems.length > 0)
              ? remote.help.menuItems
              : (current.help?.menuItems || DEFAULT_HELP_CONTENT.menuItems),
            faqs: (remote.help?.faqs && remote.help.faqs.length > 0)
              ? remote.help.faqs
              : (current.help?.faqs || DEFAULT_HELP_CONTENT.faqs),
          },
          lastUpdated: remote.lastUpdated || current.lastUpdated,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        window.dispatchEvent(new Event('sportech_site_content_updated'));
        return merged;
      }
    } catch (e) {
      console.warn('Firestore site content sync notice (using local):', e);
    }
    return this.getSiteContent();
  },

  saveSiteContent(content: Partial<SiteContent>): SiteContent {
    try {
      const current = this.getSiteContent();
      const updated: SiteContent = {
        home: content.home ? { ...current.home, ...content.home } : current.home,
        about: content.about ? { ...current.about, ...content.about } : current.about,
        contact: content.contact ? { ...current.contact, ...content.contact } : current.contact,
        help: content.help ? { ...current.help, ...content.help } : current.help,
        lastUpdated: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event('sportech_site_content_updated'));

      // Background persist to Firestore if available
      setDoc(doc(db, FIRESTORE_DOC_PATH, FIRESTORE_DOC_ID), updated).catch((err) => {
        console.warn('Firestore site content set notice (persisted locally):', err);
      });

      return updated;
    } catch (e) {
      console.error('Failed to save site content', e);
      return this.getSiteContent();
    }
  },

  resetToDefaults(): SiteContent {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event('sportech_site_content_updated'));
    return {
      home: DEFAULT_HOME_CONTENT,
      about: DEFAULT_ABOUT_CONTENT,
      contact: DEFAULT_CONTACT_CONTENT,
      help: DEFAULT_HELP_CONTENT,
    };
  },
};
