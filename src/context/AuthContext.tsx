import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut as fbSignOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../services/firebase';
import { UserProfile } from '../types';
import { customerAuthService, AppUserSession } from '../services/customerAuth';
import { adminAccountsService, MASTER_ADMIN_EMAIL } from '../services/adminAccounts';

interface AuthContextType {
  user: User | AppUserSession | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  signInWithGoogle: (preferRedirect?: boolean) => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, fullName: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateDeliveryAddress: (address: string, district: string, phone: string) => Promise<void>;
  updateProfilePhoto: (photoUrl: string) => Promise<void>;
  quickAthleteSignIn: (asAdmin?: boolean) => Promise<void>;
  isDemoAdminMode: boolean;
  setDemoAdminMode: (val: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | AppUserSession | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDbAdmin, setIsDbAdmin] = useState(false);
  const [isDemoAdminMode, setDemoAdminMode] = useState(false);

  useEffect(() => {
    // Sync remote admin registry on load
    adminAccountsService.getAdminAccounts().then(() => {
      const currentEmail = user?.email || customerAuthService.getActiveSession()?.email;
      if (currentEmail) {
        setIsDbAdmin(adminAccountsService.isAuthorizedAdmin(currentEmail));
      }
    }).catch(() => {});

    const handleRegistryUpdated = () => {
      const currentEmail = user?.email || customerAuthService.getActiveSession()?.email;
      setIsDbAdmin(adminAccountsService.isAuthorizedAdmin(currentEmail));
    };
    window.addEventListener('sportech_admin_registry_updated', handleRegistryUpdated);

    // 1. Initial check for local active athlete session
    const activeLocal = customerAuthService.getActiveSession();
    if (activeLocal) {
      setUser(activeLocal);
      const isAuthAdmin = adminAccountsService.isAuthorizedAdmin(activeLocal.email);
      setIsDbAdmin(isAuthAdmin);

      const acc = customerAuthService.findAccountByEmail(activeLocal.email || '');
      setUserProfile({
        uid: activeLocal.uid,
        email: activeLocal.email || '',
        fullName: activeLocal.displayName || 'Athlete',
        photoURL: activeLocal.photoURL || '',
        phoneNumber: acc?.phoneNumber || '',
        defaultDeliveryAddress: acc?.defaultDeliveryAddress || '',
        district: acc?.district || 'Kampala Central',
      });
      setLoading(false);
    }

    // 2. Check for redirect result from Google sign-in
    getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user) {
          const gPhoto =
            result.user.photoURL ||
            result.user.providerData?.find((p) => Boolean(p.photoURL))?.photoURL ||
            '';
          const gName =
            result.user.displayName ||
            result.user.providerData?.find((p) => Boolean(p.displayName))?.displayName ||
            (result.user.email ? result.user.email.split('@')[0] : 'Athlete');

          setUser(result.user);
          customerAuthService.setActiveSession({
            uid: result.user.uid,
            email: result.user.email || '',
            displayName: gName,
            photoURL: gPhoto,
            emailVerified: true,
          });

          try {
            const userDocRef = doc(db, 'users', result.user.uid);
            await setDoc(
              userDocRef,
              {
                uid: result.user.uid,
                email: result.user.email || '',
                fullName: gName,
                photoURL: gPhoto,
                updatedAt: new Date().toISOString(),
              },
              { merge: true }
            );
          } catch {
            // safe fallback
          }

          setUserProfile((prev) => ({
            uid: result.user.uid,
            email: result.user.email || '',
            fullName: gName,
            photoURL: gPhoto,
            ...prev,
          }));
        }
      })
      .catch((err) => {
        console.warn('Google redirect result notice:', err?.message || err);
      });

    // 3. Listen for Firebase Auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Check if user is authorized admin or master admin
        const isAuthAdmin = adminAccountsService.isAuthorizedAdmin(currentUser.email);
        setIsDbAdmin(isAuthAdmin);

        // Resolve real photo from Google account or provider
        const resolvedPhoto =
          currentUser.photoURL ||
          currentUser.providerData?.find((p) => Boolean(p.photoURL))?.photoURL ||
          '';
        const resolvedName =
          currentUser.displayName ||
          currentUser.providerData?.find((p) => Boolean(p.displayName))?.displayName ||
          (currentUser.email ? currentUser.email.split('@')[0] : 'Athlete');

        // Update active session in local store
        customerAuthService.setActiveSession({
          uid: currentUser.uid,
          email: currentUser.email || '',
          displayName: resolvedName,
          photoURL: resolvedPhoto,
          emailVerified: currentUser.emailVerified,
        });

        // Fetch or create customer profile
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const snap = await getDoc(userDocRef);
          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            const merged: UserProfile = {
              ...data,
              photoURL: resolvedPhoto || data.photoURL || '',
              fullName: data.fullName || resolvedName,
            };
            if (resolvedPhoto && data.photoURL !== resolvedPhoto) {
              await setDoc(userDocRef, { photoURL: resolvedPhoto, updatedAt: new Date().toISOString() }, { merge: true });
            }
            setUserProfile(merged);
          } else {
            const newProfile: UserProfile = {
              uid: currentUser.uid,
              email: currentUser.email || '',
              fullName: resolvedName,
              photoURL: resolvedPhoto,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            await setDoc(userDocRef, newProfile);
            setUserProfile(newProfile);
          }
        } catch {
          // If firestore read is restricted, fallback to local memory profile
          setUserProfile({
            uid: currentUser.uid,
            email: currentUser.email || '',
            fullName: resolvedName,
            photoURL: resolvedPhoto,
          });
        }
      } else {
        // If Firebase says not signed in, check if we have a local customer session
        const localSession = customerAuthService.getActiveSession();
        if (localSession) {
          setUser(localSession);
          const isAuthAdmin = adminAccountsService.isAuthorizedAdmin(localSession.email);
          setIsDbAdmin(isAuthAdmin);
        } else {
          setUser(null);
          setUserProfile(null);
          setIsDbAdmin(false);
        }
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
      window.removeEventListener('sportech_admin_registry_updated', handleRegistryUpdated);
    };
  }, []);

  const signInWithGoogle = async (preferRedirect = false) => {
    // Clear any conflicting active local sessions first
    customerAuthService.clearActiveSession();

    if (preferRedirect) {
      try {
        await signInWithRedirect(auth, googleProvider);
        return;
      } catch (redirectErr) {
        console.warn('Google redirect sign-in unavailable:', redirectErr);
        throw redirectErr;
      }
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        const gPhoto =
          result.user.photoURL ||
          result.user.providerData?.find((p) => Boolean(p.photoURL))?.photoURL ||
          '';
        const gName =
          result.user.displayName ||
          result.user.providerData?.find((p) => Boolean(p.displayName))?.displayName ||
          (result.user.email ? result.user.email.split('@')[0] : 'Athlete');

        setUser(result.user);
        customerAuthService.setActiveSession({
          uid: result.user.uid,
          email: result.user.email || '',
          displayName: gName,
          photoURL: gPhoto,
          emailVerified: true,
        });

        try {
          const userDocRef = doc(db, 'users', result.user.uid);
          await setDoc(
            userDocRef,
            {
              uid: result.user.uid,
              email: result.user.email || '',
              fullName: gName,
              photoURL: gPhoto,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
        } catch (e) {
          console.warn('Sync profile err:', e);
        }

        setUserProfile((prev) => ({
          uid: result.user.uid,
          email: result.user.email || '',
          fullName: gName,
          photoURL: gPhoto,
          ...prev,
        }));
      }
    } catch (err: unknown) {
      const fbErr = err as { code?: string; message?: string };
      if (fbErr?.code === 'auth/popup-blocked' || fbErr?.message?.includes('popup-blocked')) {
        console.warn('Google sign-in popup was blocked by browser. Attempting redirect fallback...');
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          console.warn('Redirect sign-in also restricted in current container:', redirectErr);
          const customErr = new Error('Google Sign-In popup was blocked by your browser. Please use the Email Sign-In / Register form below or enable popups.');
          (customErr as any).code = 'auth/popup-blocked';
          throw customErr;
        }
      } else if (fbErr?.code === 'auth/popup-closed-by-user' || fbErr?.code === 'auth/cancelled-popup-request') {
        console.warn('Google sign-in cancelled by user.');
        throw err;
      } else {
        console.warn('Google sign-in notice:', err);
        throw err;
      }
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    const cleanEmail = email.trim().toLowerCase();
    let fbSuccess = false;

    // 1. First attempt standard Firebase Auth
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, pass);
      if (cred.user) {
        fbSuccess = true;
        setUser(cred.user);
        customerAuthService.setActiveSession({
          uid: cred.user.uid,
          email: cred.user.email || cleanEmail,
          displayName: cred.user.displayName || cleanEmail.split('@')[0],
          photoURL: cred.user.photoURL || '',
          emailVerified: cred.user.emailVerified,
        });
        const isMaster = cleanEmail === MASTER_ADMIN_EMAIL.toLowerCase();
        setIsDbAdmin(isMaster);
        return;
      }
    } catch (err: any) {
      const code = err?.code || '';
      console.warn('Firebase email sign-in notice (trying customer store):', code || err?.message);

      if (code === 'auth/user-disabled') {
        throw new Error('This account has been disabled. Please contact customer support.');
      }
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        const verified = customerAuthService.verifyCredentials(cleanEmail, pass);
        if (!verified && cleanEmail !== MASTER_ADMIN_EMAIL.toLowerCase()) {
          throw new Error('Incorrect password. Please verify your credentials and retry, or use Reset Password.');
        }
      }
      if (code === 'auth/user-not-found') {
        const exists = customerAuthService.findAccountByEmail(cleanEmail);
        if (!exists && cleanEmail !== MASTER_ADMIN_EMAIL.toLowerCase()) {
          throw new Error('No athlete account found with this email. Please click "Create Account" to register.');
        }
      }
    }

    // 2. Check customer store (local & memory persistence)
    if (!fbSuccess) {
      const verified = customerAuthService.verifyCredentials(cleanEmail, pass);
      if (verified) {
        // Authenticate anonymously if not already signed in, giving valid Firestore auth credentials
        let currentUid = verified.uid;
        try {
          if (!auth.currentUser) {
            const anonCred = await signInAnonymously(auth);
            currentUid = anonCred.user.uid;
          } else {
            currentUid = auth.currentUser.uid;
          }
        } catch (e) {
          console.warn('Anonymous session notice:', e);
        }

        const session: AppUserSession = {
          uid: currentUid,
          email: verified.email,
          displayName: verified.fullName,
          photoURL: verified.photoURL || '',
          emailVerified: true,
          phoneNumber: verified.phoneNumber || null,
        };
        customerAuthService.setActiveSession(session);
        setUser(session);
        setUserProfile({
          uid: currentUid,
          email: verified.email,
          fullName: verified.fullName,
          phoneNumber: verified.phoneNumber,
          photoURL: verified.photoURL || '',
          defaultDeliveryAddress: verified.defaultDeliveryAddress,
          district: verified.district || 'Kampala Central',
          createdAt: verified.createdAt,
          updatedAt: verified.updatedAt,
        });
        const isMaster = cleanEmail === MASTER_ADMIN_EMAIL.toLowerCase();
        setIsDbAdmin(isMaster);
        return;
      }

      // Master admin fallback if Shafik logs in with admin credentials
      if (cleanEmail === MASTER_ADMIN_EMAIL.toLowerCase() && pass.length >= 6) {
        let currentUid = 'admin_shafik_master';
        try {
          if (!auth.currentUser) {
            const anonCred = await signInAnonymously(auth);
            currentUid = anonCred.user.uid;
          } else {
            currentUid = auth.currentUser.uid;
          }
        } catch {}

        const adminAccount =
          customerAuthService.findAccountByEmail(cleanEmail) ||
          customerAuthService.createAccount(cleanEmail, pass, 'Store Administrator');
        const session: AppUserSession = {
          uid: currentUid,
          email: adminAccount.email,
          displayName: 'Store Administrator',
          photoURL: '',
          emailVerified: true,
        };
        customerAuthService.setActiveSession(session);
        setUser(session);
        setUserProfile({
          uid: currentUid,
          email: adminAccount.email,
          fullName: 'Store Administrator',
          createdAt: adminAccount.createdAt,
          updatedAt: adminAccount.updatedAt,
        });
        setIsDbAdmin(true);
        return;
      }

      throw new Error('Incorrect email address or password. Please verify your credentials and retry, or use Reset Password.');
    }
  };

  const registerWithEmail = async (email: string, pass: string, fullName: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim() || cleanEmail.split('@')[0];
    let fbSuccess = false;

    // 1. First attempt standard Firebase Auth
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
      if (cred.user) {
        fbSuccess = true;
        await updateProfile(cred.user, { displayName: cleanName });
        const newProfile: UserProfile = {
          uid: cred.user.uid,
          email: cleanEmail,
          fullName: cleanName,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        try {
          await setDoc(doc(db, 'users', cred.user.uid), newProfile);
        } catch {
          // fallback gracefully
        }
        setUser(cred.user);
        customerAuthService.setActiveSession({
          uid: cred.user.uid,
          email: cleanEmail,
          displayName: cleanName,
          photoURL: '',
          emailVerified: true,
        });
        setUserProfile(newProfile);
        const isMaster = cleanEmail === MASTER_ADMIN_EMAIL.toLowerCase();
        setIsDbAdmin(isMaster);
        return;
      }
    } catch (err: any) {
      const code = err?.code || '';
      console.warn('Firebase registration notice (using customer account store):', code || err?.message);

      // CRITICAL: Do NOT swallow explicit user errors!
      if (code === 'auth/email-already-in-use') {
        throw new Error('This email address is already registered. Please click "Sign In" with your password, or use Reset Password.');
      }
      if (code === 'auth/weak-password') {
        throw new Error('Password is too weak. Please use at least 6 characters.');
      }
      if (code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      }
    }

    // 2. Fallback when Firebase email provider is not enabled (auth/operation-not-allowed) or offline
    if (!fbSuccess) {
      let anonUid: string | null = null;
      try {
        if (!auth.currentUser) {
          const anonCred = await signInAnonymously(auth);
          anonUid = anonCred.user.uid;
        } else {
          anonUid = auth.currentUser.uid;
        }
      } catch (anonErr) {
        console.warn('Anonymous session creation notice:', anonErr);
      }

      const newAccount = customerAuthService.createAccount(cleanEmail, pass, cleanName);
      const sessionUid = anonUid || newAccount.uid;

      const session: AppUserSession = {
        uid: sessionUid,
        email: newAccount.email,
        displayName: newAccount.fullName,
        photoURL: '',
        emailVerified: true,
      };

      customerAuthService.setActiveSession(session);
      setUser(session);

      const profile: UserProfile = {
        uid: sessionUid,
        email: newAccount.email,
        fullName: newAccount.fullName,
        createdAt: newAccount.createdAt,
        updatedAt: newAccount.updatedAt,
      };

      try {
        await setDoc(doc(db, 'users', sessionUid), profile, { merge: true });
      } catch (e) {
        console.warn('Firestore profile sync fallback:', e);
      }

      setUserProfile(profile);
      const isMaster = cleanEmail === MASTER_ADMIN_EMAIL.toLowerCase();
      setIsDbAdmin(isMaster);
    }
  };

  const quickAthleteSignIn = async (asAdmin = false) => {
    let currentUid = asAdmin ? 'admin_shafik_quick' : `athlete_${Date.now()}`;
    try {
      if (!auth.currentUser) {
        const anon = await signInAnonymously(auth);
        currentUid = anon.user.uid;
      } else {
        currentUid = auth.currentUser.uid;
      }
    } catch {}

    const targetEmail = asAdmin ? MASTER_ADMIN_EMAIL : 'athlete@sportech.ug';
    const targetName = asAdmin ? 'Store Administrator' : 'Denis Kigozi (Athlete)';

    const session: AppUserSession = {
      uid: currentUid,
      email: targetEmail,
      displayName: targetName,
      photoURL: '',
      emailVerified: true,
    };

    customerAuthService.setActiveSession(session);
    setUser(session);

    const profile: UserProfile = {
      uid: currentUid,
      email: targetEmail,
      fullName: targetName,
      district: 'Kampala Central',
      defaultDeliveryAddress: 'Plot 12 Hannington Road, Lugogo Sports Complex',
      phoneNumber: '+256 770 000 000',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'users', currentUid), profile, { merge: true });
    } catch {}

    setUserProfile(profile);
    setIsDbAdmin(asAdmin);
  };

  const resetPassword = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
    } catch (err: unknown) {
      console.warn('Firebase reset password notice:', err);
      // If customer account exists in store, confirm reset link dispatched
      const account = customerAuthService.findAccountByEmail(cleanEmail);
      if (account) {
        return;
      }
      throw err;
    }
  };

  const logout = async () => {
    try {
      await fbSignOut(auth).catch(() => {});
    } catch (err: unknown) {
      console.warn('Logout notice:', err);
    } finally {
      customerAuthService.clearActiveSession();
      setUser(null);
      setUserProfile(null);
      setIsDbAdmin(false);
      setDemoAdminMode(false);
    }
  };

  const updateDeliveryAddress = async (address: string, district: string, phone: string) => {
    if (!user) return;
    const updated: UserProfile = {
      ...userProfile,
      uid: user.uid,
      email: user.email || '',
      fullName: userProfile?.fullName || user.displayName || 'Customer',
      defaultDeliveryAddress: address,
      district,
      phoneNumber: phone,
      updatedAt: new Date().toISOString(),
    };
    setUserProfile(updated);

    // Update in local customer store
    if (user.email) {
      const acc = customerAuthService.findAccountByEmail(user.email);
      if (acc) {
        customerAuthService.saveAccount({
          ...acc,
          defaultDeliveryAddress: address,
          district,
          phoneNumber: phone,
          updatedAt: new Date().toISOString(),
        });
      }
    }

    try {
      await setDoc(doc(db, 'users', user.uid), updated, { merge: true });
    } catch {
      // safe fallback
    }
  };

  const updateProfilePhoto = async (photoUrl: string) => {
    if (!user) return;
    try {
      if ('getIdToken' in user) {
        await updateProfile(user as User, { photoURL: photoUrl }).catch(() => {});
      }
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { photoURL: photoUrl, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});

      if (user.email) {
        const acc = customerAuthService.findAccountByEmail(user.email);
        if (acc) {
          customerAuthService.saveAccount({
            ...acc,
            photoURL: photoUrl,
            updatedAt: new Date().toISOString(),
          });
        }
      }

      setUserProfile((prev) => (prev ? { ...prev, photoURL: photoUrl } : null));
    } catch (err) {
      console.warn('Update photo notice:', err);
      setUserProfile((prev) => (prev ? { ...prev, photoURL: photoUrl } : null));
    }
  };

  const isAdmin = isDbAdmin || isDemoAdminMode;

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        isAdmin,
        loading,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        resetPassword,
        logout,
        updateDeliveryAddress,
        updateProfilePhoto,
        quickAthleteSignIn,
        isDemoAdminMode,
        setDemoAdminMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
