import React, { useState, useEffect } from 'react';
import { X, User, LogOut, Package, Mail, Lock, Eye, EyeOff, Shield, RefreshCw, Trophy, CheckCircle2, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchCustomerOrders } from '../../services/products';
import { Order, OrderItemSnapshot } from '../../types';
import { formatUGX, formatDate } from '../../utils/format';
import { UGANDAN_DISTRICTS } from '../../data/initialProducts';
import { BrandLogo } from '../layout/BrandLogo';
import { UserAvatar } from '../layout/UserAvatar';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAdmin: () => void;
  authNotice?: string | null;
  initialTab?: 'profile' | 'orders' | 'auth';
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  onOpenAdmin,
  authNotice,
  initialTab,
}) => {
  const {
    user,
    userProfile,
    isAdmin,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    resetPassword,
    logout,
    updateDeliveryAddress,
    updateProfilePhoto,
    quickAthleteSignIn,
    setDemoAdminMode,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'auth'>(initialTab || 'profile');
  const [authMode, setAuthMode] = useState<'signin' | 'register' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Profile fields editing
  const [profileAddress, setProfileAddress] = useState(userProfile?.defaultDeliveryAddress || '');
  const [profileDistrict, setProfileDistrict] = useState(userProfile?.district || UGANDAN_DISTRICTS[0].name);
  const [profilePhone, setProfilePhone] = useState(userProfile?.phoneNumber || '');
  const [profilePhotoInput, setProfilePhotoInput] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialTab) {
        setActiveTab(initialTab);
      } else if (!user || authNotice) {
        setActiveTab('auth');
      } else {
        setActiveTab('profile');
      }
    }
  }, [isOpen, user, authNotice, initialTab]);

  useEffect(() => {
    if (userProfile || user) {
      setProfileAddress(userProfile?.defaultDeliveryAddress || '');
      setProfileDistrict(userProfile?.district || UGANDAN_DISTRICTS[0].name);
      setProfilePhone(userProfile?.phoneNumber || '');
      setProfilePhotoInput(
        userProfile?.photoURL ||
        user?.photoURL ||
        user?.providerData?.find((p) => Boolean(p.photoURL))?.photoURL ||
        ''
      );
    }
  }, [userProfile, user]);

  useEffect(() => {
    if (user && isOpen) {
      loadOrders();
    }
  }, [user, isOpen]);

  const loadOrders = async () => {
    if (!user) return;
    setLoadingOrders(true);
    try {
      const ords = await fetchCustomerOrders(user.uid);
      setOrders(ords.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()));
    } catch (err) {
      console.warn('Orders load notice:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  if (!isOpen) return null;

  const handleSwitchAuthMode = (mode: 'signin' | 'register' | 'forgot') => {
    setAuthMode(mode);
    setAuthError(null);
    setAuthSuccess(null);
    setPassword('');
    setConfirmPassword('');
    if (mode === 'register') {
      setEmail('');
      setFullName('');
    }
  };

  const handleStartNewSignup = async () => {
    await logout();
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setAuthError(null);
    setAuthSuccess('Ready to register a new athlete profile. Please enter your details below.');
    setAuthMode('register');
    setActiveTab('auth');
  };

  const handleSignOut = async () => {
    await logout();
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setAuthError(null);
    setAuthSuccess('You have been signed out successfully.');
    setAuthMode('signin');
    setActiveTab('auth');
  };

  const handleGoogleAuth = async (preferRedirect = false) => {
    setAuthError(null);
    setIsSubmitting(true);
    try {
      await signInWithGoogle(preferRedirect);
      setActiveTab('profile');
    } catch (err: unknown) {
      const fbErr = err as { code?: string; message?: string };
      if (fbErr?.code === 'auth/popup-closed-by-user') {
        setAuthError('Google sign-in was closed before completing.');
      } else if (
        fbErr?.code === 'auth/unauthorized-domain' ||
        fbErr?.message?.includes('unauthorized-domain') ||
        fbErr?.message?.includes('authorized domain')
      ) {
        setAuthError(
          'This domain (e.g. Cloudflare Pages) is not yet in Firebase Authorized Domains. To enable Google sign-in: open Firebase Console → Authentication → Settings → Authorized domains and add your domain. In the meantime, use Email/Password or the Instant Test buttons below!'
        );
      } else if (
        fbErr?.code === 'auth/popup-blocked' ||
        fbErr?.message?.includes('popup-blocked') ||
        fbErr?.message?.includes('popup')
      ) {
        setAuthError(
          'Google popup was blocked by browser sandbox settings. Click "Open Google via Full Redirect" below or enter your email to sign in.'
        );
      } else {
        const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
        setAuthError(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setIsSubmitting(true);

    try {
      if (authMode === 'forgot') {
        if (!email.trim()) throw new Error('Please enter your email address.');
        await resetPassword(email.trim());
        setAuthSuccess('Password reset link sent to your email.');
      } else if (authMode === 'register') {
        if (!email.trim() || !password) throw new Error('Please enter email and password.');
        if (password !== confirmPassword) throw new Error('Passwords do not match.');
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');
        await registerWithEmail(email.trim(), password, fullName.trim());
        setAuthSuccess(`Account created! Welcome to Sportech Athlete Shop, ${fullName.trim() || 'Athlete'}.`);
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setFullName('');
        setActiveTab('profile');
      } else {
        if (!email.trim() || !password) throw new Error('Please enter email and password.');
        await signInWithEmail(email.trim(), password);
        setAuthSuccess('Welcome back! You are now signed in.');
        setEmail('');
        setPassword('');
        setActiveTab('profile');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setAuthError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await updateDeliveryAddress(profileAddress, profileDistrict, profilePhone);
      if (profilePhotoInput.trim()) {
        await updateProfilePhoto(profilePhotoInput.trim());
      }
      setProfileSavedMsg(true);
      setTimeout(() => setProfileSavedMsg(false), 2500);
    } catch (err: unknown) {
      console.error('Save profile error:', err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const currentDisplayName =
    userProfile?.fullName ||
    user?.displayName ||
    (user?.email ? user.email.split('@')[0] : 'Athlete');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div onClick={onClose} className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" />

      <div className="min-h-screen px-4 text-center flex items-center justify-center p-4">
        <div className="inline-block w-full max-w-2xl my-8 text-left align-middle bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden relative text-[#111111]">
          {/* Header with Fine-Tuned Brand Logo and Dynamic User Avatar */}
          <div className="p-4 sm:p-5 border-b border-slate-200/90 flex items-center justify-between bg-white">
            <div className="flex items-center gap-3">
              <UserAvatar size="md" />
              <div>
                <h2 className="font-sans text-base font-bold text-[#111111] flex items-center gap-2">
                  <span>Athlete Profile &amp; Hub</span>
                  {user && (
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-green-100 text-[#16803C] px-2 py-0.5 rounded-full">
                      Logged In
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-500">
                  {user ? (user.email || currentDisplayName) : 'Sign in to access order tracking and fast checkout'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 bg-[#F8FAFC] px-5 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-3 px-4 border-b-2 cursor-pointer transition-colors ${
                activeTab === 'profile'
                  ? 'border-[#245BFF] text-[#245BFF] font-bold'
                  : 'border-transparent text-slate-600 hover:text-[#111111]'
              }`}
            >
              Athlete Profile
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-3 px-4 border-b-2 cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeTab === 'orders'
                  ? 'border-[#245BFF] text-[#245BFF] font-bold'
                  : 'border-transparent text-slate-600 hover:text-[#111111]'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Order History</span>
              {orders.length > 0 && (
                <span className="font-mono text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-full tabular-nums">
                  {orders.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('auth')}
              className={`py-3 px-4 border-b-2 cursor-pointer transition-colors ${
                activeTab === 'auth'
                  ? 'border-[#245BFF] text-[#245BFF] font-bold'
                  : 'border-transparent text-slate-600 hover:text-[#111111]'
              }`}
            >
              {user ? 'Account Settings' : 'Sign In / Register'}
            </button>
          </div>

          {/* Notice Banner (e.g. from trying to add to cart without sign in) */}
          {authNotice && !user && (
            <div className="mx-6 mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5 animate-in fade-in">
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
              <div>
                <span className="font-bold block">Sign In or Sign Up Required:</span>
                <span className="text-amber-800">{authNotice}</span>
              </div>
            </div>
          )}

          {/* Tab Content */}
          <div className="p-6">
            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                {user ? (
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    {/* User Identity Banner: Real photo from Google/account with real name */}
                    <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <UserAvatar size="lg" />
                        <div>
                          <h3 className="font-bold text-[#111111] text-sm sm:text-base">
                            {currentDisplayName}
                          </h3>
                          <p className="text-xs text-slate-500 font-mono">{user.email}</p>
                          <span className="inline-block mt-1 text-[10px] font-semibold text-[#245BFF] bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                            Verified Athlete Account
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleStartNewSignup}
                          className="text-xs text-[#245BFF] hover:bg-blue-50 px-3 py-2 rounded-lg flex items-center gap-1.5 font-semibold cursor-pointer border border-blue-200 transition-colors shrink-0"
                          title="Sign out and create a brand new athlete account"
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>+ New Athlete Signup</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="text-xs text-[#D92D20] hover:bg-red-50 px-3 py-2 rounded-lg flex items-center gap-1.5 font-semibold cursor-pointer border border-red-200 transition-colors shrink-0"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>

                    {/* Dedicated Admin Portal & CRUD Card - Appears on Account page after Admin logs in */}
                    {isAdmin && (
                      <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-blue-500/30">
                        <div className="space-y-1 text-left">
                          <div className="flex items-center gap-2 text-xs font-bold text-blue-300 uppercase tracking-wider">
                            <ShieldCheck className="w-4 h-4 text-emerald-400" />
                            <span>Administrator Control Console</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Authorized as Store Administrator. Add or edit equipment, restock inventory, manage orders, and update site content.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenAdmin();
                          }}
                          className="px-4 py-2.5 rounded-lg bg-[#245BFF] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer shrink-0"
                        >
                          <span>Open Admin CRUD</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Account Image & Profile Photo Selector */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                          Account Image / Profile Photo
                        </label>
                        <span className="text-[10px] text-[#245BFF] font-semibold">
                          Google Photo or Custom Avatar
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={profilePhotoInput}
                          onChange={(e) => setProfilePhotoInput(e.target.value)}
                          placeholder="Paste image link, or sign in with Google to auto-sync your photo..."
                          className="flex-1 bg-white border border-slate-200 rounded-lg p-2 text-xs text-[#111111] focus:border-[#245BFF] focus:outline-none"
                        />
                        {profilePhotoInput && (
                          <button
                            type="button"
                            onClick={() => setProfilePhotoInput('')}
                            className="px-2.5 py-1 text-[11px] bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg cursor-pointer font-semibold"
                          >
                            Reset
                          </button>
                        )}
                      </div>

                      {/* Quick preset athlete avatars */}
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="text-[11px] text-slate-500 font-medium shrink-0">Presets:</span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {[
                            { name: 'Sprinter', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
                            { name: 'Striker', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' },
                            { name: 'Hooper', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80' },
                            { name: 'Champion', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80' },
                          ].map((avatar) => (
                            <button
                              key={avatar.name}
                              type="button"
                              onClick={() => setProfilePhotoInput(avatar.url)}
                              className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white border border-slate-200 hover:border-[#245BFF] hover:text-[#245BFF] transition-all cursor-pointer"
                            >
                              {avatar.name}
                            </button>
                          ))}
                          {user?.photoURL && user.photoURL !== profilePhotoInput && (
                            <button
                              type="button"
                              onClick={() => setProfilePhotoInput(user.photoURL || '')}
                              className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 border border-blue-200 text-[#245BFF] hover:bg-blue-100 transition-all cursor-pointer"
                            >
                              Sync Google Photo
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Default District</label>
                        <select
                          value={profileDistrict}
                          onChange={(e) => setProfileDistrict(e.target.value)}
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none cursor-pointer"
                        >
                          {UGANDAN_DISTRICTS.map((d) => (
                            <option key={d.name} value={d.name}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Phone Number</label>
                        <input
                          type="tel"
                          value={profilePhone}
                          onChange={(e) => setProfilePhone(e.target.value)}
                          placeholder="0770 123 456"
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="text-xs">
                      <label className="block text-slate-600 mb-1 font-medium">Default Delivery Address</label>
                      <input
                        type="text"
                        value={profileAddress}
                        onChange={(e) => setProfileAddress(e.target.value)}
                        placeholder="e.g. Plot 12 Hannington Road, Kampala"
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="submit"
                        disabled={isSavingProfile}
                        className="px-5 py-2.5 btn-vivid-blue text-xs uppercase tracking-wider rounded-lg cursor-pointer"
                      >
                        {isSavingProfile ? 'Saving...' : 'Save Profile Changes'}
                      </button>

                      {profileSavedMsg && (
                        <span className="text-xs text-[#16803C] font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Delivery details updated</span>
                        </span>
                      )}
                    </div>
                  </form>
                ) : (
                  <div className="text-center py-8 space-y-3">
                    <User className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-sm font-bold text-[#111111]">Guest Athlete Mode</p>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Sign in to store default club addresses, check out in one click, and access live delivery dispatch tracking.
                    </p>
                    <button
                      onClick={() => setActiveTab('auth')}
                      className="px-5 py-2.5 btn-vivid-blue text-xs uppercase tracking-wider rounded-lg cursor-pointer inline-flex items-center gap-2"
                    >
                      <span>Sign In or Register</span>
                    </button>
                  </div>
                )}

                {/* Admin Management Toggle */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#245BFF]" />
                    <span className="font-semibold text-slate-700">Admin Privileges:</span>
                    <span className="text-slate-500">{isAdmin ? 'Active' : 'Disabled'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setDemoAdminMode(!isAdmin)}
                      className="px-3 py-1.5 btn-secondary text-xs rounded-lg cursor-pointer"
                    >
                      {isAdmin ? 'Revoke Admin' : 'Enable Admin'}
                    </button>
                    {isAdmin && (
                      <button
                        onClick={onOpenAdmin}
                        className="px-3 py-1.5 btn-vivid-blue text-xs rounded-lg cursor-pointer"
                      >
                        Open Console
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Track status and history of your athletic orders</span>
                  <button
                    onClick={loadOrders}
                    className="flex items-center gap-1 text-[#245BFF] hover:underline cursor-pointer font-semibold"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Refresh</span>
                  </button>
                </div>

                {loadingOrders ? (
                  <div className="py-12 text-center text-xs text-slate-400">Loading order records...</div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-10 space-y-2">
                    <Package className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-sm font-bold text-[#111111]">No orders found</p>
                    <p className="text-xs text-slate-500">You haven't placed any equipment orders yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                    {orders.map((ord) => {
                      let itemsArr: OrderItemSnapshot[] = [];
                      try {
                        itemsArr = typeof ord.items === 'string' ? JSON.parse(ord.items) : ord.items;
                      } catch {
                        itemsArr = [];
                      }

                      return (
                        <div
                          key={ord.id}
                          className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-[#111111] tabular-nums">
                              {ord.orderNumber}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                ord.orderStatus === 'delivered'
                                  ? 'bg-[#EDF7F0] text-[#16803C]'
                                  : ord.orderStatus === 'dispatched'
                                  ? 'bg-[#EEF3FF] text-[#245BFF]'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {ord.orderStatus}
                            </span>
                          </div>

                          <div className="text-slate-600 space-y-0.5">
                            {ord.fulfillmentType === 'pickup' ? (
                              <div className="flex items-center gap-1.5 text-[#245BFF] font-semibold">
                                <span className="text-[10px] bg-blue-100 text-[#245BFF] px-1.5 py-0.5 rounded font-bold">
                                  Station Pickup
                                </span>
                                <span className="text-[#111111] font-bold">{ord.pickupLocationName || ord.deliveryAddress}</span>
                              </div>
                            ) : (
                              <p className="font-semibold text-[#111111]">{ord.deliveryAddress}, {ord.district}</p>
                            )}
                            <p className="text-slate-400 text-[11px] font-mono">{formatDate(ord.createdAt)}</p>
                          </div>

                          <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between font-bold">
                            <span className="text-slate-500">{itemsArr.length} items</span>
                            <span className="text-[#245BFF] tabular-nums">{formatUGX(ord.totalAmount)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* AUTH TAB */}
            {activeTab === 'auth' && (
              <div className="space-y-4">
                {authError && (
                  <div className="p-3 bg-[#FEF3F2] border border-[#FECDCA] rounded-lg text-xs text-[#D92D20]">
                    {authError}
                  </div>
                )}
                {authSuccess && (
                  <div className="p-3 bg-[#EDF7F0] border border-[#BBF7D0] rounded-lg text-xs text-[#16803C]">
                    {authSuccess}
                  </div>
                )}

                <div className="flex border-b border-slate-200 text-xs font-semibold gap-4 mb-4">
                  <button
                    onClick={() => handleSwitchAuthMode('signin')}
                    className={`pb-2 border-b-2 cursor-pointer ${
                      authMode === 'signin' ? 'border-[#245BFF] text-[#245BFF]' : 'border-transparent text-slate-500'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => handleSwitchAuthMode('register')}
                    className={`pb-2 border-b-2 cursor-pointer ${
                      authMode === 'register' ? 'border-[#245BFF] text-[#245BFF]' : 'border-transparent text-slate-500'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    onClick={() => handleSwitchAuthMode('forgot')}
                    className={`pb-2 border-b-2 cursor-pointer ${
                      authMode === 'forgot' ? 'border-[#245BFF] text-[#245BFF]' : 'border-transparent text-slate-500'
                    }`}
                  >
                    Reset Password
                  </button>
                </div>

                <form onSubmit={handleEmailAuth} className="space-y-3 text-xs">
                  {authMode === 'register' && (
                    <div>
                      <label className="block text-slate-600 mb-1 font-medium">Full Name</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Dennis Onyango"
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="athlete@example.com"
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                    />
                  </div>

                  {authMode !== 'forgot' && (
                    <div>
                      <label className="block text-slate-600 mb-1 font-medium">Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 pr-10 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {authMode === 'register' && (
                    <div>
                      <label className="block text-slate-600 mb-1 font-medium">Confirm Password</label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-2.5 text-[#111111] focus:bg-white focus:border-[#245BFF] focus:outline-none"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 btn-vivid-blue rounded-lg text-xs uppercase tracking-wider font-bold cursor-pointer"
                  >
                    {isSubmitting
                      ? 'Processing...'
                      : authMode === 'signin'
                      ? 'Sign In to Sportech'
                      : authMode === 'register'
                      ? 'Create Athlete Account'
                      : 'Send Password Reset Link'}
                  </button>
                </form>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-2 text-slate-400">or continue with</span>
                  </div>
                </div>

                {/* Google Sign-in button */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleGoogleAuth(false)}
                    disabled={isSubmitting}
                    className="w-full py-2.5 btn-secondary rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-2xs hover:border-[#245BFF]"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Sign in with Google</span>
                  </button>

                  {/* Fallback button if popup was blocked by browser sandbox */}
                  {authError && (authError.includes('popup') || authError.includes('blocked')) && (
                    <button
                      type="button"
                      onClick={() => handleGoogleAuth(true)}
                      disabled={isSubmitting}
                      className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-[#245BFF] border border-blue-200 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Open Google via Full Redirect</span>
                    </button>
                  )}

                  {/* Instant 1-Click Access for Cloudflare / Demo testing */}
                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2 text-center">
                      Quick Access (Testing & Cloudflare Deployments)
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          setIsSubmitting(true);
                          setAuthError(null);
                          try {
                            await quickAthleteSignIn(false);
                            setActiveTab('profile');
                          } catch (e) {
                            setAuthError(e instanceof Error ? e.message : 'Sign in failed');
                          } finally {
                            setIsSubmitting(false);
                          }
                        }}
                        disabled={isSubmitting}
                        className="p-2 border border-slate-200 hover:border-[#245BFF] bg-slate-50 hover:bg-blue-50/50 rounded-lg text-left transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 group-hover:text-[#245BFF]">
                          <Trophy className="w-3.5 h-3.5 text-[#245BFF]" />
                          <span>Athlete Access</span>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5">Denis Kigozi (Shopper)</div>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          setIsSubmitting(true);
                          setAuthError(null);
                          try {
                            await quickAthleteSignIn(true);
                            setActiveTab('profile');
                          } catch (e) {
                            setAuthError(e instanceof Error ? e.message : 'Sign in failed');
                          } finally {
                            setIsSubmitting(false);
                          }
                        }}
                        disabled={isSubmitting}
                        className="p-2 border border-slate-200 hover:border-[#DC2626] bg-slate-50 hover:bg-red-50/50 rounded-lg text-left transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 group-hover:text-[#DC2626]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#DC2626]" />
                          <span>Store Admin</span>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5">Shafik Matovu (Manager)</div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
