import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  Check,
  Shield,
  Truck,
  RotateCcw,
} from 'lucide-react';
import { Product } from '../../types';
import { formatUGX } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [added, setAdded] = useState(false);

  // Gallery state for multiple images
  const allImages = React.useMemo(() => {
    if (!product) return [];
    if (product.images && product.images.length > 0) {
      return product.images;
    }
    return [product.imageUrl];
  }, [product]);

  const [activeImage, setActiveImage] = useState<string>('');

  React.useEffect(() => {
    if (product) {
      setActiveImage(product.imageUrl);
      setQuantity(1);
      setSelectedSize('');
    }
  }, [product]);

  if (!product) return null;

  const isOutOfStock = product.stockQuantity <= 0;
  const availableSizes = product.sizes || [];

  const handleAddToCart = () => {
    if (isOutOfStock) return;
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
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 900);
  };

  const displayImage = activeImage || product.imageUrl;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" />

      <div className="min-h-screen px-4 text-center flex items-center justify-center p-4">
        <div className="inline-block w-full max-w-3xl my-8 text-left align-middle bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden relative text-[#111111]">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Image Box with Multi-Image Gallery Support */}
            <div className="relative bg-slate-100 flex flex-col justify-between">
              <div className="relative aspect-square w-full overflow-hidden bg-slate-100 flex items-center justify-center">
                {displayImage ? (
                  <img
                    src={displayImage}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-all duration-300"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400">
                    <ShoppingBag className="w-12 h-12 text-slate-400 mb-2" />
                    <span className="text-xs font-semibold text-slate-600">{product.name}</span>
                  </div>
                )}

                <div className="absolute top-4 left-4 bg-white/95 border border-slate-200 text-slate-800 text-xs font-bold px-3 py-1 rounded shadow-2xs font-soria uppercase tracking-wider">
                  {product.sportName} · {product.segmentName}
                </div>
              </div>

              {/* Multi-Image Gallery Thumbnails Strip */}
              {allImages.length > 1 && (
                <div className="p-3 bg-slate-900/5 border-t border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar font-gavency">
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImage(img)}
                      className={`relative w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        displayImage === img
                          ? 'border-[#245BFF] ring-2 ring-blue-200 scale-105'
                          : 'border-slate-300 hover:border-slate-400 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`Angle ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                  <span className="text-[10px] text-slate-400 font-medium pl-1 font-gavency">
                    {allImages.length} angles
                  </span>
                </div>
              )}
            </div>

            {/* Product Details & Purchase Module */}
            <div className="p-6 md:p-8 flex flex-col justify-between font-gavency">
              <div>
                {/* Metadata: Unboxed Text */}
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-2 font-gavency">
                  <span>{product.brand}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-mono text-slate-400 tabular-nums">SKU: {product.sku}</span>
                </div>

                <h2 className="font-casta text-lg sm:text-xl md:text-2xl font-bold text-[#111111] leading-snug mb-2">
                  {product.name}
                </h2>

                <div className="flex items-baseline gap-3 mb-4">
                  <span className="font-galgo text-xl sm:text-2xl font-black text-[#245BFF] tabular-nums tracking-wide">
                    {formatUGX(product.price)}
                  </span>
                  <span className="text-xs text-slate-400 font-gavency">Includes VAT &amp; Customs</span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5 font-gavency">
                  {product.description}
                </p>

                {/* Technical Specifications */}
                {product.specs && product.specs.length > 0 && (
                  <div className="mb-5 space-y-1.5 font-gavency">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block font-soria">
                      Performance Specifications
                    </span>
                    <ul className="text-xs text-slate-600 space-y-1">
                      {product.specs.map((sp, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#245BFF] shrink-0" />
                          <span>{sp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Sizes Selector if available */}
                {availableSizes.length > 0 && (
                  <div className="mb-5 space-y-2 font-gavency">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 uppercase tracking-wider font-soria">
                        Select Fit / Size
                      </span>
                      {selectedSize && (
                        <span className="text-[#245BFF] font-semibold">Selected: {selectedSize}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableSizes.map((sz) => (
                        <button
                          key={sz}
                          onClick={() => setSelectedSize(sz)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                            selectedSize === sz
                              ? 'bg-[#245BFF] text-white border-[#245BFF] shadow-2xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Purchase Actions */}
              <div className="space-y-4 pt-4 border-t border-slate-100 font-gavency">
                <div className="flex items-center gap-3">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border border-slate-200 rounded-lg bg-[#F8FAFC]">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1 || isOutOfStock}
                      className="p-2 text-slate-500 hover:text-[#111111] disabled:opacity-30 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-3 text-xs font-bold text-[#111111] tabular-nums font-galgo text-base">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                      disabled={quantity >= product.stockQuantity || isOutOfStock}
                      className="p-2 text-slate-500 hover:text-[#111111] disabled:opacity-30 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Add to Bag CTA Button in Vivid Blue */}
                  <button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || added}
                    className={`flex-1 py-3 px-4 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all font-gavency ${
                      isOutOfStock
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : added
                        ? 'bg-[#16803C] text-white'
                        : 'btn-vivid-blue'
                    }`}
                  >
                    {isOutOfStock ? (
                      <span>Sold Out</span>
                    ) : added ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>Add to Bag · {formatUGX(product.price * quantity)}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Stock & Delivery Reassurance */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 font-soria">
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#245BFF]" />
                    <span>Kampala 24h Express Dispatch</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#16803C]" />
                    <span>100% Authentic Guaranteed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
