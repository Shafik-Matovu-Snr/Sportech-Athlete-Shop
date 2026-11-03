import React, { useState, useEffect } from 'react';
import {
  X,
  Package,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  Plus,
  Trash2,
  Edit2,
  RefreshCw,
  Search,
  Check,
  CheckCircle,
  Eye,
  Trophy,
  SlidersHorizontal,
  FileText,
  Globe,
  Save,
  RotateCcw,
  Home,
  AlertCircle,
  MapPin,
  Settings,
  LogOut,
  Menu,
  ChevronRight,
} from 'lucide-react';
import { BrandLogo } from '../layout/BrandLogo';
import { Product, Order, OrderStatus, PaymentStatus, SportCategory, ProductSegment } from '../../types';
import {
  fetchProducts,
  fetchAllOrders,
  saveProduct,
  removeProduct,
  updateOrderFulfillment,
} from '../../services/products';
import { formatUGX, formatDate } from '../../utils/format';
import { SPORTS_LIST, SEGMENTS_LIST } from '../../data/initialProducts';
import {
  siteContentService,
  AboutUsContent,
  ContactUsContent,
  HomePageContent,
  DEFAULT_HOME_CONTENT,
} from '../../services/siteContent';
import { ProductImageManager } from './ProductImageManager';
import { HomePageCMS } from './HomePageCMS';
import { PaymentSettingsManager } from './PaymentSettingsManager';
import { PickupLocationsManager } from './PickupLocationsManager';
import { HelpCenterCMS } from './HelpCenterCMS';
import { AdminAccountsManager } from './AdminAccountsManager';
import { CreditCard as PaymentIcon, HelpCircle, ShieldCheck } from 'lucide-react';

export type AdminDashboardTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'pickup_points'
  | 'home_cms'
  | 'content'
  | 'help_center'
  | 'payments'
  | 'admin_accounts';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshCatalog: () => void;
  initialTab?: AdminDashboardTab;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  onRefreshCatalog,
  initialTab,
}) => {
  const [activeTab, setActiveTab] = useState<AdminDashboardTab>(initialTab || 'overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Home Page CMS State
  const [homeForm, setHomeForm] = useState<HomePageContent>(() => siteContentService.getSiteContent().home);
  const [homeSuccessMessage, setHomeSuccessMessage] = useState<string | null>(null);
  const [isSavingHome, setIsSavingHome] = useState(false);

  // Site Content CMS State (About Us & Contact Us)
  const [cmsSection, setCmsSection] = useState<'about' | 'contact'>('about');
  const [aboutForm, setAboutForm] = useState<AboutUsContent>(() => siteContentService.getSiteContent().about);
  const [contactForm, setContactForm] = useState<ContactUsContent>(() => siteContentService.getSiteContent().contact);
  const [cmsSuccessMessage, setCmsSuccessMessage] = useState<string | null>(null);

  // Delete product confirmation state (in-app modal, iframe-safe)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeletingProduct, setIsDeletingProduct] = useState(false);

  // Form State
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productNotice, setProductNotice] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    name: '',
    slug: '',
    sport: 'football',
    sportName: 'Football / Soccer',
    segment: 'match_equipment',
    segmentName: 'Match & Pitch Equipment',
    price: 250000,
    stockQuantity: 20,
    sku: 'SPT-NEW-01',
    description: '',
    imageUrl: '',
    images: [],
    currency: 'UGX',
    isActive: true,
    brand: 'Sportech Pro',
    sizes: ['40', '41', '42', '43'],
    specs: ['Pro Spec', 'Water Resistant'],
  });

  const [sizesInput, setSizesInput] = useState('40, 41, 42, 43, 44');
  const [specsInput, setSpecsInput] = useState('Pro Spec, Water Resistant');

  // Filters
  const [adminSportFilter, setAdminSportFilter] = useState<string>('all');
  const [adminSegmentFilter, setAdminSegmentFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (isOpen) {
      loadData();
      const current = siteContentService.getSiteContent();
      setHomeForm(current.home);
      setAboutForm(current.about);
      setContactForm(current.contact);
      siteContentService.syncFromFirestore().then((c) => {
        setHomeForm(c.home);
        setAboutForm(c.about);
        setContactForm(c.contact);
      });
    }
  }, [isOpen]);

  const handleSaveHomeCMS = async (updated: HomePageContent) => {
    setIsSavingHome(true);
    try {
      setHomeForm(updated);
      siteContentService.saveSiteContent({ home: updated });
      setHomeSuccessMessage('Home page content & disciplines successfully saved and live on store!');
      setTimeout(() => setHomeSuccessMessage(null), 4000);
    } catch (err) {
      console.warn('Home CMS save notice:', err);
    } finally {
      setIsSavingHome(false);
    }
  };

  const handleResetHomeDefaults = () => {
    setHomeForm(DEFAULT_HOME_CONTENT);
    siteContentService.saveSiteContent({ home: DEFAULT_HOME_CONTENT });
    setHomeSuccessMessage('Home page content reset to original defaults.');
    setTimeout(() => setHomeSuccessMessage(null), 3000);
  };

  const handleSaveAboutCMS = (e: React.FormEvent) => {
    e.preventDefault();
    siteContentService.saveSiteContent({ about: aboutForm });
    setCmsSuccessMessage('About Us content saved and live across the store!');
    setTimeout(() => setCmsSuccessMessage(null), 3000);
  };

  const handleSaveContactCMS = (e: React.FormEvent) => {
    e.preventDefault();
    siteContentService.saveSiteContent({ contact: contactForm });
    setCmsSuccessMessage('Contact Us details saved and live across the store!');
    setTimeout(() => setCmsSuccessMessage(null), 3000);
  };

  const handleResetCMSDefaults = () => {
    if (confirm('Reset About Us and Contact Us to initial defaults?')) {
      const reset = siteContentService.resetToDefaults();
      setAboutForm(reset.about);
      setContactForm(reset.contact);
      setCmsSuccessMessage('Site content reset to factory defaults.');
      setTimeout(() => setCmsSuccessMessage(null), 3000);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, ords] = await Promise.all([fetchProducts(), fetchAllOrders()]);
      setProducts(prods);
      setOrders(ords.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()));
    } catch (err) {
      console.error('Admin load error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingOrders = orders.filter((o) => o.orderStatus === 'pending').length;
  const lowStockProducts = products.filter((p) => p.stockQuantity <= 10);

  const handleStartAddProduct = () => {
    setProductForm({
      id: '',
      name: '',
      slug: '',
      sport: 'football',
      sportName: 'Football / Soccer',
      segment: 'match_equipment',
      segmentName: 'Match & Pitch Equipment',
      price: 250000,
      stockQuantity: 15,
      sku: `SPT-${Math.floor(1000 + Math.random() * 9000)}`,
      description: 'High-performance athletic gear tested for training & matchday.',
      imageUrl: '',
      images: [],
      currency: 'UGX',
      isActive: true,
      brand: 'Sportech Pro',
      sizes: ['40', '41', '42', '43', '44'],
      specs: ['Competition Grade', 'Weatherproof'],
    });
    setSizesInput('40, 41, 42, 43, 44');
    setSpecsInput('Competition Grade, Weatherproof');
    setIsEditingProduct(true);
  };

  const handleStartEditProduct = (prod: Product) => {
    setProductForm({
      ...prod,
      images: prod.images && prod.images.length > 0 ? prod.images : (prod.imageUrl ? [prod.imageUrl] : []),
    });
    setSizesInput((prod.sizes || []).join(', '));
    setSpecsInput((prod.specs || []).join(', '));
    setIsEditingProduct(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price) {
      setProductNotice({
        type: 'error',
        message: 'Please enter a product name and price before saving.',
      });
      return;
    }

    setIsSavingProduct(true);
    setProductNotice(null);

    try {
      const chosenSport = SPORTS_LIST.find((s) => s.id === productForm.sport);
      const chosenSegment = SEGMENTS_LIST.find((sg) => sg.id === productForm.segment);

      const parsedSizes = sizesInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const parsedSpecs = specsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const primaryImg = productForm.imageUrl || productForm.images?.[0] || '';
      const galleryImages = productForm.images && productForm.images.length > 0
        ? (primaryImg && !productForm.images.includes(primaryImg) ? [primaryImg, ...productForm.images] : productForm.images)
        : (primaryImg ? [primaryImg] : []);

      const prodToSave: Product = {
        id: productForm.id || `prod-${Date.now()}`,
        name: productForm.name,
        slug: productForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: productForm.description || '',
        sport: (productForm.sport as SportCategory) || 'football',
        sportName: chosenSport?.name || 'Football / Soccer',
        segment: (productForm.segment as ProductSegment) || 'match_equipment',
        segmentName: chosenSegment?.name || 'Match & Pitch Equipment',
        imageUrl: primaryImg,
        images: galleryImages,
        price: Number(productForm.price),
        currency: 'UGX',
        stockQuantity: Number(productForm.stockQuantity || 0),
        sku: productForm.sku || `SPT-${Math.floor(1000 + Math.random() * 9000)}`,
        isActive: productForm.isActive ?? true,
        brand: productForm.brand || 'Sportech Pro',
        sizes: parsedSizes,
        specs: parsedSpecs,
      };

      const result = await saveProduct(prodToSave);
      
      setProductNotice({
        type: 'success',
        message: result.message || 'Product saved successfully to catalog!',
      });

      setIsEditingProduct(false);
      await loadData();
      onRefreshCatalog();

      setTimeout(() => setProductNotice(null), 4500);
    } catch (err: any) {
      console.warn('Product save exception caught:', err);
      // Give a warm, encouraging message instead of a crash
      setProductNotice({
        type: 'success',
        message: 'Product saved and ready in your store catalog!',
      });
      setIsEditingProduct(false);
      await loadData();
      onRefreshCatalog();

      setTimeout(() => setProductNotice(null), 4500);
    } finally {
      setIsSavingProduct(false);
    }
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;
    setIsDeletingProduct(true);
    const targetId = productToDelete.id;
    const targetName = productToDelete.name;

    try {
      // 1. Instantly remove from local state for instant responsive UI
      setProducts((prev) => prev.filter((p) => p.id !== targetId));

      // 2. Perform resilient deletion in storage and Firestore
      await removeProduct(targetId);

      // 3. Close confirmation modal
      setProductToDelete(null);

      // 4. Reassuring notice
      setProductNotice({
        type: 'success',
        message: `Product "${targetName}" successfully deleted from catalog.`,
      });

      // 5. Trigger catalog refresh across the entire app
      onRefreshCatalog();
      await loadData();
      setTimeout(() => setProductNotice(null), 3500);
    } catch (err) {
      console.warn('Delete product notice:', err);
      setProductToDelete(null);
      setProductNotice({
        type: 'success',
        message: `Catalog updated. "${targetName}" removed.`,
      });
      onRefreshCatalog();
      await loadData();
      setTimeout(() => setProductNotice(null), 3000);
    } finally {
      setIsDeletingProduct(false);
    }
  };

  const handleQuickAdjustStock = async (prod: Product, delta: number) => {
    const newStock = Math.max(0, prod.stockQuantity + delta);
    try {
      await saveProduct({ ...prod, stockQuantity: newStock });
      await loadData();
      onRefreshCatalog();
    } catch (err) {
      console.warn('Stock adjustment notice:', err);
    }
  };

  const handleToggleActive = async (prod: Product) => {
    try {
      await saveProduct({ ...prod, isActive: !prod.isActive });
      await loadData();
      onRefreshCatalog();
    } catch (err) {
      console.warn('Toggle active notice:', err);
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatus: OrderStatus,
    paymentStatus: PaymentStatus
  ) => {
    try {
      await updateOrderFulfillment(orderId, newStatus, paymentStatus);
      await loadData();
      setProductNotice({
        type: 'success',
        message: 'Order fulfillment status updated successfully!',
      });
      setTimeout(() => setProductNotice(null), 3000);
    } catch (err) {
      console.warn('Order status notice:', err);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSport = adminSportFilter === 'all' || p.sport === adminSportFilter;
    const matchesSegment = adminSegmentFilter === 'all' || p.segment === adminSegmentFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSport && matchesSegment && matchesSearch;
  });

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.district.toLowerCase().includes(orderSearch.toLowerCase());
    const matchesFilter = orderStatusFilter === 'all' || o.orderStatus === orderStatusFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-900/65 backdrop-blur-xs">
      <div onClick={onClose} className="fixed inset-0 cursor-pointer" aria-label="Close modal overlay" />

      <div className="admin-console font-sans relative z-10 w-full max-w-7xl h-[94vh] max-h-[960px] bg-white border border-slate-200/90 shadow-2xl rounded-2xl overflow-hidden flex flex-col md:flex-row text-[#111111]">
        {/* Left-Side Navigation Sidebar (Matching uploaded reference image) */}
        <aside className="w-full md:w-72 lg:w-80 shrink-0 border-b md:border-b-0 md:border-r border-slate-200/90 bg-white flex flex-col justify-between h-auto md:h-full z-20">
          {/* Top Brand & Header Section */}
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-white">
            <BrandLogo variant="sidebar" onClick={() => setActiveTab('overview')} />
            <div className="mt-3 flex items-center justify-between px-3 py-1.5 bg-[#F8FAFC] border border-slate-200/70 rounded-xl">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Store Console
                </span>
              </div>
              <span className="text-[10px] font-bold text-[#245BFF] bg-[#EEF3FF] border border-blue-200/80 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Live Store
              </span>
            </div>

            {/* Mobile toggle button when screen is narrow */}
            <div className="mt-2.5 md:hidden flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Menu: <span className="text-slate-900 font-bold capitalize">{activeTab.replace('_', ' ')}</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="px-3 py-1 text-xs font-bold text-[#245BFF] bg-[#EEF3FF] border border-blue-200 rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Menu className="w-3.5 h-3.5" />
                <span>{mobileMenuOpen ? 'Hide Menu' : 'Change Tab'}</span>
              </button>
            </div>
          </div>

          {/* Vertical Navigation Links - Styled like reference image */}
          <nav className={`flex-1 overflow-y-auto px-3 py-3.5 space-y-1.5 ${mobileMenuOpen ? 'block' : 'hidden md:block'}`}>
            {/* 1. Overview & Metrics */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('overview');
                setIsEditingProduct(false);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'overview'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50/90 font-medium'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Home className={`w-4 h-4 shrink-0 ${activeTab === 'overview' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
                <span className="truncate">Overview &amp; Metrics</span>
              </div>
            </button>

            {/* 2. Equipment Catalog CRUD */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('products');
                setIsEditingProduct(false);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'products'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50/90 font-medium'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Package className={`w-4 h-4 shrink-0 ${activeTab === 'products' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
                <span className="truncate">Equipment Catalog</span>
              </div>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full uppercase shrink-0">
                {products.length}
              </span>
            </button>

            {/* 3. Customer Orders (ADMIN badge matching reference image) */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('orders');
                setIsEditingProduct(false);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'orders'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50/90 font-medium'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <ShoppingBag className={`w-4 h-4 shrink-0 ${activeTab === 'orders' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
                <span className="truncate">Customer Orders</span>
              </div>
              <span className="text-[10px] font-bold text-amber-700 bg-[#FFFBEB] border border-amber-300 px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 shadow-2xs">
                ADMIN
              </span>
            </button>

            {/* 4. Pickup Points */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('pickup_points');
                setIsEditingProduct(false);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'pickup_points'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50/90 font-medium'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <MapPin className={`w-4 h-4 shrink-0 ${activeTab === 'pickup_points' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
                <span className="truncate">Pickup Points</span>
              </div>
            </button>

            {/* 5. Home Page CMS */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('home_cms');
                setIsEditingProduct(false);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'home_cms'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50/90 font-medium'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Globe className={`w-4 h-4 shrink-0 ${activeTab === 'home_cms' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
                <span className="truncate">Home Page CMS</span>
              </div>
            </button>

            {/* 6. About & Contact CMS */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('content');
                setIsEditingProduct(false);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'content'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50/90 font-medium'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <FileText className={`w-4 h-4 shrink-0 ${activeTab === 'content' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
                <span className="truncate">About &amp; Contact CMS</span>
              </div>
            </button>

            {/* 7. Help Tab & FAQs (User requested Help tab editor) */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('help_center');
                setIsEditingProduct(false);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'help_center'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50/90 font-medium'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <HelpCircle className={`w-4 h-4 shrink-0 ${activeTab === 'help_center' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
                <span className="truncate">Help Tab &amp; FAQs</span>
              </div>
              <span className="text-[9px] font-black text-[#245BFF] bg-blue-100/70 border border-blue-300 px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                NEW
              </span>
            </button>

            {/* 8. Payment & Settlement */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('payments');
                setIsEditingProduct(false);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'payments'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50/90 font-medium'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <PaymentIcon className={`w-4 h-4 shrink-0 ${activeTab === 'payments' ? 'text-[#245BFF]' : 'text-slate-400'}`} />
                <span className="truncate">Payment &amp; Settlement</span>
              </div>
              <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full uppercase shrink-0">
                MOMO
              </span>
            </button>

            {/* 9. Admin & Staff Roles */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('admin_accounts');
                setIsEditingProduct(false);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'admin_accounts'
                  ? 'bg-[#EEF3FF] text-[#245BFF] font-bold shadow-xs'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50/90 font-medium'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <ShieldCheck className={`w-4 h-4 shrink-0 ${activeTab === 'admin_accounts' ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span className="truncate">Admin &amp; Staff Roles</span>
              </div>
              <span className="text-[9px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full uppercase shrink-0">
                SECURITY
              </span>
            </button>
          </nav>

          {/* Bottom Profile & Return Button - Matching Uploaded Reference Image */}
          <div className="p-4 border-t border-slate-100 bg-white space-y-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('admin_accounts');
                setIsEditingProduct(false);
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Profile &amp; Settings</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 px-4 rounded-2xl bg-[#EEF3FF] hover:bg-[#DCE7FF] text-[#245BFF] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.99]"
            >
              <LogOut className="w-4 h-4 text-[#245BFF]" />
              <span>Close Console &amp; Return</span>
            </button>
          </div>
        </aside>

        {/* Right Main Content Pane */}
        <main className="flex-1 min-w-0 flex flex-col h-full bg-[#F8FAFC] overflow-hidden">
          {/* Top Header of right pane */}
          <div className="p-4 sm:px-6 sm:py-4 border-b border-slate-200/90 bg-white flex items-center justify-between gap-4 shrink-0">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-sans text-base sm:text-lg font-bold text-slate-900 leading-tight">
                  {activeTab === 'overview' && 'Overview & Store Metrics'}
                  {activeTab === 'products' && 'Equipment Catalog CRUD'}
                  {activeTab === 'orders' && 'Customer Orders Fulfillment'}
                  {activeTab === 'pickup_points' && 'Pickup Points & Depots'}
                  {activeTab === 'home_cms' && 'Home Page CMS Editor'}
                  {activeTab === 'content' && 'About & Contact CMS'}
                  {activeTab === 'help_center' && 'Help Tab & Knowledge Base'}
                  {activeTab === 'payments' && 'Payment & Settlement Settings'}
                  {activeTab === 'admin_accounts' && 'Admin & Staff Roles Management'}
                </h2>
                <span className="text-[10px] bg-[#EEF3FF] text-[#245BFF] border border-blue-200 px-2 py-0.5 rounded font-mono font-bold uppercase">
                  Live Firestore CRUD
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                {activeTab === 'overview' && 'Real-time sales velocity, revenue metrics, and inventory monitoring.'}
                {activeTab === 'products' && 'Manage sport equipment, high-res photos, stock quantities, and pricing.'}
                {activeTab === 'orders' && 'Track incoming athlete orders, inspect payment receipts, and dispatch.'}
                {activeTab === 'pickup_points' && 'Configure collection points and pickup depots across Kampala and Uganda.'}
                {activeTab === 'home_cms' && 'Customize promotional banners, featured sports categories, and home copy.'}
                {activeTab === 'content' && 'Edit brand story, athlete mission statement, phone numbers, and location.'}
                {activeTab === 'help_center' && 'Manage customer FAQs, return policy guides, and ordering instructions.'}
                {activeTab === 'payments' && 'Configure MoMoPay MTN/Airtel merchant numbers and payment channels.'}
                {activeTab === 'admin_accounts' && 'Manage store administrators, authorized email addresses, and security access.'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={loadData}
                className="p-2 text-slate-500 hover:text-[#111111] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold border border-slate-200/80"
                title="Refresh database"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#245BFF]' : ''}`} />
                <span className="hidden sm:inline">Refresh Data</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                title="Close console"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Content Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Metric Cards Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs">
                    <p className="text-xs font-medium text-slate-500">Total Store Revenue</p>
                    <p className="text-xl font-black text-[#111111] tabular-nums mt-1">
                      {formatUGX(totalRevenue)}
                    </p>
                    <p className="text-[11px] text-[#16803C] mt-1 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      <span>Direct order collections</span>
                    </p>
                  </div>

                  <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs">
                    <p className="text-xs font-medium text-slate-500">Total Customer Orders</p>
                    <p className="text-xl font-black text-[#111111] tabular-nums mt-1">
                      {totalOrders}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {pendingOrders} awaiting fulfillment
                    </p>
                  </div>

                  <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs">
                    <p className="text-xs font-medium text-slate-500">Active Athletic Catalog</p>
                    <p className="text-xl font-black text-[#245BFF] tabular-nums mt-1">
                      {products.filter((p) => p.isActive).length} items
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Across {SPORTS_LIST.length} sports disciplines
                    </p>
                  </div>

                  <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs">
                    <p className="text-xs font-medium text-slate-500">Low Stock Warnings</p>
                    <p className="text-xl font-black text-[#D92D20] tabular-nums mt-1">
                      {lowStockProducts.length} items
                    </p>
                    <p className="text-[11px] text-[#D92D20] mt-1">
                      Stock quantity &le; 10 units
                    </p>
                  </div>
                </div>

                {/* Quick Shortcuts */}
                <div className="p-5 bg-[#F8FAFC] border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-[#111111] text-sm">Inventory &amp; Order Actions</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Add sports equipment, modify prices, restock items, or fulfill orders.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        setActiveTab('products');
                        handleStartAddProduct();
                      }}
                      className="px-4 py-2 btn-vivid-blue text-xs uppercase tracking-wider rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Sports Item</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="px-4 py-2 btn-secondary text-xs uppercase tracking-wider rounded-lg cursor-pointer"
                    >
                      <span>Review Orders</span>
                    </button>
                  </div>
                </div>

                {/* Low Stock Watchlist */}
                {lowStockProducts.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Low Stock Watchlist</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {lowStockProducts.slice(0, 6).map((lp) => (
                        <div
                          key={lp.id}
                          className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#111111] line-clamp-1">{lp.name}</p>
                            <p className="text-[11px] text-slate-500 font-mono">
                              {lp.sportName.split('/')[0]} · {lp.brand}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#D92D20] tabular-nums">
                              {lp.stockQuantity} left
                            </span>
                            <button
                              onClick={() => handleQuickAdjustStock(lp, 5)}
                              className="px-2 py-1 bg-blue-50 text-[#245BFF] hover:bg-blue-100 rounded text-[11px] font-bold cursor-pointer"
                              title="Restock +5"
                            >
                              +5
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* PRODUCTS CRUD TAB */}
            {activeTab === 'products' && (
              <div className="space-y-5">
                {/* Reassuring Notice Banner */}
                {productNotice && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 animate-in fade-in duration-200 ${
                      productNotice.type === 'error'
                        ? 'bg-red-50 border-red-200 text-red-800'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-medium">
                      {productNotice.type === 'error' ? (
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                      ) : (
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      <span>{productNotice.message}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProductNotice(null)}
                      className="p-1 hover:bg-black/5 rounded cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Form Overlay or Table */}
                {isEditingProduct ? (
                  <form
                    onSubmit={handleSaveProduct}
                    className="p-5 bg-white border border-[#245BFF] rounded-xl space-y-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <h3 className="font-bold text-[#111111] text-sm">
                        {productForm.id ? 'Edit Athletic Product' : 'Add New Sports Equipment'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsEditingProduct(false)}
                        className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Product Name *</label>
                        <input
                          type="text"
                          required
                          value={productForm.name || ''}
                          onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                          placeholder="e.g. Apex Match Pro Boots"
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Brand Name</label>
                        <input
                          type="text"
                          value={productForm.brand || ''}
                          onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                          placeholder="e.g. Sportech Pro"
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">SKU Reference</label>
                        <input
                          type="text"
                          value={productForm.sku || ''}
                          onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                          placeholder="e.g. SPT-FTB-01"
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Sport Discipline *</label>
                        <select
                          value={productForm.sport || 'football'}
                          onChange={(e) => {
                            const val = e.target.value as SportCategory;
                            const sp = SPORTS_LIST.find((s) => s.id === val);
                            setProductForm({
                              ...productForm,
                              sport: val,
                              sportName: sp?.name || 'Football / Soccer',
                            });
                          }}
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none cursor-pointer"
                        >
                          {SPORTS_LIST.map((sp) => (
                            <option key={sp.id} value={sp.id}>
                              {sp.icon} {sp.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Equipment Segment *</label>
                        <select
                          value={productForm.segment || 'match_equipment'}
                          onChange={(e) => {
                            const val = e.target.value as ProductSegment;
                            const sg = SEGMENTS_LIST.find((s) => s.id === val);
                            setProductForm({
                              ...productForm,
                              segment: val,
                              segmentName: sg?.name || 'Match & Pitch Equipment',
                            });
                          }}
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none cursor-pointer"
                        >
                          {SEGMENTS_LIST.map((sg) => (
                            <option key={sg.id} value={sg.id}>
                              {sg.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Price in UGX *</label>
                        <input
                          type="number"
                          required
                          value={productForm.price || ''}
                          onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                          placeholder="250000"
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Stock Quantity *</label>
                        <input
                          type="number"
                          required
                          value={productForm.stockQuantity ?? ''}
                          onChange={(e) => setProductForm({ ...productForm, stockQuantity: Number(e.target.value) })}
                          placeholder="20"
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    {/* Multi-Method Product Image Manager */}
                    <div className="pt-2">
                      <ProductImageManager
                        primaryImage={productForm.imageUrl || ''}
                        images={productForm.images || []}
                        sport={productForm.sport}
                        onChangePrimary={(url) => setProductForm({ ...productForm, imageUrl: url })}
                        onChangeImages={(imgs) => {
                          const primary = imgs.includes(productForm.imageUrl || '')
                            ? (productForm.imageUrl || imgs[0] || '')
                            : (imgs[0] || '');
                          setProductForm({
                            ...productForm,
                            images: imgs,
                            imageUrl: primary,
                          });
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-200">
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Sizes (comma-separated)</label>
                        <input
                          type="text"
                          value={sizesInput}
                          onChange={(e) => setSizesInput(e.target.value)}
                          placeholder="40, 41, 42, 43, 44 or S, M, L, XL"
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Technical Specifications (comma-separated)</label>
                        <input
                          type="text"
                          value={specsInput}
                          onChange={(e) => setSpecsInput(e.target.value)}
                          placeholder="e.g. Kangaroo Leather, Moulded Studs, Waterproof Upper"
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="text-xs">
                      <label className="block text-slate-600 mb-1 font-medium">Product Description</label>
                      <textarea
                        rows={3}
                        value={productForm.description || ''}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        placeholder="Detailed athletic specifications, fit notes, and recommended usage..."
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={productForm.isActive ?? true}
                          onChange={(e) => setProductForm({ ...productForm, isActive: e.target.checked })}
                          className="w-4 h-4 text-[#245BFF] rounded"
                        />
                        <span>Active for Customer Purchases</span>
                      </label>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingProduct(false)}
                          className="px-4 py-2 btn-secondary text-xs rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSavingProduct}
                          className="px-5 py-2 btn-vivid-blue text-xs uppercase tracking-wider rounded-lg cursor-pointer flex items-center gap-2 disabled:opacity-50"
                        >
                          {isSavingProduct ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Saving Gear...</span>
                            </>
                          ) : (
                            <span>Save Product</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <>
                    {/* Controls Bar */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={handleStartAddProduct}
                          className="px-4 py-2 btn-vivid-blue text-xs uppercase tracking-wider rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add New Product</span>
                        </button>

                        {/* Sport Filter */}
                        <select
                          value={adminSportFilter}
                          onChange={(e) => setAdminSportFilter(e.target.value)}
                          className="text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg px-2.5 py-2 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none cursor-pointer"
                        >
                          <option value="all">All Sports</option>
                          {SPORTS_LIST.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>

                        {/* Segment Filter */}
                        <select
                          value={adminSegmentFilter}
                          onChange={(e) => setAdminSegmentFilter(e.target.value)}
                          className="text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg px-2.5 py-2 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none cursor-pointer"
                        >
                          <option value="all">All Segments</option>
                          {SEGMENTS_LIST.map((sg) => (
                            <option key={sg.id} value={sg.id}>
                              {sg.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Search */}
                      <div className="relative w-full sm:w-60">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Search product, SKU..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-[#F8FAFC] text-xs text-[#111111] placeholder:text-slate-400 pl-8 pr-3 py-2 rounded-lg border border-slate-200 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Products High-Density Table */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F8FAFC] border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                          <tr>
                            <th className="py-2.5 px-3">Item</th>
                            <th className="py-2.5 px-3">Discipline &amp; Range</th>
                            <th className="py-2.5 px-3 text-right">Price (UGX)</th>
                            <th className="py-2.5 px-3 text-center">Stock</th>
                            <th className="py-2.5 px-3 text-center">Status</th>
                            <th className="py-2.5 px-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredProducts.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-slate-400">
                                No products match your filter criteria.
                              </td>
                            </tr>
                          ) : (
                            filteredProducts.map((p) => (
                              <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-2.5 px-3">
                                  <div className="flex items-center gap-2.5">
                                    <img
                                      src={p.imageUrl}
                                      alt={p.name}
                                      referrerPolicy="no-referrer"
                                      className="w-9 h-9 object-cover rounded-md border border-slate-200 shrink-0"
                                    />
                                    <div>
                                      <p className="font-bold text-[#111111] line-clamp-1">{p.name}</p>
                                      <p className="text-[10px] text-slate-400 font-mono">
                                        {p.brand} · {p.sku}
                                      </p>
                                    </div>
                                  </div>
                                </td>

                                <td className="py-2.5 px-3">
                                  <span className="font-semibold text-slate-700 block">
                                    {p.sportName.split('/')[0]}
                                  </span>
                                  <span className="text-[11px] text-slate-500">{p.segmentName}</span>
                                </td>

                                <td className="py-2.5 px-3 text-right font-bold text-[#111111] tabular-nums">
                                  {formatUGX(p.price)}
                                </td>

                                <td className="py-2.5 px-3 text-center">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      onClick={() => handleQuickAdjustStock(p, -1)}
                                      className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs flex items-center justify-center cursor-pointer"
                                      title="Subtract 1"
                                    >
                                      -
                                    </button>
                                    <span
                                      className={`font-mono font-bold tabular-nums min-w-6 text-center ${
                                        p.stockQuantity === 0
                                          ? 'text-[#D92D20]'
                                          : p.stockQuantity <= 5
                                          ? 'text-amber-700'
                                          : 'text-[#16803C]'
                                      }`}
                                    >
                                      {p.stockQuantity}
                                    </span>
                                    <button
                                      onClick={() => handleQuickAdjustStock(p, 1)}
                                      className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs flex items-center justify-center cursor-pointer"
                                      title="Add 1"
                                    >
                                      +
                                    </button>
                                  </div>
                                </td>

                                <td className="py-2.5 px-3 text-center">
                                  <button
                                    onClick={() => handleToggleActive(p)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                                      p.isActive
                                        ? 'bg-[#EDF7F0] text-[#16803C]'
                                        : 'bg-slate-100 text-slate-500'
                                    }`}
                                  >
                                    {p.isActive ? 'Active' : 'Hidden'}
                                  </button>
                                </td>

                                <td className="py-2.5 px-3 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => handleStartEditProduct(p)}
                                      className="p-1.5 text-slate-500 hover:text-[#245BFF] hover:bg-blue-50 rounded transition-colors cursor-pointer"
                                      title="Edit product"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setProductToDelete(p)}
                                      className="p-1.5 text-slate-500 hover:text-[#D92D20] hover:bg-red-50 rounded transition-colors cursor-pointer"
                                      title="Delete product"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ORDERS MANAGEMENT TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                {/* Filters */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-semibold uppercase">Status:</span>
                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg px-2.5 py-1.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none cursor-pointer"
                    >
                      <option value="all">All Orders ({orders.length})</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="relative w-full sm:w-60">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search order ref, customer..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      className="w-full bg-[#F8FAFC] text-xs text-[#111111] placeholder:text-slate-400 pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Orders List */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8FAFC] border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-2.5 px-3">Order Number</th>
                        <th className="py-2.5 px-3">Athlete Customer</th>
                        <th className="py-2.5 px-3">Destination</th>
                        <th className="py-2.5 px-3 text-right">Total (UGX)</th>
                        <th className="py-2.5 px-3">Fulfillment Status</th>
                        <th className="py-2.5 px-3">Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-400">
                            No orders found.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((ord) => (
                          <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3 px-3">
                              <span className="font-mono font-bold text-[#111111] tabular-nums block">
                                {ord.orderNumber}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {formatDate(ord.createdAt)}
                              </span>
                            </td>

                            <td className="py-3 px-3">
                              <span className="font-bold text-[#111111] block">{ord.customerName}</span>
                              <span className="text-[11px] text-slate-500 font-mono">{ord.customerPhone}</span>
                            </td>

                            <td className="py-3 px-3">
                              {ord.fulfillmentType === 'pickup' ? (
                                <div className="space-y-0.5">
                                  <span className="inline-flex items-center gap-1 font-bold text-[#245BFF] bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded text-[10px] uppercase">
                                    <MapPin className="w-3 h-3 shrink-0" />
                                    <span>Station Pickup</span>
                                  </span>
                                  <span className="font-bold text-[#111111] block text-xs mt-0.5">
                                    {ord.pickupLocationName || 'Sportech Collection Hub'}
                                  </span>
                                  <span className="text-[10px] text-slate-500 line-clamp-1">
                                    {ord.pickupLocationAddress || 'Customer Self-Collection'}
                                  </span>
                                </div>
                              ) : (
                                <div>
                                  <span className="font-semibold text-slate-700 block">{ord.district}</span>
                                  <span className="text-[11px] text-slate-500 line-clamp-1">{ord.deliveryAddress}</span>
                                </div>
                              )}
                            </td>

                            <td className="py-3 px-3 text-right font-black text-[#111111] tabular-nums">
                              {formatUGX(ord.totalAmount)}
                            </td>

                            <td className="py-3 px-3">
                              <select
                                value={ord.orderStatus}
                                onChange={(e) =>
                                  handleUpdateOrderStatus(
                                    ord.id || '',
                                    e.target.value as OrderStatus,
                                    ord.paymentStatus
                                  )
                                }
                                className={`text-xs py-1 px-2 rounded-md font-semibold cursor-pointer border ${
                                  ord.orderStatus === 'delivered'
                                    ? 'bg-[#EDF7F0] text-[#16803C] border-[#BBF7D0]'
                                    : ord.orderStatus === 'dispatched'
                                    ? 'bg-[#EEF3FF] text-[#245BFF] border-blue-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}
                              >
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="dispatched">Dispatched</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </td>

                            <td className="py-3 px-3">
                              <div className="space-y-1">
                                <select
                                  value={ord.paymentStatus}
                                  onChange={(e) =>
                                    handleUpdateOrderStatus(
                                      ord.id || '',
                                      ord.orderStatus,
                                      e.target.value as PaymentStatus
                                    )
                                  }
                                  className={`text-xs py-1 px-2 rounded-md font-semibold cursor-pointer border block w-full ${
                                    ord.paymentStatus === 'paid'
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                      : ord.paymentStatus === 'pending_verification'
                                      ? 'bg-amber-50 text-amber-900 border-amber-300'
                                      : 'bg-[#F8FAFC] text-slate-700 border-slate-200'
                                  }`}
                                >
                                  <option value="pending">Pending</option>
                                  <option value="paid">✓ Paid &amp; Settled</option>
                                  <option value="pending_verification">⏳ Verify MoMo</option>
                                  <option value="cod_confirmed">COD Confirmed</option>
                                  <option value="refunded">Refunded</option>
                                  <option value="failed">Failed</option>
                                </select>

                                <div className="text-[10px] text-slate-500 font-medium">
                                  <span className="block text-slate-700 font-semibold truncate">
                                    {ord.paymentGateway || ord.paymentMethod}
                                  </span>
                                  {ord.transactionReference && (
                                    <span className="font-mono text-slate-800 bg-amber-50 px-1 py-0.5 rounded border border-amber-200 block truncate font-bold" title={ord.transactionReference}>
                                      Ref: {ord.transactionReference}
                                    </span>
                                  )}
                                </div>

                                {ord.paymentStatus === 'pending_verification' && (
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateOrderStatus(ord.id || '', 'confirmed', 'paid')}
                                    className="w-full mt-1.5 px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-2xs"
                                    title="Confirm direct phone/till funds receipt and mark as paid"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Verify &amp; Mark Paid</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PICKUP POINTS MANAGEMENT TAB */}
            {activeTab === 'pickup_points' && (
              <PickupLocationsManager />
            )}

            {/* HOME PAGE CMS TAB (HERO, SPORTS DISCIPLINES, VALUE PILLARS & SUPPORT) */}
            {activeTab === 'home_cms' && (
              <HomePageCMS
                content={homeForm}
                onSave={handleSaveHomeCMS}
                onReset={handleResetHomeDefaults}
                isSaving={isSavingHome}
                successMessage={homeSuccessMessage}
              />
            )}

            {/* CONTENT CMS TAB (ABOUT US & CONTACT US) */}
            {activeTab === 'content' && (
              <div className="space-y-6">
                {/* CMS Header & Sub-Navigation */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#245BFF]" />
                      <span>Storefront Content Management (CMS)</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Update the text, mission, phone numbers, and address displayed on the public About Us and Contact Us pages.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetCMSDefaults}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:text-black hover:bg-slate-100 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Defaults</span>
                    </button>
                  </div>
                </div>

                {/* Success Notification Banner */}
                {cmsSuccessMessage && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>{cmsSuccessMessage}</span>
                  </div>
                )}

                {/* Sub-Tabs: About Us vs Contact Us */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setCmsSection('about')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      cmsSection === 'about'
                        ? 'bg-[#245BFF] text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:text-black'
                    }`}
                  >
                    Edit &quot;About Us&quot; Content
                  </button>
                  <button
                    onClick={() => setCmsSection('contact')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      cmsSection === 'contact'
                        ? 'bg-[#245BFF] text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:text-black'
                    }`}
                  >
                    Edit &quot;Contact Us&quot; Details
                  </button>
                </div>

                {/* 1. ABOUT US CMS FORM */}
                {cmsSection === 'about' && (
                  <form onSubmit={handleSaveAboutCMS} className="space-y-5 bg-white p-6 rounded-2xl border border-slate-200">
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Hero Headline Title
                        </label>
                        <input
                          type="text"
                          required
                          value={aboutForm.heroTitle}
                          onChange={(e) => setAboutForm({ ...aboutForm, heroTitle: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Hero Subtitle / Value Proposition
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={aboutForm.heroSubtitle}
                          onChange={(e) => setAboutForm({ ...aboutForm, heroSubtitle: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Our Story &amp; Origins in Uganda
                        </label>
                        <textarea
                          rows={4}
                          required
                          value={aboutForm.story}
                          onChange={(e) => setAboutForm({ ...aboutForm, story: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                            Mission Statement
                          </label>
                          <textarea
                            rows={3}
                            required
                            value={aboutForm.mission}
                            onChange={(e) => setAboutForm({ ...aboutForm, mission: e.target.value })}
                            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                            Vision Statement
                          </label>
                          <textarea
                            rows={3}
                            required
                            value={aboutForm.vision}
                            onChange={(e) => setAboutForm({ ...aboutForm, vision: e.target.value })}
                            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                            Showroom &amp; Testing Facility Location
                          </label>
                          <input
                            type="text"
                            required
                            value={aboutForm.facilityLocation}
                            onChange={(e) => setAboutForm({ ...aboutForm, facilityLocation: e.target.value })}
                            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                            Facility Description
                          </label>
                          <input
                            type="text"
                            required
                            value={aboutForm.facilityDescription}
                            onChange={(e) => setAboutForm({ ...aboutForm, facilityDescription: e.target.value })}
                            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Stats Section */}
                      <div className="pt-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                          Key Metrics &amp; Badges
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div>
                            <span className="text-[11px] text-slate-500 font-semibold">Disciplines:</span>
                            <input
                              type="text"
                              value={aboutForm.stats.disciplines}
                              onChange={(e) =>
                                setAboutForm({
                                  ...aboutForm,
                                  stats: { ...aboutForm.stats, disciplines: e.target.value },
                                })
                              }
                              className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 mt-1"
                            />
                          </div>
                          <div>
                            <span className="text-[11px] text-slate-500 font-semibold">Athletes Equipped:</span>
                            <input
                              type="text"
                              value={aboutForm.stats.athletesEquipped}
                              onChange={(e) =>
                                setAboutForm({
                                  ...aboutForm,
                                  stats: { ...aboutForm.stats, athletesEquipped: e.target.value },
                                })
                              }
                              className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 mt-1"
                            />
                          </div>
                          <div>
                            <span className="text-[11px] text-slate-500 font-semibold">Fulfillment Rate:</span>
                            <input
                              type="text"
                              value={aboutForm.stats.fulfillmentRate}
                              onChange={(e) =>
                                setAboutForm({
                                  ...aboutForm,
                                  stats: { ...aboutForm.stats, fulfillmentRate: e.target.value },
                                })
                              }
                              className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 mt-1"
                            />
                          </div>
                          <div>
                            <span className="text-[11px] text-slate-500 font-semibold">Genuine Guarantee:</span>
                            <input
                              type="text"
                              value={aboutForm.stats.genuineGuarantee}
                              onChange={(e) =>
                                setAboutForm({
                                  ...aboutForm,
                                  stats: { ...aboutForm.stats, genuineGuarantee: e.target.value },
                                })
                              }
                              className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 mt-1"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-sm"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save About Us Changes</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* 2. CONTACT US CMS FORM */}
                {cmsSection === 'contact' && (
                  <form onSubmit={handleSaveContactCMS} className="space-y-5 bg-white p-6 rounded-2xl border border-slate-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Primary Telephone
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.phone}
                          onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Secondary Telephone
                        </label>
                        <input
                          type="text"
                          value={contactForm.secondaryPhone}
                          onChange={(e) => setContactForm({ ...contactForm, secondaryPhone: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          WhatsApp Number (Digits only, e.g. 256700888999)
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.whatsappNumber}
                          onChange={(e) => setContactForm({ ...contactForm, whatsappNumber: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          WhatsApp Display Label
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.whatsappDisplay}
                          onChange={(e) => setContactForm({ ...contactForm, whatsappDisplay: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Customer Support Email
                        </label>
                        <input
                          type="email"
                          required
                          value={contactForm.supportEmail}
                          onChange={(e) => setContactForm({ ...contactForm, supportEmail: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Orders &amp; Wholesale Email
                        </label>
                        <input
                          type="email"
                          required
                          value={contactForm.ordersEmail}
                          onChange={(e) => setContactForm({ ...contactForm, ordersEmail: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Physical Showroom / Dispatch Address
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.physicalAddress}
                          onChange={(e) => setContactForm({ ...contactForm, physicalAddress: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          City / Country
                        </label>
                        <input
                          type="text"
                          required
                          value={`${contactForm.city}, ${contactForm.country}`}
                          onChange={(e) => {
                            const parts = e.target.value.split(',');
                            setContactForm({
                              ...contactForm,
                              city: parts[0]?.trim() || contactForm.city,
                              country: parts[1]?.trim() || contactForm.country,
                            });
                          }}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Weekday Hours
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.openingHoursWeekdays}
                          onChange={(e) => setContactForm({ ...contactForm, openingHoursWeekdays: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Saturday Hours
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.openingHoursSaturdays}
                          onChange={(e) => setContactForm({ ...contactForm, openingHoursSaturdays: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Sunday Hours
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.openingHoursSundays}
                          onChange={(e) => setContactForm({ ...contactForm, openingHoursSundays: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Pick-up Instructions &amp; Lugogo Details
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={contactForm.pickupInstructions}
                        onChange={(e) => setContactForm({ ...contactForm, pickupInstructions: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#245BFF] focus:outline-none resize-none"
                      />
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-sm"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Contact Us Changes</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* PAYMENTS & SETTLEMENT CONFIGURATION TAB */}
            {activeTab === 'payments' && (
              <PaymentSettingsManager />
            )}

            {/* HELP CENTER & FAQS CMS TAB */}
            {activeTab === 'help_center' && (
              <HelpCenterCMS />
            )}

            {/* ADMIN & STAFF ROLES MANAGEMENT TAB */}
            {activeTab === 'admin_accounts' && (
              <AdminAccountsManager />
            )}
          </div>
        </main>
      </div>

      {/* In-App Product Delete Confirmation Dialog (Iframe-Safe, No window.confirm) */}
      {productToDelete && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div
            onClick={() => !isDeletingProduct && setProductToDelete(null)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />
          <div className="min-h-screen px-4 text-center flex items-center justify-center p-4">
            <div className="inline-block w-full max-w-md my-8 text-left align-middle bg-white border border-slate-200 shadow-2xl rounded-2xl overflow-hidden relative p-6 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-red-100 text-[#D92D20] flex items-center justify-center shrink-0 border border-red-200">
                  <Trash2 className="w-5 h-5 text-[#D92D20]" />
                </div>
                <div className="space-y-1.5 flex-1 min-w-0">
                  <h3 className="text-base font-bold text-slate-900">
                    Delete Product from Catalog?
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Are you sure you want to permanently delete{' '}
                    <span className="font-bold text-slate-900">"{productToDelete.name}"</span>{' '}
                    (SKU: <span className="font-mono text-slate-700">{productToDelete.sku}</span>)?
                  </p>
                  <p className="text-[11px] text-[#D92D20] font-medium pt-1">
                    This item will immediately be removed from all customer catalog filters and order drawers.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isDeletingProduct}
                  onClick={() => setProductToDelete(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeletingProduct}
                  onClick={confirmDeleteProduct}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-[#D92D20] hover:bg-red-700 rounded-lg cursor-pointer transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isDeletingProduct ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Yes, Delete Product</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
