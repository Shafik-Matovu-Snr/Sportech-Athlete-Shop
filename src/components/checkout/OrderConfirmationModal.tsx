import React, { useState } from 'react';
import { CheckCircle2, Copy, Check, ArrowRight, Package, MapPin, Truck } from 'lucide-react';
import { Order, OrderItemSnapshot } from '../../types';
import { formatUGX, formatDate } from '../../utils/format';

interface OrderConfirmationModalProps {
  order: Order | null;
  onClose: () => void;
  onViewOrders: () => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  order,
  onClose,
  onViewOrders,
}) => {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  let parsedItems: OrderItemSnapshot[] = [];
  try {
    parsedItems = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
  } catch (err) {
    console.warn('Items parse notice:', err);
  }

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(order.orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" />

      <div className="min-h-screen px-4 text-center flex items-center justify-center p-4">
        <div className="inline-block w-full max-w-lg my-8 text-left align-middle bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden relative text-[#111111]">
          {/* Success Hero Header */}
          <div className="p-6 text-center border-b border-slate-100 bg-[#F8FAFC]">
            <div className="w-12 h-12 rounded-full bg-[#EDF7F0] border border-[#BBF7D0] text-[#16803C] flex items-center justify-center mx-auto mb-3 shadow-2xs">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="font-sans text-xl font-black text-[#111111] tracking-tight">
              Order Confirmed &amp; Queued!
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Your equipment order has been registered in the Sportech Athlete Shop dispatch queue.
            </p>

            {/* Order Number pill */}
            <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs">
              <span className="text-slate-500">Order Ref:</span>
              <span className="font-mono font-bold text-[#111111] tabular-nums">{order.orderNumber}</span>
              <button
                onClick={handleCopyOrderNumber}
                className="text-slate-400 hover:text-[#245BFF] transition-colors cursor-pointer p-0.5"
                title="Copy order number"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#16803C]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Details Body */}
          <div className="p-6 space-y-5 text-xs">
            {/* Delivery details card */}
            <div className="p-3.5 bg-[#F8FAFC] border border-slate-200/80 rounded-lg space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <Truck className="w-3.5 h-3.5 text-[#245BFF]" />
                  <span>Courier Fulfillment</span>
                </span>
                <span className="font-mono text-slate-400 tabular-nums">{formatDate(order.createdAt)}</span>
              </div>
              <p className="text-slate-700">
                <strong className="text-[#111111]">{order.customerName}</strong> · {order.customerPhone}
              </p>
              <p className="text-slate-600 flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{order.deliveryAddress}, {order.district}</span>
              </p>
            </div>

            {/* Items Summary */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                Ordered Athletic Gear ({parsedItems.length} items)
              </h4>
              <div className="max-h-40 overflow-y-auto space-y-2 divide-y divide-slate-100 pr-1">
                {parsedItems.map((item, idx) => (
                  <div key={idx} className="pt-2 first:pt-0 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 object-cover rounded border border-slate-200"
                      />
                      <div>
                        <p className="font-bold text-[#111111] line-clamp-1">{item.productName}</p>
                        <p className="text-[11px] text-slate-500">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-bold text-[#111111] tabular-nums">
                      {formatUGX(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment & Settlement Receipt Card */}
            <div className="p-3.5 bg-blue-50/60 border border-blue-200/80 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-slate-800 uppercase tracking-wider">Payment &amp; Settlement</span>
                <span
                  className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    order.paymentStatus === 'paid'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : order.paymentStatus === 'pending_verification'
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-blue-100 text-blue-800 border border-blue-300'
                  }`}
                >
                  {order.paymentStatus === 'paid'
                    ? '✓ Paid & Verified'
                    : order.paymentStatus === 'pending_verification'
                    ? '⏳ Telco Verification Queued'
                    : '📦 Cash on Delivery'}
                </span>
              </div>

              <div className="text-xs space-y-1 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500">Method:</span>
                  <span className="font-semibold text-slate-900">{order.paymentGateway || order.paymentMethod}</span>
                </div>
                {order.transactionReference && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Transaction Ref:</span>
                    <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-blue-200 text-[11px]">
                      {order.transactionReference}
                    </span>
                  </div>
                )}
                <div className="text-[11px] text-slate-500 pt-1 border-t border-blue-200/50">
                  {order.paymentStatus === 'paid'
                    ? 'Funds successfully transferred and routed to store merchant settlement account.'
                    : order.paymentStatus === 'pending_verification'
                    ? 'Telco reference received. Store dispatch desk is confirming funds transfer.'
                    : 'Payment will be settled in cash directly to the Lugogo courier on delivery.'}
                </div>
              </div>
            </div>

            {/* Total */}
            <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline font-black">
              <span className="text-slate-600 text-xs">Total Amount</span>
              <span className="text-base text-[#245BFF] tabular-nums">{formatUGX(order.totalAmount)}</span>
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={onViewOrders}
                className="flex-1 py-2.5 btn-vivid-blue text-xs uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span>View in Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 btn-secondary text-xs uppercase tracking-wider rounded-lg cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
