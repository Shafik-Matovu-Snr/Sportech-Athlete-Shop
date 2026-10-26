import React, { useState } from 'react';
import { X, CheckCircle, MapPin, CreditCard, Banknote, Smartphone, Trophy, AlertCircle, Zap, ShieldCheck, Copy, Check, Truck, Building2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { UGANDAN_DISTRICTS } from '../../data/initialProducts';
import { formatUGX, generateOrderNumber } from '../../utils/format';
import { Order, OrderItemSnapshot, PaymentMethod, PickupLocation, FulfillmentType } from '../../types';
import { placeOrder } from '../../services/products';
import { BrandLogo } from '../layout/BrandLogo';
import { paymentConfigService } from '../../services/paymentConfig';
import { initiateFlutterwavePayment } from '../../utils/paymentGateway';
import { pickupLocationsService } from '../../services/pickupLocations';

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

  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('delivery');
  const [pickupLocations, setPickupLocations] = useState<PickupLocation[]>(() =>
    pickupLocationsService.getLocalPickupLocations().filter((l) => l.isActive)
  );
  const [selectedPickupId, setSelectedPickupId] = useState<string>(() => {
    const active = pickupLocationsService.getLocalPickupLocations().filter((l) => l.isActive);
    return active.length > 0 ? active[0].id : '';
  });

  const [fullName, setFullName] = useState(userProfile?.fullName || user?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phoneNumber || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState(userProfile?.defaultDeliveryAddress || '');
  const [district, setDistrict] = useState(userProfile?.district || UGANDAN_DISTRICTS[0].name);
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mtn_momo_direct');
  const [telcoTransactionId, setTelcoTransactionId] = useState('');
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync profile data when user changes or opens
  React.useEffect(() => {
    if (userProfile || user) {
      setFullName(userProfile?.fullName || user?.displayName || '');
      setPhone(userProfile?.phoneNumber || '');
      setEmail(user?.email || '');
      setAddress(userProfile?.defaultDeliveryAddress || '');
      setDistrict(userProfile?.district || UGANDAN_DISTRICTS[0].name);
    }
  }, [user, userProfile]);

  // Load store owner's payment gateway configurations & pickup locations
  const [paymentConfig, setPaymentConfig] = useState(() => paymentConfigService.getPaymentConfig());

  React.useEffect(() => {
    paymentConfigService.syncFromFirestore().then((cfg) => {
      setPaymentConfig(cfg);
      if (!cfg.flutterwave.enabled && paymentMethod === 'flutterwave') {
        setPaymentMethod('mtn_momo_direct');
      }
    });

    pickupLocationsService.fetchPickupLocations().then((locs) => {
      const active = locs.filter((l) => l.isActive);
      setPickupLocations(active);
      if (active.length > 0 && !selectedPickupId) {
        setSelectedPickupId(active[0].id);
      }
    });

    const handleUpdate = () => {
      const cfg = paymentConfigService.getPaymentConfig();
      setPaymentConfig(cfg);
      if (!cfg.flutterwave.enabled && paymentMethod === 'flutterwave') {
        setPaymentMethod('mtn_momo_direct');
      }
    };

    const handleLocsUpdate = () => {
      const active = pickupLocationsService.getLocalPickupLocations().filter((l) => l.isActive);
      setPickupLocations(active);
    };

    window.addEventListener('sportech_payment_config_updated', handleUpdate);
    window.addEventListener('sportech_pickup_locations_updated', handleLocsUpdate);
    return () => {
      window.removeEventListener('sportech_payment_config_updated', handleUpdate);
      window.removeEventListener('sportech_pickup_locations_updated', handleLocsUpdate);
    };
  }, []);

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLabel(label);
    setTimeout(() => setCopiedLabel(null), 2000);
  };

  const handleFillTestId = () => {
    const prefix = paymentMethod === 'airtel_direct' ? 'AIRTEL-UG' : 'MTN-UG';
    const randomCode = Math.floor(100000 + Math.random() * 900000);
    setTelcoTransactionId(`${prefix}-${randomCode}`);
  };

  if (!isOpen) return null;

  const selectedDistrictData = UGANDAN_DISTRICTS.find((d) => d.name === district) || UGANDAN_DISTRICTS[0];
  const isFreeDelivery = district.includes('Kampala Central') && subtotal >= 250000;
  const deliveryFee = fulfillmentType === 'pickup' ? 0 : (isFreeDelivery ? 0 : selectedDistrictData.fee);
  const totalAmount = subtotal + deliveryFee;

  const activePickupLocation = pickupLocations.find((l) => l.id === selectedPickupId) || pickupLocations[0];

  const createOrderRecord = async (
    status: 'paid' | 'pending_verification' | 'cod_confirmed',
    txnRef?: string,
    gatewayName?: string
  ): Promise<Order> => {
    if (fulfillmentType === 'delivery') {
      await updateDeliveryAddress(address, district, phone);
    }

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

    const orderNumber = generateOrderNumber();

    const newOrder: Order = {
      orderNumber,
      customerId: user!.uid,
      customerEmail: user!.email || email,
      customerName: fullName,
      customerPhone: phone,
      fulfillmentType,
      pickupLocationId: fulfillmentType === 'pickup' ? activePickupLocation?.id : undefined,
      pickupLocationName: fulfillmentType === 'pickup' ? activePickupLocation?.name : undefined,
      pickupLocationAddress: fulfillmentType === 'pickup' ? `${activePickupLocation?.address}, ${activePickupLocation?.district}` : undefined,
      pickupContactPhone: fulfillmentType === 'pickup' ? activePickupLocation?.contactPhone : undefined,
      deliveryAddress: fulfillmentType === 'pickup' ? `Station Pickup: ${activePickupLocation?.name} (${activePickupLocation?.address})` : address,
      district: fulfillmentType === 'pickup' ? (activePickupLocation?.district || 'Kampala Central') : district,
      deliveryInstructions: instructions,
      items: JSON.stringify(itemSnapshots),
      subtotal,
      deliveryFee,
      totalAmount,
      currency: 'UGX',
      paymentMethod,
      paymentStatus: status,
      orderStatus: 'pending',
      transactionReference: txnRef || (status === 'cod_confirmed' ? `COD-${orderNumber}` : undefined),
      paymentGateway: gatewayName || (paymentMethod === 'flutterwave' ? 'Flutterwave' : paymentMethod === 'mtn_momo_direct' ? 'Direct MTN MoMoPay' : paymentMethod === 'airtel_direct' ? 'Direct Airtel Pay' : 'Cash on Delivery'),
      settlementStatus: status === 'paid' ? 'unsettled' : 'pending_verification',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const orderId = await placeOrder(newOrder);
    return { ...newOrder, id: orderId };
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      onRequireAuth();
      return;
    }

    if (!fullName.trim() || !phone.trim()) {
      setErrorMsg('Please enter your full name and phone number.');
      return;
    }

    if (fulfillmentType === 'delivery' && !address.trim()) {
      setErrorMsg('Please enter your delivery address.');
      return;
    }

    if (fulfillmentType === 'pickup' && !activePickupLocation) {
      setErrorMsg('No active pickup point is currently available. Please select Doorstep Courier.');
      return;
    }

    if (items.length === 0) {
      setErrorMsg('Your bag is empty.');
      return;
    }

    // Direct MoMo requires a transaction reference
    if ((paymentMethod === 'mtn_momo_direct' || paymentMethod === 'airtel_direct') && !telcoTransactionId.trim()) {
      setErrorMsg('Please enter your Telco Transaction ID / SMS code from your Mobile Money transfer to verify payment.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (paymentMethod === 'flutterwave') {
        // Trigger automated real / test Flutterwave checkout
        const tempOrderNumber = generateOrderNumber();
        initiateFlutterwavePayment({
          orderNumber: tempOrderNumber,
          totalAmount,
          customerName: fullName,
          customerEmail: user.email || email || 'athlete@sportech.ug',
          customerPhone: phone,
          currency: 'UGX',
          onSuccess: async (paymentData) => {
            try {
              const placedOrder = await createOrderRecord('paid', paymentData.transactionReference, 'Flutterwave');
              clearCart();
              setIsSubmitting(false);
              onOrderSuccess(placedOrder);
            } catch (err: unknown) {
              console.error('Failed to save order after payment success:', err);
              setErrorMsg('Payment succeeded, but recording the order encountered an issue. Please contact support.');
              setIsSubmitting(false);
            }
          },
          onError: (errMsg) => {
            setErrorMsg(errMsg || 'Transaction could not be completed.');
            setIsSubmitting(false);
          },
          onCancel: () => {
            setIsSubmitting(false);
          },
        });
        return;
      }

      if (paymentMethod === 'mtn_momo_direct' || paymentMethod === 'airtel_direct') {
        const placedOrder = await createOrderRecord('pending_verification', telcoTransactionId.trim(), paymentMethod === 'mtn_momo_direct' ? 'MTN MoMoPay Till' : 'Airtel Pay Till');
        clearCart();
        onOrderSuccess(placedOrder);
        return;
      }

      // Default COD
      const placedOrder = await createOrderRecord('cod_confirmed', undefined, 'Cash on Delivery');
      clearCart();
      onOrderSuccess(placedOrder);
    } catch (err: unknown) {
      console.error('Checkout error:', err);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to submit order. Please retry.');
    } finally {
      if (paymentMethod !== 'flutterwave') {
        setIsSubmitting(false);
      }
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
                <p className="text-xs text-slate-500">Official Kampala dispatch &amp; station pickup fulfillment</p>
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
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#245BFF]" />
                      <span>Athlete Contact &amp; Fulfillment Method</span>
                    </h3>
                  </div>

                  {/* Fulfillment Method Toggle */}
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      onClick={() => setFulfillmentType('delivery')}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-2.5 ${
                        fulfillmentType === 'delivery'
                          ? 'border-[#245BFF] bg-[#EEF3FF] shadow-2xs'
                          : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
                      }`}
                    >
                      <div className={`p-2 rounded-lg shrink-0 ${fulfillmentType === 'delivery' ? 'bg-[#245BFF] text-white' : 'bg-slate-200 text-slate-600'}`}>
                        <Truck className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-xs block text-[#111111]">Doorstep Courier</span>
                        <span className="text-[10px] text-slate-500">Delivered to club / home</span>
                      </div>
                    </div>

                    <div
                      onClick={() => setFulfillmentType('pickup')}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-2.5 ${
                        fulfillmentType === 'pickup'
                          ? 'border-[#245BFF] bg-[#EEF3FF] shadow-2xs'
                          : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
                      }`}
                    >
                      <div className={`p-2 rounded-lg shrink-0 ${fulfillmentType === 'pickup' ? 'bg-[#245BFF] text-white' : 'bg-slate-200 text-slate-600'}`}>
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-[#111111]">Station Pickup</span>
                          <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded">
                            FREE (0 UGX)
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500">Collect at Sportech Point</span>
                      </div>
                    </div>
                  </div>

                  {/* Customer Contact Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-600 mb-1 font-medium">Full Name (Collector / Athlete) *</label>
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

                  {/* DOORSTEP COURIER INPUTS */}
                  {fulfillmentType === 'delivery' && (
                    <div className="space-y-3 animate-in fade-in duration-150">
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
                          <label className="block text-slate-600 mb-1 font-medium">Delivery Address / Facility *</label>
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
                  )}

                  {/* STATION PICKUP POINT SELECTOR */}
                  {fulfillmentType === 'pickup' && (
                    <div className="space-y-2.5 animate-in fade-in duration-150 text-xs">
                      <label className="block text-slate-700 font-bold mb-1">
                        Select Sportech Pickup Point (Free Collection) *
                      </label>

                      {pickupLocations.length === 0 ? (
                        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs">
                          No active pickup points available at this moment. Please choose Doorstep Courier.
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                          {pickupLocations.map((loc) => {
                            const isSelected = selectedPickupId === loc.id;
                            return (
                              <div
                                key={loc.id}
                                onClick={() => setSelectedPickupId(loc.id)}
                                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                                  isSelected
                                    ? 'border-[#245BFF] bg-blue-50/60 ring-1 ring-[#245BFF]'
                                    : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
                                }`}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-bold text-xs text-[#111111] flex items-center gap-1.5">
                                    <Building2 className="w-3.5 h-3.5 text-[#245BFF]" />
                                    <span>{loc.name}</span>
                                  </span>
                                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                                    0 UGX FEE
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-600 flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span>{loc.address}</span>
                                </p>
                                <div className="flex items-center gap-3 text-[10px] text-slate-500 mt-1 font-medium">
                                  <span>Hours: {loc.operatingHours}</span>
                                  <span>·</span>
                                  <span>Attendant: {loc.contactPerson || loc.contactPhone}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {activePickupLocation && (
                        <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-[11px] text-emerald-950">
                          <span className="font-bold">Collection Instructions: </span>
                          <span>{activePickupLocation.instructions || 'Bring your Order Number to the collection desk upon arrival.'}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Payment Selection */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                      <Banknote className="w-3.5 h-3.5 text-[#245BFF]" />
                      <span>Select Real Payment Method (UGX)</span>
                    </h3>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-semibold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      Direct Merchant Settlement
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    {/* Option 1: Direct MTN MoMoPay (*165*3#) */}
                    {paymentConfig.directMoMo.enabled && (
                      <div
                        onClick={() => setPaymentMethod('mtn_momo_direct')}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'mtn_momo_direct'
                            ? 'border-amber-400 bg-amber-50/50 shadow-2xs'
                            : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#111111]">Direct MTN MoMoPay Till</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-900 font-mono">
                              *165*3#
                            </span>
                          </div>
                          <span className="text-[11px] font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                            Till: {paymentConfig.directMoMo.mtnMerchantCode}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Transfer directly to merchant till <span className="font-semibold text-slate-800">({paymentConfig.directMoMo.mtnAccountName})</span>. No gateway fees.
                        </p>
                      </div>
                    )}

                    {/* Option 2: Direct Airtel Pay (*185*9#) */}
                    {paymentConfig.directMoMo.enabled && (
                      <div
                        onClick={() => setPaymentMethod('airtel_direct')}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'airtel_direct'
                            ? 'border-red-400 bg-red-50/50 shadow-2xs'
                            : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#111111]">Direct Airtel Money Pay</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-500 text-white font-mono">
                              *185*9#
                            </span>
                          </div>
                          <span className="text-[11px] font-mono font-bold text-red-900 bg-red-100 px-2 py-0.5 rounded">
                            Till: {paymentConfig.directMoMo.airtelMerchantCode}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Transfer directly to merchant code <span className="font-semibold text-slate-800">({paymentConfig.directMoMo.airtelAccountName})</span>.
                        </p>
                      </div>
                    )}

                    {/* Option 3: Automated Mobile Money & Card (Flutterwave - Only when enabled and configured) */}
                    {paymentConfig.flutterwave.enabled && paymentConfig.flutterwave.publicKey?.trim() && (
                      <div
                        onClick={() => setPaymentMethod('flutterwave')}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'flutterwave'
                            ? 'border-[#245BFF] bg-[#EEF3FF] shadow-2xs'
                            : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#111111]">Online Mobile Money &amp; Card Gateway</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-[#245BFF]">
                              Flutterwave
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>Instant Prompt</span>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          Enter your phone number to receive a direct USSD pin prompt on your device.
                        </p>
                      </div>
                    )}

                    {/* Option 4: Cash on Delivery */}
                    {paymentConfig.codEnabled && (
                      <div
                        onClick={() => setPaymentMethod('cod')}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'cod'
                            ? 'border-[#245BFF] bg-[#EEF3FF] shadow-2xs'
                            : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-[#111111]">Cash on Delivery (Kampala Central)</span>
                          <Banknote className="w-4 h-4 text-[#245BFF]" />
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Inspect match gear on arrival and pay cash directly to courier.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Direct Till Dial & Reference Input Box */}
                  {(paymentMethod === 'mtn_momo_direct' || paymentMethod === 'airtel_direct') && (
                    <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3.5 animate-in fade-in duration-200 text-left">
                      <div className="text-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-amber-950 uppercase tracking-wide text-[11px]">
                            {paymentMethod === 'mtn_momo_direct' ? 'MTN MoMoPay Instructions' : 'Airtel Money Pay Instructions'}
                          </span>
                          <span className="text-[10px] text-amber-800 bg-white px-2 py-0.5 rounded border border-amber-300 font-semibold">
                            Account: {paymentMethod === 'mtn_momo_direct' ? paymentConfig.directMoMo.mtnAccountName : paymentConfig.directMoMo.airtelAccountName}
                          </span>
                        </div>

                        <div className="space-y-1.5 text-[11px] text-amber-950 bg-white/70 p-3 rounded-lg border border-amber-200/80">
                          <div className="flex items-center justify-between">
                            <span>
                              1. Dial USSD Code:{' '}
                              <strong className="font-mono text-slate-900 bg-white px-1.5 py-0.5 rounded border border-amber-200">
                                {paymentMethod === 'mtn_momo_direct' ? '*165*3#' : '*185*9#'}
                              </strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(paymentMethod === 'mtn_momo_direct' ? '*165*3#' : '*185*9#', 'dial')}
                              className="text-[10px] text-[#245BFF] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                            >
                              {copiedLabel === 'dial' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedLabel === 'dial' ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>

                          <div className="flex items-center justify-between">
                            <span>
                              2. Enter Merchant Code:{' '}
                              <strong className="font-mono text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                                {paymentMethod === 'mtn_momo_direct' ? paymentConfig.directMoMo.mtnMerchantCode : paymentConfig.directMoMo.airtelMerchantCode}
                              </strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(paymentMethod === 'mtn_momo_direct' ? paymentConfig.directMoMo.mtnMerchantCode : paymentConfig.directMoMo.airtelMerchantCode, 'till')}
                              className="text-[10px] text-[#245BFF] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                            >
                              {copiedLabel === 'till' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedLabel === 'till' ? 'Copied' : 'Copy Code'}</span>
                            </button>
                          </div>

                          <div className="flex items-center justify-between">
                            <span>
                              3. Enter Exact Amount:{' '}
                              <strong className="font-bold text-[#245BFF]">
                                {formatUGX(totalAmount)}
                              </strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(totalAmount.toString(), 'amount')}
                              className="text-[10px] text-[#245BFF] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                            >
                              {copiedLabel === 'amount' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedLabel === 'amount' ? 'Copied' : 'Copy Amount'}</span>
                            </button>
                          </div>

                          <div className="text-slate-600 text-[10px] pt-1 border-t border-amber-200/50">
                            4. Enter your Mobile Money PIN on your phone to complete the transaction.
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-bold text-amber-950">
                            Telco Transaction ID / SMS Reference *
                          </label>
                          <button
                            type="button"
                            onClick={handleFillTestId}
                            className="text-[10px] font-bold text-[#245BFF] hover:text-[#1d4ed8] bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded cursor-pointer transition-colors"
                            title="Generate a test transaction reference to test the purchase immediately"
                          >
                            🧪 Use Test Reference ID
                          </button>
                        </div>
                        <input
                          type="text"
                          required
                          value={telcoTransactionId}
                          onChange={(e) => setTelcoTransactionId(e.target.value)}
                          placeholder="e.g. MP261025.1420.A01928 or click 'Use Test Reference ID'"
                          className="w-full bg-white border border-amber-300 rounded-lg p-2.5 text-xs text-slate-900 font-mono font-semibold focus:border-[#245BFF] focus:outline-none"
                        />
                        <p className="text-[10px] text-amber-850 mt-1 flex items-center justify-between">
                          <span>Enter the reference received in the SMS receipt, or use test ID for trial.</span>
                          {telcoTransactionId && (
                            <span className="text-emerald-700 font-semibold font-mono text-[9px] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              ✓ Reference captured
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  )}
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
                    <span>{fulfillmentType === 'pickup' ? 'Station Pickup Fee' : `Delivery (${district})`}</span>
                    <span className="font-medium text-[#111111] tabular-nums">
                      {fulfillmentType === 'pickup' ? (
                        <span className="text-[#16803C] font-semibold">FREE (0 UGX)</span>
                      ) : deliveryFee === 0 ? (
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
                    <span>Processing Payment &amp; Order...</span>
                  ) : paymentMethod === 'flutterwave' ? (
                    <>
                      <Zap className="w-4 h-4 fill-white" />
                      <span>Proceed to Pay {formatUGX(totalAmount)} (MoMo / Card)</span>
                    </>
                  ) : paymentMethod === 'mtn_momo_direct' || paymentMethod === 'airtel_direct' ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Submit Order with MoMo Txn ID · {formatUGX(totalAmount)}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Confirm Cash on Delivery · {formatUGX(totalAmount)}</span>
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
