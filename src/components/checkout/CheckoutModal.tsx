import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle,
  MapPin,
  CreditCard,
  Smartphone,
  AlertCircle,
  ShieldCheck,
  Copy,
  Check,
  Truck,
  Building2,
  RefreshCw,
  Lock,
  ArrowRight,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Info,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { UGANDAN_DISTRICTS } from '../../data/initialProducts';
import { formatUGX, generateOrderNumber } from '../../utils/format';
import { Order, OrderItemSnapshot, PaymentMethod, PickupLocation, FulfillmentType } from '../../types';
import { placeOrder } from '../../services/products';
import { BrandLogo } from '../layout/BrandLogo';
import { paymentConfigService } from '../../services/paymentConfig';
import { pickupLocationsService } from '../../services/pickupLocations';
import { pesapalService, PesaPalServerConfig } from '../../services/pesapal';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
  onRequireAuth: () => void;
}

type PesaPalFlowState = 'ready' | 'submitting' | 'redirecting' | 'verifying' | 'failed' | 'cancelled';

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

  // Payment Selection: Strictly Merchant Code & PesaPal API 3.0
  const [paymentOption, setPaymentOption] = useState<'option1_merchant_code' | 'option2_pesapal'>('option1_merchant_code');

  // Option 1: Direct Merchant Code State
  const [manualTelco, setManualTelco] = useState<'mtn' | 'airtel'>('mtn');
  const [telcoTransactionId, setTelcoTransactionId] = useState('');

  // Option 2: PesaPal API 3.0 State
  const [pesapalServerConfig, setPesapalServerConfig] = useState<PesaPalServerConfig | null>(null);
  const [pesapalFlowState, setPesapalFlowState] = useState<PesaPalFlowState>('ready');
  const [pesapalOrderTrackingId, setPesapalOrderTrackingId] = useState<string | null>(null);
  const [pesapalMerchantRef, setPesapalMerchantRef] = useState<string | null>(null);
  const [pesapalRedirectUrl, setPesapalRedirectUrl] = useState<string | null>(null);
  const [pesapalErrorDetails, setPesapalErrorDetails] = useState<string | null>(null);

  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync profile data when user changes or modal opens
  useEffect(() => {
    if (userProfile || user) {
      setFullName(userProfile?.fullName || user?.displayName || '');
      setPhone(userProfile?.phoneNumber || '');
      setEmail(user?.email || '');
      setAddress(userProfile?.defaultDeliveryAddress || '');
      setDistrict(userProfile?.district || UGANDAN_DISTRICTS[0].name);
    }
  }, [user, userProfile]);

  // Load payment config & pickup locations
  const [paymentConfig, setPaymentConfig] = useState(() => paymentConfigService.getPaymentConfig());

  useEffect(() => {
    paymentConfigService.syncFromFirestore().then((cfg) => {
      setPaymentConfig(cfg);
    });

    // Check PesaPal server readiness
    pesapalService.getConfig().then((cfg) => {
      setPesapalServerConfig(cfg);
    });

    pickupLocationsService.fetchPickupLocations().then((locs) => {
      const active = locs.filter((l) => l.isActive);
      setPickupLocations(active);
      if (active.length > 0 && !selectedPickupId) {
        setSelectedPickupId(active[0].id);
      }
    });

    const handleUpdate = () => setPaymentConfig(paymentConfigService.getPaymentConfig());
    const handleLocsUpdate = () => {
      setPickupLocations(pickupLocationsService.getLocalPickupLocations().filter((l) => l.isActive));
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
    const prefix = manualTelco === 'airtel' ? 'AIRTEL-UG' : 'MTN-UG';
    const randomCode = Math.floor(100000 + Math.random() * 900000);
    setTelcoTransactionId(`${prefix}-${randomCode}`);
  };

  if (!isOpen) return null;

  const selectedDistrictData = UGANDAN_DISTRICTS.find((d) => d.name === district) || UGANDAN_DISTRICTS[0];
  const isFreeDelivery = district.includes('Kampala Central') && subtotal >= 250000;
  const deliveryFee = fulfillmentType === 'pickup' ? 0 : isFreeDelivery ? 0 : selectedDistrictData.fee;
  const totalAmount = subtotal + deliveryFee;

  const activePickupLocation = pickupLocations.find((l) => l.id === selectedPickupId) || pickupLocations[0];

  // Verified Merchant Codes
  const mtnMerchantCode = paymentConfig.directMoMo.mtnMerchantCode || '848539912';
  const airtelMerchantCode = paymentConfig.directMoMo.airtelMerchantCode || '7271163';
  const mtnAccountName = paymentConfig.directMoMo.mtnAccountName || 'SPORTECH ATHLETE SHOP';
  const airtelAccountName = paymentConfig.directMoMo.airtelAccountName || 'SPORTECH ATHLETE SHOP';

  // USSD Dial string for Option 1
  const ussdDialUri =
    manualTelco === 'mtn'
      ? `tel:*165*3*${mtnMerchantCode}*${totalAmount}%23`
      : `tel:*185*9*${airtelMerchantCode}*${totalAmount}%23`;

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

  const createOrderRecord = async (
    method: PaymentMethod,
    status: 'paid' | 'pending_verification' | 'pending',
    txnRef?: string,
    gatewayName?: string
  ): Promise<Order> => {
    if (fulfillmentType === 'delivery') {
      await updateDeliveryAddress(address, district, phone);
    }

    const orderNumber = generateOrderNumber();

    const newOrder: Order = {
      orderNumber,
      customerId: user?.uid || 'guest_athlete',
      customerEmail: user?.email || email,
      customerName: fullName,
      customerPhone: phone,
      fulfillmentType,
      pickupLocationId: fulfillmentType === 'pickup' ? activePickupLocation?.id : undefined,
      pickupLocationName: fulfillmentType === 'pickup' ? activePickupLocation?.name : undefined,
      pickupLocationAddress:
        fulfillmentType === 'pickup'
          ? `${activePickupLocation?.address}, ${activePickupLocation?.district}`
          : undefined,
      pickupContactPhone: fulfillmentType === 'pickup' ? activePickupLocation?.contactPhone : undefined,
      deliveryAddress:
        fulfillmentType === 'pickup'
          ? `Station Pickup: ${activePickupLocation?.name} (${activePickupLocation?.address})`
          : address,
      district: fulfillmentType === 'pickup' ? activePickupLocation?.district || 'Kampala Central' : district,
      deliveryInstructions: instructions,
      items: JSON.stringify(itemSnapshots),
      subtotal,
      deliveryFee,
      totalAmount,
      currency: 'UGX',
      paymentMethod: method,
      paymentStatus: status,
      orderStatus: 'pending',
      transactionReference: txnRef,
      paymentGateway: gatewayName,
      settlementStatus: status === 'paid' ? 'unsettled' : 'pending_verification',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const orderId = await placeOrder(newOrder);
    return { ...newOrder, id: orderId };
  };

  // -------------------------------------------------------------
  // Option 1: Manual Merchant Code Submit
  // -------------------------------------------------------------
  const handleMerchantCodeSubmit = async (e: React.FormEvent) => {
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
      setErrorMsg('No active pickup point is currently available. Please choose Doorstep Courier.');
      return;
    }

    if (items.length === 0) {
      setErrorMsg('Your bag is empty.');
      return;
    }

    if (!telcoTransactionId.trim()) {
      setErrorMsg(
        'Please enter your Telco Transaction ID / SMS code from your Mobile Money transfer to verify payment.'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const method: PaymentMethod = manualTelco === 'airtel' ? 'airtel_direct' : 'mtn_momo_direct';
      const gateway =
        manualTelco === 'airtel'
          ? `Direct Airtel Pay Till (${airtelMerchantCode})`
          : `Direct MTN MoMoPay Till (${mtnMerchantCode})`;

      const placedOrder = await createOrderRecord(
        method,
        'pending_verification',
        telcoTransactionId.trim(),
        gateway
      );
      clearCart();
      setIsSubmitting(false);
      onOrderSuccess(placedOrder);
    } catch (err: unknown) {
      console.error('Failed to submit merchant code order:', err);
      setErrorMsg('Failed to record order. Please try again or contact support.');
      setIsSubmitting(false);
    }
  };

  // -------------------------------------------------------------
  // Option 2: PesaPal API 3.0 Payment Initiation
  // -------------------------------------------------------------
  const handleInitiatePesaPal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setPesapalErrorDetails(null);

    if (!user) {
      onRequireAuth();
      return;
    }

    if (!fullName.trim() || !phone.trim()) {
      setErrorMsg('Please enter your full name and mobile phone number.');
      return;
    }

    if (fulfillmentType === 'delivery' && !address.trim()) {
      setErrorMsg('Please enter your delivery address.');
      return;
    }

    if (items.length === 0) {
      setErrorMsg('Your bag is empty.');
      return;
    }

    setIsSubmitting(true);
    setPesapalFlowState('submitting');

    try {
      const tempOrderNumber = generateOrderNumber();

      const result = await pesapalService.submitOrder({
        orderNumber: tempOrderNumber,
        totalAmount,
        deliveryFee,
        customerName: fullName,
        customerEmail: user.email || email || 'athlete@sportech.ug',
        customerPhone: phone,
        deliveryAddress: fulfillmentType === 'pickup' ? `Station Pickup: ${activePickupLocation?.name}` : address,
        district: fulfillmentType === 'pickup' ? activePickupLocation?.district || 'Kampala Central' : district,
        fulfillmentType,
        pickupLocationId: fulfillmentType === 'pickup' ? activePickupLocation?.id : undefined,
        customerId: user.uid,
        items: itemSnapshots,
      });

      if (!result.success || !result.redirectUrl) {
        setIsSubmitting(false);
        setPesapalFlowState('failed');
        setPesapalErrorDetails(
          result.error ||
            'PesaPal payment could not be initiated. If sandbox keys are not yet configured in Secret Manager, please pay using Option 1 (Merchant Code).'
        );
        return;
      }

      setPesapalOrderTrackingId(result.orderTrackingId || null);
      setPesapalMerchantRef(result.merchantReference || null);
      setPesapalRedirectUrl(result.redirectUrl);
      setPesapalFlowState('redirecting');

      // Store in session storage so customer return can automatically verify
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(
          'sportech_pending_pesapal',
          JSON.stringify({
            orderNumber: tempOrderNumber,
            trackingId: result.orderTrackingId,
            merchantRef: result.merchantReference,
            totalAmount,
          })
        );
      }

      // Redirect customer to PesaPal hosted checkout
      window.location.href = result.redirectUrl;
    } catch (err: unknown) {
      console.error('PesaPal submission error:', err);
      setIsSubmitting(false);
      setPesapalFlowState('failed');
      setPesapalErrorDetails(err instanceof Error ? err.message : 'Unknown PesaPal initialization error');
    }
  };

  // Re-check PesaPal status manually
  const handleCheckPesaPalStatus = async () => {
    if (!pesapalOrderTrackingId) return;
    setPesapalFlowState('verifying');

    try {
      const res = await pesapalService.checkStatus(pesapalOrderTrackingId, pesapalMerchantRef || undefined);
      if (res.paymentStatus === 'paid') {
        const orderRef = pesapalMerchantRef || generateOrderNumber();
        const placedOrder = await createOrderRecord(
          'pesapal',
          'paid',
          res.confirmationCode || pesapalOrderTrackingId,
          `PesaPal API 3.0 (${res.paymentMethod || 'Mobile Money'})`
        );
        clearCart();
        onOrderSuccess(placedOrder);
      } else if (res.paymentStatus === 'failed') {
        setPesapalFlowState('failed');
        setPesapalErrorDetails(
          res.statusDescription || 'Payment declined by mobile network. Please verify your balance and retry.'
        );
      } else {
        setPesapalFlowState('redirecting');
      }
    } catch {
      setPesapalFlowState('redirecting');
    }
  };

  const handleRetryPesaPal = () => {
    setPesapalFlowState('ready');
    setPesapalErrorDetails(null);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full my-6 shadow-2xl border border-slate-200 overflow-hidden text-left flex flex-col max-h-[92vh]">
        {/* MODAL HEADER */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 shrink-0">
          <div className="flex items-center gap-3">
            <BrandLogo variant="compact" />
            <div>
              <h2 className="text-base font-black text-slate-900 tracking-tight font-serif">
                Checkout &amp; Payment
              </h2>
              <p className="text-[11px] text-slate-500">
                Official Sportech Athlete Equipment Dispatch · Kampala, Uganda
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* PESAPAL REDIRECTING / VERIFYING OVERLAY STATE */}
          {pesapalFlowState === 'redirecting' && (
            <div className="p-5 rounded-2xl bg-blue-50/80 border border-blue-200 space-y-4 text-center animate-in fade-in">
              <div className="w-12 h-12 rounded-2xl bg-[#245BFF] text-white flex items-center justify-center mx-auto shadow-md">
                <RefreshCw className="w-6 h-6 animate-spin" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Redirecting to PesaPal API 3.0 Checkout</h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Please complete authorization on the secure PesaPal gateway using MTN MoMo or Airtel Money.
                </p>
              </div>

              {pesapalOrderTrackingId && (
                <div className="text-[11px] font-mono text-slate-600 bg-white/80 p-2 rounded-lg border border-blue-100 max-w-sm mx-auto">
                  Tracking ID: <strong>{pesapalOrderTrackingId}</strong>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {pesapalRedirectUrl && (
                  <a
                    href={pesapalRedirectUrl}
                    className="px-4 py-2 bg-[#245BFF] text-white rounded-xl text-xs font-bold hover:bg-[#1d4ed8] transition-all flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Open PesaPal Gateway Page</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleCheckPesaPalStatus}
                  className="px-4 py-2 bg-white text-slate-800 border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#245BFF]" />
                  <span>I Completed Payment · Verify Now</span>
                </button>
                <button
                  type="button"
                  onClick={handleRetryPesaPal}
                  className="px-3 py-2 text-slate-500 hover:text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel / Return
                </button>
              </div>
            </div>
          )}

          {/* PESAPAL FAILED STATE */}
          {pesapalFlowState === 'failed' && (
            <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-3 animate-in fade-in">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-rose-900">PesaPal Payment Notice</h4>
                  <p className="text-xs text-rose-700 leading-relaxed">
                    {pesapalErrorDetails ||
                      'Payment authorization could not be completed. You can retry with PesaPal or pay instantly using Option 1 (Merchant Code).'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRetryPesaPal}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  Retry PesaPal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPesapalFlowState('ready');
                    setPaymentOption('option1_merchant_code');
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-white border border-rose-300 text-slate-800 text-xs font-bold hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  Switch to Merchant Code Pay
                </button>
              </div>
            </div>
          )}

          {/* 1. ORDER SUMMARY CARD */}
          <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 pb-2 border-b border-slate-200">
              <span>Order Summary ({items.length} items)</span>
              <span className="font-mono text-slate-900">{formatUGX(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Fulfillment Fee ({fulfillmentType === 'pickup' ? 'Station Pickup' : district})</span>
              <span className="font-mono font-bold text-slate-900">
                {deliveryFee === 0 ? 'FREE' : formatUGX(deliveryFee)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-200">
              <span>Total Payable</span>
              <span className="text-[#245BFF] font-mono text-base">{formatUGX(totalAmount)}</span>
            </div>
          </div>

          {/* 2. FULFILLMENT METHOD */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              1. Choose Fulfillment Method
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFulfillmentType('delivery')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                  fulfillmentType === 'delivery'
                    ? 'border-[#245BFF] bg-blue-50/50 ring-2 ring-[#245BFF]/20 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    fulfillmentType === 'delivery' ? 'bg-[#245BFF] text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900">Doorstep Courier Delivery</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Direct dispatch across Kampala &amp; Greater Uganda.
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFulfillmentType('pickup')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                  fulfillmentType === 'pickup'
                    ? 'border-[#245BFF] bg-blue-50/50 ring-2 ring-[#245BFF]/20 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    fulfillmentType === 'pickup' ? 'bg-[#245BFF] text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900">Pick Up at Station</div>
                  <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                    Free (No courier fee)
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* 3. RECIPIENT INFORMATION */}
          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              2. Athlete Contact &amp; Details
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Shafik Matovu"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#245BFF] bg-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Mobile Money Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0700 888 999 or 0770 123 456"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#245BFF] bg-white font-mono"
                />
              </div>
            </div>

            {fulfillmentType === 'delivery' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">District / Region *</label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#245BFF] bg-white"
                  >
                    {UGANDAN_DISTRICTS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name} ({formatUGX(d.fee)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Street Address / Landmark *</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Plot 12 Lugogo Sports Complex"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#245BFF] bg-white"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Select Pickup Station *</label>
                {pickupLocations.length > 0 ? (
                  <select
                    value={selectedPickupId}
                    onChange={(e) => setSelectedPickupId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#245BFF] bg-white"
                  >
                    {pickupLocations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} — {loc.address} ({loc.district})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 rounded-xl bg-amber-50 text-amber-800 text-xs">
                    No active pickup points configured. Please choose Courier Delivery.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 4. PAYMENT OPTIONS: STRICTLY MERCHANT CODE AND PESAPAL */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                3. Select Payment Method
              </label>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <Lock className="w-3 h-3 text-emerald-600" />
                <span>Bank payments deferred</span>
              </div>
            </div>

            <div className="space-y-3">
              {/* PAYMENT OPTION 1: MERCHANT CODE */}
              <div
                onClick={() => {
                  setPaymentOption('option1_merchant_code');
                  setPesapalFlowState('ready');
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  paymentOption === 'option1_merchant_code'
                    ? 'border-amber-400 bg-amber-50/50 shadow-xs ring-2 ring-amber-300/40'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4 text-amber-600" />
                      <span>Option 1: Pay Using Merchant Code (Till)</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                      Direct MoMoPay
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-mono font-bold text-amber-900 bg-white border border-amber-200 px-1.5 py-0.5 rounded">
                      MTN: {mtnMerchantCode}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-red-700 bg-white border border-red-200 px-1.5 py-0.5 rounded">
                      Airtel: {airtelMerchantCode}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Dial official USSD on your handset (*165*3# for MTN or *185*9# for Airtel), transfer to our merchant till, and enter your Telco Transaction ID below.
                </p>
              </div>

              {/* PAYMENT OPTION 2: PESAPAL API 3.0 (PAUSED / DISABLED FOR NOW) */}
              {paymentConfig.pesapal?.enabled ? (
                <div
                  onClick={() => setPaymentOption('option2_pesapal')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentOption === 'option2_pesapal'
                      ? 'border-[#245BFF] bg-blue-50/50 shadow-xs ring-2 ring-[#245BFF]/30'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#245BFF]" />
                        <span>Option 2: PesaPal API 3.0 (Automated Online Gateway)</span>
                      </span>
                      <span className="text-[9px] font-bold bg-[#245BFF] text-white px-1.5 py-0.5 rounded">
                        ONLINE CHECKOUT
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">
                      MTN &amp; Airtel MoMo
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Redirects to PesaPal's official hosted checkout to pay via MTN Mobile Money or Airtel Money with automated transaction verification and instant IPN receipt.
                  </p>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/80 text-slate-500 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-slate-200 flex items-center justify-center text-slate-400">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-700 block text-xs">Option 2: Automated Gateway (PesaPal / Card)</span>
                      <span className="text-[11px] text-slate-400">Temporarily paused for system upgrade. Please use Option 1 Direct Merchant Code.</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">
                    Paused
                  </span>
                </div>
              )}
            </div>

            {/* DETAILS FOR OPTION 1: MERCHANT CODE */}
            {paymentOption === 'option1_merchant_code' && (
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-3.5 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-amber-950 uppercase tracking-wide">
                    Select Carrier Till:
                  </span>
                  <div className="grid grid-cols-2 gap-2 flex-1">
                    <button
                      type="button"
                      onClick={() => setManualTelco('mtn')}
                      className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        manualTelco === 'mtn'
                          ? 'bg-amber-400 text-slate-900 border border-amber-500 shadow-2xs'
                          : 'bg-white text-slate-700 border border-amber-200'
                      }`}
                    >
                      <span>MTN MoMoPay (*165*3#)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setManualTelco('airtel')}
                      className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        manualTelco === 'airtel'
                          ? 'bg-red-500 text-white border border-red-600 shadow-2xs'
                          : 'bg-white text-slate-700 border border-amber-200'
                      }`}
                    >
                      <span>Airtel Pay (*185*9#)</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-[11px] text-amber-950 bg-white/90 p-3.5 rounded-xl border border-amber-200/80">
                  <div className="flex items-center justify-between">
                    <span>
                      1. Dial USSD Code:{' '}
                      <strong className="font-mono text-slate-900 bg-amber-100/70 px-1.5 py-0.5 rounded border border-amber-300">
                        {manualTelco === 'mtn' ? '*165*3#' : '*185*9#'}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(manualTelco === 'mtn' ? '*165*3#' : '*185*9#', 'dial')}
                      className="text-[10px] text-[#245BFF] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      {copiedLabel === 'dial' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedLabel === 'dial' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span>
                      2. Enter Merchant Code:{' '}
                      <strong className="font-mono text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300 font-bold">
                        {manualTelco === 'mtn' ? mtnMerchantCode : airtelMerchantCode}
                      </strong>
                      <span className="text-[10px] text-slate-500 ml-1">
                        ({manualTelco === 'mtn' ? mtnAccountName : airtelAccountName})
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(manualTelco === 'mtn' ? mtnMerchantCode : airtelMerchantCode, 'code')}
                      className="text-[10px] text-[#245BFF] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      {copiedLabel === 'code' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedLabel === 'code' ? 'Copied' : 'Copy Code'}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span>
                      3. Enter Exact Amount:{' '}
                      <strong className="font-bold text-[#245BFF]">{formatUGX(totalAmount)}</strong>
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

                  <div className="pt-2 border-t border-amber-200/50 flex items-center justify-between">
                    <span className="text-slate-600 text-[10px]">Or launch directly on phone:</span>
                    <a
                      href={ussdDialUri}
                      className="px-2.5 py-1 bg-amber-400 hover:bg-amber-500 text-slate-900 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 transition-colors"
                    >
                      <Smartphone className="w-3 h-3" />
                      <span>Launch Phone Dialer</span>
                    </a>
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
                      className="text-[10px] font-bold text-[#245BFF] hover:text-[#1d4ed8] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded cursor-pointer"
                    >
                      🧪 Use Test Reference ID
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={telcoTransactionId}
                    onChange={(e) => setTelcoTransactionId(e.target.value)}
                    placeholder="e.g. MP261025.1420.A01928"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-amber-300 focus:outline-hidden focus:border-[#245BFF] bg-white font-mono"
                  />
                </div>
              </div>
            )}

            {/* DETAILS FOR OPTION 2: PESAPAL API 3.0 */}
            {paymentOption === 'option2_pesapal' && (
              <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-3 animate-in fade-in">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#245BFF] text-white flex items-center justify-center shrink-0 font-bold text-xs">
                    PP
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">PesaPal API 3.0 Uganda Gateway</h4>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Clicking proceed will redirect you to PesaPal's official hosted portal. You can enter your MTN or Airtel number to trigger your network PIN prompt.
                    </p>
                  </div>
                </div>

                {pesapalServerConfig && !pesapalServerConfig.credentialsConfigured && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] space-y-1">
                    <div className="font-bold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Sandbox Credentials Setup Required by Owner</span>
                    </div>
                    <p className="text-slate-600">
                      To complete end-to-end sandbox tests, add your PesaPal Consumer Key and Secret to your server environment (<code className="font-mono text-[10px]">PESAPAL_CONSUMER_KEY</code>). Meanwhile, customers can seamlessly pay right now using <strong>Option 1 (Merchant Code)</strong>!
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="text-[11px] text-slate-500">Total Order Amount</div>
            <div className="text-base font-black text-slate-900 font-mono">{formatUGX(totalAmount)}</div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Back to Bag
            </button>

            {paymentOption === 'option1_merchant_code' ? (
              <button
                type="button"
                onClick={handleMerchantCodeSubmit}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm Merchant Code Payment</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleInitiatePesaPal}
                disabled={isSubmitting || pesapalFlowState === 'redirecting'}
                className="px-5 py-2.5 rounded-xl bg-[#245BFF] hover:bg-[#1d4ed8] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isSubmitting || pesapalFlowState === 'submitting' ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Connecting to PesaPal...</span>
                  </>
                ) : (
                  <>
                    <span>Pay with PesaPal API 3.0</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
