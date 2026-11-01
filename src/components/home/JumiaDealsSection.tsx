import React, { useRef, useState } from 'react';
import { ArrowRight, Star, Plus, Check, ChevronLeft, ChevronRight, ShoppingBag, Sparkles } from 'lucide-react';
import { Product, SportCategory } from '../../types';
import { useCart } from '../../context/CartContext';

interface JumiaDealsSectionProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onNavigateToCatalog: (sport?: SportCategory) => void;
}

interface DealProductItem {
  id: string;
  name: string;
  brand: string;
  sport: SportCategory;
  sportName: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  stockQuantity: number;
  description: string;
}

// Curated authentic sports equipment deals matching the Jumia Deals Juu layout
const CURATED_ATHLETE_DEALS: DealProductItem[] = [
  {
    id: 'deal-ball-fifa',
    name: 'Nike Flight 2026 FIFA Pro Match Ball - Size 5 High-Altitude Match Grade',
    brand: 'Nike',
    sport: 'football',
    sportName: 'Football',
    price: 165000,
    originalPrice: 220000,
    discountPercent: 25,
    rating: 4.8,
    reviewCount: 42,
    imageUrl: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=600&q=80',
    stockQuantity: 15,
    description: 'Official match ball engineered with Aerowsculpt grooves for true pitch flight.',
  },
  {
    id: 'deal-run-vaporfly',
    name: 'Nike Vaporfly Next% Elite Carbon Plate Marathon Racing Spikes',
    brand: 'Nike',
    sport: 'running',
    sportName: 'Running',
    price: 320000,
    originalPrice: 450000,
    discountPercent: 29,
    rating: 4.9,
    reviewCount: 68,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
    stockQuantity: 8,
    description: 'Carbon-fiber plate marathon racing shoe optimized for high-energy propulsion.',
  },
  {
    id: 'deal-bb-molten',
    name: 'Molten BG5000 Official FIBA Competition Composite Leather Basketball',
    brand: 'Molten',
    sport: 'basketball',
    sportName: 'Basketball',
    price: 185000,
    originalPrice: 250000,
    discountPercent: 26,
    rating: 4.7,
    reviewCount: 35,
    imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=600&q=80',
    stockQuantity: 12,
    description: 'FIBA-approved premium composite leather for indoor and outdoor competition play.',
  },
  {
    id: 'deal-box-everlast',
    name: 'Everlast Elite Pro Fight 14oz Genuine Leather Sparring Gloves',
    brand: 'Everlast',
    sport: 'combat',
    sportName: 'Boxing',
    price: 175000,
    originalPrice: 240000,
    discountPercent: 27,
    rating: 4.8,
    reviewCount: 29,
    imageUrl: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=600&q=80',
    stockQuantity: 10,
    description: 'Multi-layered foam padding with advanced wrist lock support for heavy sparring.',
  },
  {
    id: 'deal-rugby-gilbert',
    name: 'Gilbert Match-XV Rugby Union Official Grip Match Ball',
    brand: 'Gilbert',
    sport: 'rugby',
    sportName: 'Rugby',
    price: 145000,
    originalPrice: 195000,
    discountPercent: 26,
    rating: 4.6,
    reviewCount: 18,
    imageUrl: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=600&q=80',
    stockQuantity: 14,
    description: 'Multiplex grain rubber surface for supreme wet-weather handling on Ugandan pitches.',
  },
  {
    id: 'deal-gym-kettlebell',
    name: 'Cast Iron Competition 16KG Kettlebell - Powder Coated Grip',
    brand: 'Sportech Force',
    sport: 'gym',
    sportName: 'Gym & Lifting',
    price: 125000,
    originalPrice: 180000,
    discountPercent: 31,
    rating: 4.9,
    reviewCount: 54,
    imageUrl: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=600&q=80',
    stockQuantity: 20,
    description: 'Precision gravity-cast iron with flat bottom for ballistic kettlebell workouts.',
  },
  {
    id: 'deal-tennis-wilson',
    name: 'Wilson Pro Staff 97 v14 Graphite Tournament Tennis Racket',
    brand: 'Wilson',
    sport: 'tennis',
    sportName: 'Tennis',
    price: 360000,
    originalPrice: 480000,
    discountPercent: 25,
    rating: 4.7,
    reviewCount: 21,
    imageUrl: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=600&q=80',
    stockQuantity: 6,
    description: 'Braid 45 construction provides enhanced ball pocketing and pinpoint court accuracy.',
  },
  {
    id: 'deal-acc-jump-rope',
    name: 'Sportech High-Speed Dual Bearing Aluminum Cable Jump Rope',
    brand: 'Sportech Speed',
    sport: 'running',
    sportName: 'Conditioning',
    price: 45000,
    originalPrice: 70000,
    discountPercent: 36,
    rating: 4.8,
    reviewCount: 88,
    imageUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80',
    stockQuantity: 30,
    description: 'Ultra-fast double-unders speed cable with non-slip knurled aluminum grips.',
  },
];

export const JumiaDealsSection: React.FC<JumiaDealsSectionProps> = ({
  products,
  onSelectProduct,
  onNavigateToCatalog,
}) => {
  const { addToCart } = useCart();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [addedItemIds, setAddedItemIds] = useState<Set<string>>(new Set());

  // Merge live products with curated deals
  const displayDeals = React.useMemo(() => {
    const list: DealProductItem[] = [];

    // First include active products that might have been created
    for (const p of products) {
      if (p.isActive) {
        const disc = Math.round(((p.price * 1.3 - p.price) / (p.price * 1.3)) * 100) || 25;
        list.push({
          id: p.id,
          name: p.name,
          brand: p.brand || 'Sportech',
          sport: p.sport,
          sportName: p.sportName || p.sport,
          price: p.price,
          originalPrice: Math.round(p.price * 1.3),
          discountPercent: disc,
          rating: 4.8,
          reviewCount: 24,
          imageUrl: p.imageUrl || 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=600&q=80',
          stockQuantity: p.stockQuantity || 10,
          description: p.description,
        });
      }
    }

    // Complement with curated athlete deals to ensure a rich Jumia-style carousel
    for (const deal of CURATED_ATHLETE_DEALS) {
      if (!list.some((existing) => existing.name === deal.name)) {
        list.push(deal);
      }
    }

    return list.slice(0, 10);
  }, [products]);

  const handleQuickAdd = (e: React.MouseEvent, deal: DealProductItem) => {
    e.stopPropagation();

    // Map deal to Product object
    const productObj: Product = {
      id: deal.id,
      name: deal.name,
      slug: deal.id,
      brand: deal.brand,
      sport: deal.sport,
      sportName: deal.sportName,
      segment: 'match_equipment',
      segmentName: 'Match & Pitch Equipment',
      price: deal.price,
      currency: 'UGX',
      stockQuantity: deal.stockQuantity,
      sku: `DEAL-${deal.id.toUpperCase()}`,
      description: deal.description,
      imageUrl: deal.imageUrl,
      specs: ['Official Match Quality', 'Kampala Express Dispatch'],
      isActive: true,
      featured: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addToCart(productObj, 1);

    // Show temporary checkmark feedback
    setAddedItemIds((prev) => new Set(prev).add(deal.id));
    setTimeout(() => {
      setAddedItemIds((prev) => {
        const next = new Set(prev);
        next.delete(deal.id);
        return next;
      });
    }, 1500);
  };

  const handleCardClick = (deal: DealProductItem) => {
    const productObj: Product = {
      id: deal.id,
      name: deal.name,
      slug: deal.id,
      brand: deal.brand,
      sport: deal.sport,
      sportName: deal.sportName,
      segment: 'match_equipment',
      segmentName: 'Match & Pitch Equipment',
      price: deal.price,
      currency: 'UGX',
      stockQuantity: deal.stockQuantity,
      sku: `DEAL-${deal.id.toUpperCase()}`,
      description: deal.description,
      imageUrl: deal.imageUrl,
      specs: ['Official Match Quality', 'Kampala Express Dispatch'],
      isActive: true,
      featured: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSelectProduct(productObj);
  };

  const handleScrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const handleScrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  const formatUGX = (amt: number) => {
    return `UGX ${Math.round(amt).toLocaleString('en-US')}`;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-8">
      {/* VIVID BLUE CONTAINER (exactly as requested: "the background color of those cards should be vivid blue according to the major colors of the web app") */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#245BFF] via-[#1E50F5] to-[#1238C7] rounded-3xl p-5 sm:p-7 shadow-xl shadow-blue-500/20 text-white">
        {/* Subtle athletic background watermark */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-black/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header matching Screenshot: "Dream Weekend" / "Deals Juu" + "See All →" */}
        <div className="relative z-10 flex items-center justify-between gap-4 pb-5">
          <div className="space-y-0.5">
            <h2 className="font-sans font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white flex items-center gap-2.5">
              <span>Dream Weekend</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider bg-white/20 text-white px-2.5 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Super Deals</span>
              </span>
            </h2>
            <p className="font-sans text-sm sm:text-base text-white/90 font-medium tracking-tight">
              Deals Juu · Unbeatable Uganda Shilling Athlete Discounts
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Scroll navigation arrows */}
            <button
              onClick={handleScrollLeft}
              className="hidden md:flex w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white items-center justify-center transition-all cursor-pointer"
              aria-label="Scroll deals left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleScrollRight}
              className="hidden md:flex w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white items-center justify-center transition-all cursor-pointer"
              aria-label="Scroll deals right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* See All Pill Button */}
            <button
              onClick={() => onNavigateToCatalog()}
              className="bg-white hover:bg-white/95 text-[#245BFF] hover:text-[#1238C7] font-black text-xs sm:text-sm px-4 sm:px-5 py-2 rounded-full shadow-md transition-all duration-200 hover:scale-105 flex items-center gap-1.5 cursor-pointer ml-1"
            >
              <span>See All</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Scrollable Row of White Product Cards (matching Screenshot layout) */}
        <div
          ref={scrollContainerRef}
          className="relative z-10 flex items-stretch gap-3 sm:gap-4 overflow-x-auto pb-3 pt-1 scroll-smooth no-scrollbar snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {displayDeals.map((deal) => {
            const isAdded = addedItemIds.has(deal.id);

            return (
              <div
                key={deal.id}
                onClick={() => handleCardClick(deal)}
                className="w-[190px] sm:w-[220px] shrink-0 snap-start bg-white rounded-2xl p-3 sm:p-3.5 text-slate-900 shadow-md hover:shadow-2xl transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between cursor-pointer group relative border border-white/40"
              >
                {/* Product Image Area with Floating Circular Dark "+" Quick-Add Button */}
                <div className="relative w-full aspect-square bg-[#F8FAFC] rounded-xl overflow-hidden flex items-center justify-center border border-slate-100 p-2">
                  <img
                    src={deal.imageUrl}
                    alt={deal.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    onError={(e) => {
                      // Fallback image if network blocked
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=600&q=80';
                    }}
                  />

                  {/* FLOATING DARK CIRCULAR "+" BUTTON IN TOP-RIGHT CORNER (Exactly as in screenshot) */}
                  <button
                    onClick={(e) => handleQuickAdd(e, deal)}
                    className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all duration-200 hover:scale-110 cursor-pointer z-10 ${
                      isAdded
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#222224] hover:bg-[#245BFF] text-white'
                    }`}
                    title="Quick add to cart"
                    aria-label={`Add ${deal.name} to cart`}
                  >
                    {isAdded ? (
                      <Check className="w-4 h-4 animate-in zoom-in-50" />
                    ) : (
                      <Plus className="w-4 h-4 font-bold stroke-[3]" />
                    )}
                  </button>

                  {/* Brand Tag in Bottom-Left */}
                  <div className="absolute bottom-1.5 left-1.5 bg-black/60 backdrop-blur-2xs text-[9px] text-white font-bold px-1.5 py-0.5 rounded">
                    {deal.brand}
                  </div>
                </div>

                {/* Card Content */}
                <div className="mt-2.5 flex-1 flex flex-col justify-between text-left">
                  {/* Truncated 2-line title */}
                  <h3
                    className="text-xs sm:text-[13px] font-semibold text-slate-800 leading-snug line-clamp-2 min-h-[2.4rem] group-hover:text-[#245BFF] transition-colors"
                    title={deal.name}
                  >
                    {deal.name}
                  </h3>

                  {/* Star Rating: ★ 4.8 (24) */}
                  <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-500 font-medium">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                    <span className="font-bold text-slate-700">{deal.rating.toFixed(1)}</span>
                    <span className="text-slate-400">({deal.reviewCount})</span>
                  </div>

                  {/* Current UGX Price: e.g. UGX 165,000 */}
                  <div className="mt-1.5">
                    <div className="font-sans font-black text-sm sm:text-base text-slate-900 tracking-tight tabular-nums">
                      {formatUGX(deal.price)}
                    </div>

                    {/* Strikethrough Original Price & Green Discount Badge */}
                    <div className="flex items-center gap-1.5 mt-0.5 text-[11px]">
                      <span className="text-slate-400 line-through tabular-nums text-[10px] sm:text-[11px]">
                        {formatUGX(deal.originalPrice)}
                      </span>
                      <span className="bg-emerald-600 text-white font-extrabold text-[10px] px-1.5 py-0.2 rounded font-mono">
                        -{deal.discountPercent}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
