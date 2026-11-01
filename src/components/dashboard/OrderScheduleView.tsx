import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Truck,
  MapPin,
  Clock,
  CheckCircle2,
  Package,
  Phone,
  ShieldCheck,
  RefreshCw,
  ArrowRight,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchAllOrders, fetchCustomerOrders } from '../../services/products';
import { Order, OrderItemSnapshot } from '../../types';
import { formatUGX, formatDate } from '../../utils/format';
import { UGANDAN_DISTRICTS } from '../../data/initialProducts';

interface OrderScheduleViewProps {
  onNavigateToCatalog: () => void;
  onOpenAccount: () => void;
}

export const OrderScheduleView: React.FC<OrderScheduleViewProps> = ({
  onNavigateToCatalog,
  onOpenAccount,
}) => {
  const { user, isAdmin } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadOrders();
  }, [user, isAdmin]);

  const getTime = (val: any) => {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    if (val && typeof val.seconds === 'number') return val.seconds * 1000;
    const t = new Date(val).getTime();
    return isNaN(t) ? 0 : t;
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      if (isAdmin) {
        const ords = await fetchAllOrders();
        setOrders(ords.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt)));
      } else if (user) {
        const ords = await fetchCustomerOrders(user.uid);
        setOrders(ords.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt)));
      } else {
        // Safe guest handling: never query /orders without authentication
        setOrders([]);
      }
    } catch (err) {
      console.warn('Orders load notice:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const dispatchSchedules = [
    {
      route: 'Kampala Central & Nakasero',
      hub: 'Lugogo National Hub',
      departure: '10:00 AM & 2:30 PM Daily',
      status: 'On Schedule',
      leadTime: 'Same Day (< 4 hours)',
    },
    {
      route: 'Entebbe, Wakiso & Mukono Express',
      hub: 'Victoria Logistics Point',
      departure: '11:30 AM Daily',
      status: 'Active Dispatch',
      leadTime: 'Next Day Morning',
    },
    {
      route: 'Jinja, Mbarara & Gulu Regional',
      hub: 'Upcountry Coach Link',
      departure: '4:00 PM Daily',
      status: 'Scheduled',
      leadTime: '24-48 Hours',
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 xl:p-10 space-y-8 max-w-[1600px] mx-auto font-gavency">
      {/* Screen Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="font-galgo text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black uppercase text-[#111111] tracking-tight">
            Schedule &amp; Delivery Logistics
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Monitor courier dispatch runs from the Lugogo Sports Complex hub across Uganda.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadOrders}
            className="p-2 text-slate-500 hover:text-[#111111] hover:bg-white border border-slate-200 rounded-xl transition-colors cursor-pointer"
            title="Refresh log"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#245BFF]' : ''}`} />
          </button>
          <button
            onClick={onNavigateToCatalog}
            className="px-4 py-2 btn-vivid-blue text-xs uppercase tracking-wider rounded-xl cursor-pointer flex items-center gap-1.5 shadow-2xs"
          >
            <span>Order Gear</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Grid: Dispatch Schedule & Customer Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Courier Runs & Route Matrix */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#245BFF]" />
                <h2 className="font-casta text-base sm:text-lg md:text-xl font-bold text-[#111111]">Daily Dispatch Batches</h2>
              </div>
              <span className="text-[11px] font-bold text-[#16803C] bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                Hub Active
              </span>
            </div>

            <div className="space-y-3.5">
              {dispatchSchedules.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-[#245BFF] transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-casta text-sm font-bold text-[#111111] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#245BFF]" />
                      <span>{item.route}</span>
                    </h3>
                    <span className="text-[10px] font-bold text-[#245BFF] uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded">
                      {item.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400">Hub: </span>
                      <span className="font-medium text-slate-700">{item.hub}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Departure: </span>
                      <span className="font-medium text-slate-700">{item.departure}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400">Target Lead Time: </span>
                      <span className="font-bold text-[#111111]">{item.leadTime}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Tracked Orders */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-[#245BFF]" />
                <h2 className="font-casta text-base sm:text-lg md:text-xl font-bold text-[#111111]">
                  {isAdmin ? 'Storewide Fulfillments' : 'Your Placed Orders'}
                </h2>
              </div>
              {orders.length > 0 && (
                <span className="font-mono text-xs text-slate-500 font-bold tabular-nums">
                  {orders.length} orders
                </span>
              )}
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400 animate-pulse">
                Loading order log...
              </div>
            ) : !user && !isAdmin ? (
              <div className="text-center py-10 px-4 bg-[#F8FAFC] rounded-xl border border-slate-200 space-y-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-[#245BFF] flex items-center justify-center mx-auto">
                  <User className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-[#111111]">Sign In to View Your Dispatches</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Log in with your Google account or email to view real-time delivery tracking, order history, and receipts.
                </p>
                <button
                  onClick={onOpenAccount}
                  className="px-4 py-2 btn-vivid-blue text-xs uppercase tracking-wider rounded-xl cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-10 px-4 bg-[#F8FAFC] rounded-xl border border-slate-200 space-y-3">
                <p className="text-sm font-bold text-[#111111]">No active orders found</p>
                <p className="text-xs text-slate-400">
                  Select matchday gear or training equipment from the catalog to initiate dispatch.
                </p>
                <button
                  onClick={onNavigateToCatalog}
                  className="px-4 py-2 btn-vivid-blue text-xs uppercase tracking-wider rounded-xl cursor-pointer"
                >
                  Browse Catalog
                </button>
              </div>
            ) : (
              <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
                {orders.map((ord) => {
                  let itemsParsed: OrderItemSnapshot[] = [];
                  try {
                    itemsParsed = typeof ord.items === 'string' ? JSON.parse(ord.items) : (Array.isArray(ord.items) ? ord.items : []);
                  } catch {
                    itemsParsed = [];
                  }

                  return (
                    <div
                      key={ord.id || ord.orderNumber}
                      className="p-4 rounded-xl border border-slate-200/90 bg-[#F8FAFC] hover:bg-white hover:border-[#245BFF] transition-all space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#245BFF]">
                          {ord.orderNumber}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 text-[#245BFF]">
                          {ord.orderStatus}
                        </span>
                      </div>

                      <div className="text-xs text-slate-600">
                        <p className="font-medium text-[#111111]">
                          Deliver to: {ord.customerName} · {ord.district}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{ord.deliveryAddress}</p>
                        {ord.transactionReference && (
                          <p className="text-[10px] font-mono text-slate-500 mt-1">
                            Txn Ref: <span className="text-slate-800 font-semibold">{ord.transactionReference}</span>
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-mono text-[11px]">
                            {formatDate(ord.createdAt)}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              ord.paymentStatus === 'paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.paymentStatus === 'pending_verification'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {ord.paymentStatus === 'paid'
                              ? '✓ Paid'
                              : ord.paymentStatus === 'pending_verification'
                              ? '⏳ Verifying'
                              : 'COD'}
                          </span>
                        </div>
                        <span className="font-black text-[#111111] tabular-nums">
                          {formatUGX(ord.totalAmount)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
