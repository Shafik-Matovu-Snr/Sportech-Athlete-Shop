import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { AppSidebar, ActiveScreen } from './components/layout/AppSidebar';
import { TopHeader } from './components/layout/TopHeader';
import { JumiaTopBanner } from './components/layout/JumiaTopBanner';
import { AthleteDashboard } from './components/dashboard/AthleteDashboard';
import { OrderScheduleView } from './components/dashboard/OrderScheduleView';
import { ProductCard } from './components/catalog/ProductCard';
import { ProductDetailModal } from './components/catalog/ProductDetailModal';
import { CartDrawer } from './components/cart/CartDrawer';
import { CheckoutModal } from './components/checkout/CheckoutModal';
import { OrderConfirmationModal } from './components/checkout/OrderConfirmationModal';
import { AccountModal } from './components/account/AccountModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { HomeLandingView } from './components/home/HomeLandingView';
import { AboutUsView } from './components/content/AboutUsView';
import { ContactUsView } from './components/content/ContactUsView';
import { HelpCenterView, HelpTab } from './components/help/HelpCenterView';
import { AppFooter } from './components/layout/AppFooter';
import { Product, SportCategory, ProductSegment, Order } from './types';
import { fetchProducts } from './services/products';
import { siteContentService } from './services/siteContent';
import { pickupLocationsService } from './services/pickupLocations';
import { paymentConfigService } from './services/paymentConfig';
import { pesapalService } from './services/pesapal';
import { SPORTS_LIST, SEGMENTS_LIST } from './data/initialProducts';
import { Trophy, SlidersHorizontal, X, ShieldCheck, Sparkles, Filter } from 'lucide-react';
import { SportIcon, getSportDisplayName } from './components/common/SportIcon';

function Storefront() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Screen State (Landing page as default)
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('home');
  const [activeHelpTab, setActiveHelpTab] = useState<HelpTab>('order');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Catalog Filters & State
  const [selectedSport, setSelectedSport] = useState<SportCategory | null>(null);
  const [selectedSegment, setSelectedSegment] = useState<ProductSegment | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured');

  // Modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [authNoticeMessage, setAuthNoticeMessage] = useState<string | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [accountInitialTab, setAccountInitialTab] = useState<'profile' | 'orders' | 'auth'>('profile');
  const [adminInitialTab, setAdminInitialTab] = useState<'overview' | 'products' | 'orders' | 'pickup_points' | 'home_cms' | 'content' | 'payments'>('overview');

  const handleOpenUserOrders = () => {
    setAccountInitialTab('orders');
    setIsAccountOpen(true);
  };

  const handleOpenAdminOrders = () => {
    setAdminInitialTab('orders');
    setIsAdminOpen(true);
  };

  // Listen for global auth requirement events (e.g., trying to add to cart without login)
  useEffect(() => {
    const handleRequireAuth = (event: Event) => {
      const customEvent = event as CustomEvent;
      const msg =
        customEvent.detail?.message ||
        'Please sign in or create an athlete account before adding sports equipment to your cart.';
      setAuthNoticeMessage(msg);
      setIsAccountOpen(true);
    };

    window.addEventListener('sportech_require_auth', handleRequireAuth);
    return () => window.removeEventListener('sportech_require_auth', handleRequireAuth);
  }, []);

  const handleNavigate = (screen: ActiveScreen, helpTab?: HelpTab) => {
    if (helpTab) {
      setActiveHelpTab(helpTab);
    }
    if (screen === 'admin') {
      setIsAdminOpen(true);
    } else {
      setActiveScreen(screen);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const prods = await fetchProducts();
      setProducts(prods);
    } catch (err) {
      console.warn('Catalog load notice:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();

    // Synchronize administrator database configurations to eliminate code-generated defaults
    siteContentService.syncFromFirestore().catch(() => {});
    pickupLocationsService.fetchPickupLocations().catch(() => {});
    paymentConfigService.syncFromFirestore().catch(() => {});

    // Check if customer returned from PesaPal hosted checkout
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const isPesaPalReturn = urlParams.get('pesapal_return') === 'true';
      const trackingId = urlParams.get('tracking_id') || urlParams.get('OrderTrackingId');
      const merchantRef = urlParams.get('ref') || urlParams.get('OrderMerchantReference');

      if (isPesaPalReturn && trackingId) {
        pesapalService.checkStatus(trackingId, merchantRef || undefined).then((statusRes) => {
          console.log('[App] PesaPal return verified status:', statusRes);
          // Clean URL params to avoid re-triggering on manual reload
          window.history.replaceState({}, document.title, window.location.pathname);

          // If session contains order details, display confirmation modal
          try {
            const rawStored = sessionStorage.getItem('sportech_pending_pesapal');
            if (rawStored) {
              const parsed = JSON.parse(rawStored);
              sessionStorage.removeItem('sportech_pending_pesapal');
              setConfirmedOrder({
                orderNumber: parsed.orderNumber || merchantRef || 'SPT-ORDER',
                customerId: 'athlete',
                customerEmail: '',
                customerName: 'Athlete',
                customerPhone: '',
                deliveryAddress: 'Uganda',
                district: 'Kampala',
                items: JSON.stringify([]),
                subtotal: parsed.totalAmount || 0,
                deliveryFee: 0,
                totalAmount: parsed.totalAmount || statusRes.amount || 0,
                currency: 'UGX',
                paymentMethod: 'pesapal',
                paymentStatus: statusRes.paymentStatus === 'paid' ? 'paid' : 'pending_verification',
                orderStatus: statusRes.paymentStatus === 'paid' ? 'processing' : 'pending',
                transactionReference: statusRes.confirmationCode || trackingId,
                paymentGateway: 'PesaPal API 3.0 (Uganda MoMo)',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
            }
          } catch (e) {
            console.warn('Could not restore pesapal order info from storage:', e);
          }
        });
      }
    }

    const handleCatalogUpdate = () => {
      loadCatalog();
    };
    window.addEventListener('sportech_catalog_updated', handleCatalogUpdate);
    return () => window.removeEventListener('sportech_catalog_updated', handleCatalogUpdate);
  }, []);

  // Filter & Sort Logic for Catalog
  const filteredProducts = products.filter((p) => {
    if (!p.isActive) return false;
    const matchesSport = !selectedSport || p.sport === selectedSport;
    const matchesSegment = !selectedSegment || p.segment === selectedSegment;
    const matchesSearch =
      !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.sportName && p.sportName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSport && matchesSegment && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOption === 'price-asc') return a.price - b.price;
    if (sortOption === 'price-desc') return b.price - a.price;
    if (sortOption === 'name') return a.name.localeCompare(b.name);
    return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
  });

  const currentSportDefinition = SPORTS_LIST.find((s) => s.id === selectedSport);
  const currentSegmentDefinition = SEGMENTS_LIST.find((s) => s.id === selectedSegment);

  const handleResetFilters = () => {
    setSelectedSport(null);
    setSelectedSegment(null);
    setSearchQuery('');
  };

  const handleNavigateToCatalogWithSport = (sport?: SportCategory) => {
    if (sport) setSelectedSport(sport);
    setActiveScreen('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111111] font-sans selection:bg-[#245BFF] selection:text-white flex">
      {/* 1. Left Sidebar Navigation: sports disciplines listed under All Equipment tab */}
      <AppSidebar
        activeScreen={activeScreen}
        selectedSport={selectedSport}
        onSelectSport={(sport) => {
          setSelectedSport(sport);
          setActiveScreen('catalog');
        }}
        onNavigate={handleNavigate}
        onOpenAccount={() => {
          setAccountInitialTab('profile');
          setIsAccountOpen(true);
        }}
        onOpenAdmin={() => {
          setAdminInitialTab('overview');
          setIsAdminOpen(true);
        }}
        onOpenUserOrders={handleOpenUserOrders}
        onOpenAdminOrders={handleOpenAdminOrders}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* 2. Main Viewport Area (Offset by sidebar width on desktop) */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Advert & Super Deals Announcement Ribbon (Jumia-style billboard above nav) */}
        <JumiaTopBanner onNavigateToCatalog={() => handleNavigate('catalog')} />

        {/* Top Header Bar with Search pushed to right & Navigation Links */}
        <TopHeader
          activeScreen={activeScreen}
          onNavigate={handleNavigate}
          searchQuery={searchQuery}
          setSearchQuery={(q) => {
            setSearchQuery(q);
            if (q && activeScreen !== 'catalog') {
              setActiveScreen('catalog');
            }
          }}
          onOpenAccount={() => setIsAccountOpen(true)}
          onToggleMobileMenu={() => setIsMobileSidebarOpen(true)}
        />

        {/* Dynamic Screen Viewport */}
        <main className="flex-1">
          {/* SCREEN 0: HOME LANDING PAGE */}
          {activeScreen === 'home' && (
            <HomeLandingView
              products={products}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onNavigateToCatalog={handleNavigateToCatalogWithSport}
              onNavigateToAbout={() => handleNavigate('about')}
              onNavigateToContact={() => handleNavigate('contact')}
              onNavigateToHelp={(tab) => handleNavigate('help', tab as HelpTab)}
            />
          )}
          {/* SCREEN 1: DASHBOARD */}
          {activeScreen === 'dashboard' && (
            <AthleteDashboard
              products={products}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onNavigateToCatalog={handleNavigateToCatalogWithSport}
              onOpenAddProduct={() => setIsAdminOpen(true)}
              onNavigateToSchedule={() => setActiveScreen('schedule')}
            />
          )}

          {/* SCREEN 2: ALL EQUIPMENT (Full Catalog View) */}
          {activeScreen === 'catalog' && (
            <div className="p-4 sm:p-8 space-y-6 max-w-[1600px] mx-auto">
              {/* Active Discipline & Filter Breadcrumb / Banner (Clean, no list in body) */}
              {(selectedSport || selectedSegment || searchQuery) && (
                <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1 flex items-center gap-1.5">
                      <Filter className="w-3.5 h-3.5 text-[#245BFF]" />
                      <span>Active Filters:</span>
                    </span>

                    {/* Selected Sport Badge */}
                    {currentSportDefinition && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#EEF3FF] text-[#245BFF] border border-blue-200 shadow-2xs">
                        <span>{currentSportDefinition.icon}</span>
                        <span>{currentSportDefinition.name}</span>
                        <button
                          onClick={() => setSelectedSport(null)}
                          className="hover:text-blue-900 ml-1 p-0.5 rounded-full hover:bg-blue-200/60 cursor-pointer"
                          title="Remove sport discipline filter"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}

                    {/* Selected Equipment Range Badge */}
                    {currentSegmentDefinition && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F8FAFC] text-slate-800 border border-slate-300 shadow-2xs">
                        <span>Range: {currentSegmentDefinition.name}</span>
                        <button
                          onClick={() => setSelectedSegment(null)}
                          className="hover:text-black ml-1 p-0.5 rounded-full hover:bg-slate-200 cursor-pointer"
                          title="Remove equipment range filter"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}

                    {/* Search query badge */}
                    {searchQuery && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        <span>Keyword: "{searchQuery}"</span>
                        <button
                          onClick={() => setSearchQuery('')}
                          className="hover:text-black ml-1 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                  </div>

                  <button
                    onClick={handleResetFilters}
                    className="text-xs text-[#245BFF] hover:underline font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reset All</span>
                  </button>
                </div>
              )}

              {/* Equipment Range Sub-Filters */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider mr-1">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#245BFF]" />
                      <span>Equipment Range:</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => setSelectedSegment(null)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                          selectedSegment === null
                            ? 'bg-[#245BFF] text-white border-[#245BFF] shadow-2xs font-bold'
                            : 'bg-[#F8FAFC] text-slate-600 border-slate-200 hover:text-[#111111]'
                        }`}
                      >
                        All Gear
                      </button>
                      {SEGMENTS_LIST.map((sg) => {
                        const isSelected = selectedSegment === sg.id;
                        return (
                          <button
                            key={sg.id}
                            onClick={() => setSelectedSegment(isSelected ? null : sg.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                              isSelected
                                ? 'bg-[#245BFF] text-white border-[#245BFF] shadow-2xs font-bold'
                                : 'bg-[#F8FAFC] text-slate-600 border-slate-200 hover:text-[#111111]'
                            }`}
                            title={sg.description}
                          >
                            {sg.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sorting Dropdown */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-slate-400 font-semibold uppercase">Sort:</span>
                    <select
                      value={sortOption}
                      onChange={(e) => setSortOption(e.target.value as any)}
                      className="text-xs py-1.5 px-3 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-800 focus:bg-white focus:border-[#245BFF] focus:outline-none cursor-pointer font-semibold"
                    >
                      <option value="featured">Featured Gear</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="name">Product Name (A-Z)</option>
                    </select>
                  </div>
                </div>

                {/* Active Description Banner */}
                {currentSportDefinition && (
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <p>
                      <span className="text-[#111111] font-bold">{currentSportDefinition.name}:</span>{' '}
                      {currentSportDefinition.description}
                    </p>
                  </div>
                )}
              </div>

              {/* Title & Info */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/90 pt-2">
                <div>
                  <h1 className="font-sans text-xl sm:text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
                    {selectedSport && (
                      <span className="w-8 h-8 rounded-lg bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center shrink-0 shadow-2xs">
                        <SportIcon sportId={selectedSport} size="md" />
                      </span>
                    )}
                    <span>
                      {selectedSport
                        ? getSportDisplayName(selectedSport)
                        : selectedSegment
                        ? currentSegmentDefinition?.name
                        : 'All Equipment & Training Gear'}
                    </span>
                    {selectedSegment && selectedSport && (
                      <span className="text-[#245BFF] text-base font-bold">
                        / {currentSegmentDefinition?.name}
                      </span>
                    )}
                  </h1>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    Authentic High-Performance Gear · Live UGX pricing · Kampala fulfillment
                  </p>
                </div>

                {isAdmin && (
                  <button
                    onClick={() => setIsAdminOpen(true)}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-2xs"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#245BFF]" />
                    <span>Admin CRUD</span>
                  </button>
                )}
              </div>

              {/* Product Grid */}
              <div>
                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                      <div key={i} className="animate-pulse bg-white rounded-2xl border border-slate-200 p-4 space-y-4 shadow-2xs">
                        <div className="aspect-[4/3] bg-slate-100 rounded-xl" />
                        <div className="h-4 bg-slate-100 rounded w-2/3" />
                        <div className="h-3 bg-slate-100 rounded w-1/3" />
                        <div className="h-6 bg-slate-100 rounded w-1/2" />
                      </div>
                    ))}
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 p-8 space-y-4 shadow-2xs">
                    <div className="w-14 h-14 rounded-2xl bg-[#EEF3FF] text-[#245BFF] flex items-center justify-center mx-auto text-2xl shadow-inner">
                      <SportIcon sportId={selectedSport || 'all'} size="lg" />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-lg font-bold text-slate-900">Equipment Catalog Awaiting Admin Stocking</p>
                      <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                        Default generated images and mock products have been cleared. Only authentic sports gear added through the Athlete Store Command Console will appear in the catalog.
                      </p>
                    </div>
                    {isAdmin ? (
                      <button
                        onClick={() => setIsAdminOpen(true)}
                        className="px-6 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer shadow-sm transition-all"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Add Products via Admin CRUD</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleNavigate('contact')}
                        className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer transition-colors"
                      >
                        Contact Store Support for Custom Orders
                      </button>
                    )}
                  </div>
                ) : sortedProducts.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 p-8 space-y-4 shadow-2xs">
                    <div className="w-12 h-12 rounded-full bg-blue-50 text-[#245BFF] flex items-center justify-center mx-auto text-xl">
                      <SportIcon sportId={selectedSport || 'all'} size="lg" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-[#111111]">No sports items found</p>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        Try selecting another discipline from the &quot;Select Sport&quot; menu in the sidebar, or clearing search keywords.
                      </p>
                    </div>
                    <button
                      onClick={handleResetFilters}
                      className="px-5 py-2 btn-vivid-blue text-xs uppercase tracking-wider rounded-xl cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {sortedProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onSelectProduct={(p) => setSelectedProduct(p)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCREEN 3: SCHEDULE & ORDERS */}
          {activeScreen === 'schedule' && (
            <OrderScheduleView
              onNavigateToCatalog={() => setActiveScreen('catalog')}
              onOpenAccount={() => setIsAccountOpen(true)}
            />
          )}

          {/* SCREEN 4: ABOUT US */}
          {activeScreen === 'about' && (
            <AboutUsView
              onNavigateToCatalog={() => handleNavigate('catalog')}
              onNavigateToContact={() => handleNavigate('contact')}
              onOpenAdmin={() => setIsAdminOpen(true)}
            />
          )}

          {/* SCREEN 5: CONTACT US */}
          {activeScreen === 'contact' && (
            <ContactUsView
              onOpenAdmin={() => setIsAdminOpen(true)}
              onNavigateToHelp={(tab) => handleNavigate('help', tab as HelpTab)}
            />
          )}

          {/* SCREEN 6: HELP HUB */}
          {activeScreen === 'help' && (
            <HelpCenterView
              key={activeHelpTab}
              initialTab={activeHelpTab}
              onNavigateToCatalog={() => handleNavigate('catalog')}
              onNavigateToContact={() => handleNavigate('contact')}
            />
          )}
        </main>

        {/* Global Storefront Footer */}
        <AppFooter
          onNavigate={handleNavigate}
          onSelectSport={(sport) => {
            setSelectedSport(sport);
            setActiveScreen('catalog');
          }}
          onOpenAccount={() => setIsAccountOpen(true)}
          onOpenAdmin={() => setIsAdminOpen(true)}
        />
      </div>

      {/* Cart Drawer */}
      <CartDrawer
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={(order) => {
          setIsCheckoutOpen(false);
          setConfirmedOrder(order);
        }}
        onRequireAuth={() => {
          setIsCheckoutOpen(false);
          setIsAccountOpen(true);
        }}
      />

      {/* Order Confirmation Modal */}
      <OrderConfirmationModal
        order={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
        onViewOrders={() => {
          setConfirmedOrder(null);
          setActiveScreen('schedule');
        }}
      />

      {/* Account & Profile Modal */}
      <AccountModal
        isOpen={isAccountOpen}
        onClose={() => {
          setIsAccountOpen(false);
          setAuthNoticeMessage(null);
        }}
        onOpenAdmin={() => {
          setIsAccountOpen(false);
          setAdminInitialTab('overview');
          setIsAdminOpen(true);
        }}
        authNotice={authNoticeMessage}
        initialTab={accountInitialTab}
      />

      {/* Admin CRUD Portal Modal */}
      <AdminDashboard
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onRefreshCatalog={loadCatalog}
        initialTab={adminInitialTab}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Storefront />
      </CartProvider>
    </AuthProvider>
  );
}
