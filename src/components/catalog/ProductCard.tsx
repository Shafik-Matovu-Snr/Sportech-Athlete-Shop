import React from 'react';
import { ShoppingBag, Eye, Check } from 'lucide-react';
import { Product } from '../../types';
import { formatUGX } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelectProduct }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [justAdded, setJustAdded] = React.useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stockQuantity <= 0) return;
    if (!user) {
      window.dispatchEvent(
        new CustomEvent('sportech_require_auth', {
          detail: {
            message: `Please sign in or register to add "${product.name}" to your cart.`,
            product,
          },
        })
      );
      return;
    }
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const isOutOfStock = product.stockQuantity <= 0;

  return (
    <div
      onClick={() => onSelectProduct(product)}
      className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden hover:border-[#245BFF] hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col cursor-pointer"
    >
      {/* Media Showcase Area */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden flex items-center justify-center">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 p-4 text-center">
            <ShoppingBag className="w-8 h-8 text-slate-400 mb-1" />
            <span className="text-[11px] font-semibold text-slate-600 line-clamp-1">{product.name}</span>
          </div>
        )}

        {/* Quiet Discipline Indicator (Clean text, unboxed with Soria) */}
        <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded text-[11px] font-bold text-slate-800 border border-slate-200/80 shadow-2xs font-soria tracking-wider uppercase">
          {(product.sportName || product.sport || 'Gear').split('/')[0].trim()}
        </div>

        {/* Quick Action Overlay on Hover */}
        <div className="absolute inset-0 bg-slate-900/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-4">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectProduct(product);
            }}
            className="p-2.5 bg-white text-slate-700 hover:text-[#245BFF] rounded-lg shadow-sm hover:bg-slate-50 transition-colors cursor-pointer"
            title="Inspect specs and sizing"
          >
            <Eye className="w-4 h-4" />
          </button>
          {!isOutOfStock && (
            <button
              onClick={handleQuickAdd}
              disabled={justAdded}
              className={`p-2.5 rounded-lg transition-all cursor-pointer shadow-sm ${
                justAdded
                  ? 'bg-[#16803C] text-white'
                  : 'btn-vivid-blue'
              }`}
              title="Add to bag"
            >
              {justAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Info Body */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between space-y-3 font-gavency">
        <div>
          {/* Metadata: Zero-Pill Unboxed Text */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5 font-medium font-gavency">
            <span>{product.brand}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>{product.segmentName}</span>
          </div>

          <h3 className="font-casta font-bold text-[#111111] text-sm sm:text-base leading-snug group-hover:text-[#245BFF] transition-colors line-clamp-2">
            {product.name}
          </h3>

          {/* Technical Specs Snippet */}
          {product.specs && product.specs.length > 0 && (
            <p className="font-gavency text-xs text-slate-500 mt-1 line-clamp-1">
              {product.specs.join(' · ')}
            </p>
          )}
        </div>

        {/* Price & Stock Status Bar */}
        <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between gap-2">
          <div>
            <span className="font-galgo text-base sm:text-lg font-black text-[#111111] tabular-nums tracking-wide">
              {formatUGX(product.price)}
            </span>
          </div>

          <div className="text-xs font-gavency">
            {isOutOfStock ? (
              <span className="text-[#D92D20] font-semibold">Sold Out</span>
            ) : product.stockQuantity <= 5 ? (
              <span className="text-amber-700 font-semibold tabular-nums">
                Only {product.stockQuantity} left
              </span>
            ) : (
              <span className="text-[#16803C] font-semibold">In Stock</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
