import React, { useState } from 'react';
import { X, CheckCircle, MapPin, CreditCard, Banknote, Smartphone, Trophy, AlertCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { UGANDAN_DISTRICTS } from '../../data/initialProducts';
import { formatUGX, generateOrderNumber } from '../../utils/format';
import { Order, OrderItemSnapshot, PaymentMethod } from '../../types';
import { placeOrder } from '../../services/products';
import { BrandLogo } from '../layout/BrandLogo';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
  onRequireAuth: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderSuccess,
  onRequireAuth,
}) => {
  const { items, subtotal, clearCart } = useCart();
  const { user, userProfile, updateDeliveryAddress } = useAuth();

  const [fullName, setFullName] = useState(userProfile?.fullName || user?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phoneNumber || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState(userProfile?.defaultDeliveryAddress || '');
  const [district, setDistrict] = useState(userProfile?.district || UGANDAN_DISTRICTS[0].name);
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedDistrictData = UGANDAN_DISTRICTS.find((d) => d.name === district) || UGANDAN_DISTRICTS[0];
  const isFreeDelivery = district.includes('Kampala Central') && subtotal >= 250000;
  const deliveryFee = isFreeDelivery ? 0 : selectedDistrictData.fee;
  const totalAmount = subtotal + deliveryFee;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      onRequireAuth();
      return;
    }

    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg('Please complete all required fields (Full Name, Phone number, and Address).');
      return;
    }

    if (items.length === 0) {
      setErrorMsg('Your bag is empty.');
      return;
    }

    setIsSubmitting(true);

    try {
      await updateDeliveryAddress(address, district, phone);

      const itemSnapshots: OrderItemSnapshot[] = items.map((it) => ({
        productId: it.product.id,
        productName: it.product.name,
        unitPrice: it.product.price,
        quantity: it.quantity,
        lineTotal: it.product.price * it.quantity,
        imageUrl: it.product.imageUrl,
        sport: it.product.sport,
        segment: it.product.segment,
      }));

      const newOrder: Order = {
        orderNumber: generateOrderNumber(),
        customerId: user.uid,
        customerEmail: user.email || email,
        customerName: fullName,
        customerPhone: phone,
        deliveryAddress: address,
        district,
        deliveryInstructions: instructions,
        items: JSON.stringify(itemSnapshots),
        subtotal,
        deliveryFee,
        totalAmount,
        currency: 'UGX',
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'cod_confirmed' : 'pending',
        orderStatus: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const orderId = await placeOrder(newOrder);
      const placedOrder = { ...newOrder, id: orderId };
      clearCart();
      onOrderSuccess(placedOrder);
    } catch (err: unknown) {
      console.error('Checkout error:', err);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to submit order. Please retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" />

      <div className="min-h-screen px-4 text-center flex items-center justify-center p-4">
        <div className="inline-block w-full max-w-4xl my-8 text-left align-middle bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden relative text-[#111111]">
          {/* Header */}
          <div className="p-5 border-b border-slate-200/90 flex items-center justify-between bg-white">
            <div className="flex items-center gap-3">
              <BrandLogo variant="modal" />
              <div>
                <h2 className="font-sans text-base font-bold text-[#111111]">
                  Athlete Equipment Checkout
                </h2>
                <p className="text-xs text-slate-500">Official Kampala dispatch &amp; courier fulfillment</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmitOrder} className="p-6">
            {errorMsg && (
              <div className="mb-6 p-3.5 bg-[#FEF3F2] border border-[#FECDCA] rounded-lg text-xs text-[#D92D20] flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Delivery & Payment Details */}
              <div className="lg:col-span-7 space-y-6">
                {/* Contact & Athlete Info */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#245BFF]" />
                    <span>Athlete Contact &amp; Delivery Destination</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-600 mb-1 font-medium">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Dennis Onyango"
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-600 mb-1 font-medium">Phone Number (MTN/Airtel) *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 0770 123 456"
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-600 mb-1 font-medium">District / Region *</label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none cursor-pointer"
                      >
                        {UGANDAN_DISTRICTS.map((d) => (
                          <option key={d.name} value={d.name}>
                            {d.name} ({formatUGX(d.fee)} delivery)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-600 mb-1 font-medium">Delivery Address / Club Facility *</label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="e.g. Plot 4 Kyadondo Road, Nakasero"
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="text-xs">
                    <label className="block text-slate-600 mb-1 font-medium">Special Delivery Notes</label>
                    <input
                      type="text"
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder="e.g. Leave with gate security at stadium entrance"
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Payment Selection */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    <Banknote className="w-3.5 h-3.5 text-[#245BFF]" />
                    <span>Select Ugandan Payment Method</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {/* Cash on Doorstep */}
                    <div
                      onClick={() => setPaymentMethod('cod')}
                      className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                        paymentMethod === 'cod'
                          ? 'border-[#245BFF] bg-[#EEF3FF] shadow-2xs'
                          : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#111111]">Cash on Delivery</span>
                        <Banknote className="w-4 h-4 text-[#245BFF]" />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Inspect match gear on arrival and pay cash directly to the courier.
                      </p>
                    </div>

                    {/* Mobile Money */}
                    <div
                      onClick={() => setPaymentMethod('mobile_money')}
                      className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                        paymentMethod === 'mobile_money'
                          ? 'border-[#245BFF] bg-[#EEF3FF] shadow-2xs'
                          : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#111111]">Mobile Money</span>
                        <Smartphone className="w-4 h-4 text-[#245BFF]" />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        MTN MoMo (*165#) or Airtel Money (*185#) prompt sent upon dispatch.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Order Review & Pricing */}
              <div className="lg:col-span-5 bg-[#F8FAFC] p-5 rounded-xl border border-slate-200 space-y-4">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Order Summary ({items.length} items)
                </h3>

                <div className="max-h-56 overflow-y-auto space-y-3 divide-y divide-slate-200/60 pr-1">
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className="pt-3 first:pt-0 flex items-center gap-3">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 object-cover rounded-md border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 text-xs">
                        <p className="font-bold text-[#111111] line-clamp-1">{product.name}</p>
                        <p className="text-[11px] text-slate-500">Qty: {quantity} × {formatUGX(product.price)}</p>
                      </div>
                      <span className="text-xs font-bold text-[#111111] tabular-nums">
                        {formatUGX(product.price * quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Fee Breakdown */}
                <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Gear Subtotal</span>
                    <span className="font-medium text-[#111111] tabular-nums">{formatUGX(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery ({district})</span>
                    <span className="font-medium text-[#111111] tabular-nums">
                      {deliveryFee === 0 ? (
                        <span className="text-[#16803C] font-semibold">FREE (Central Promo)</span>
                      ) : (
                        formatUGX(deliveryFee)
                      )}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline font-black text-sm">
                    <span className="text-[#111111]">Total in UGX</span>
                    <span className="text-lg text-[#245BFF] tabular-nums">{formatUGX(totalAmount)}</span>
                  </div>
                </div>

                {/* Submit Action in Vivid Blue */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 btn-vivid-blue rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Confirming Order...</span>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Confirm &amp; Place Order · {formatUGX(totalAmount)}</span>
                    </>
                  )}
                </button>

                <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                  By confirming, your order will be instantly registered in the athlete store fulfillment queue.
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
