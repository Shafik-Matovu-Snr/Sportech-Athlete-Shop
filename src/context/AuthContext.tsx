import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, googleProvider, db, testConnection } from '../services/firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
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
  isDemoAdminMode: boolean;
  setDemoAdminMode: (val: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MASTER_ADMIN_EMAIL = 'shafikmatovusnr@gmail.com';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDbAdmin, setIsDbAdmin] = useState(false);
  const [isDemoAdminMode, setDemoAdminMode] = useState(false);

  useEffect(() => {
    testConnection();

    // Check for redirect result from Google sign-in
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

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Check if user is master admin by email
        const isMaster = currentUser.email?.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase();
        setIsDbAdmin(isMaster);

        // Resolve real photo from Google account or provider
        const resolvedPhoto =
          currentUser.photoURL ||
          currentUser.providerData?.find((p) => Boolean(p.photoURL))?.photoURL ||
          '';
        const resolvedName =
          currentUser.displayName ||
          currentUser.providerData?.find((p) => Boolean(p.displayName))?.displayName ||
          (currentUser.email ? currentUser.email.split('@')[0] : 'Athlete');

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
            // If Firestore doc has empty photoURL but Google provided one, sync it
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
          // If firestore read is restricted, fallback to local memory profile with Google photo
          setUserProfile({
            uid: currentUser.uid,
            email: currentUser.email || '',
            fullName: resolvedName,
            photoURL: resolvedPhoto,
          });
        }
      } else {
        setUserProfile(null);
        setIsDbAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (preferRedirect = false) => {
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
          const customErr = new Error('Google Sign-In popup was blocked by your browser. Please use email sign-in or enable popups.');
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
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: unknown) {
      console.warn('Email sign-in notice:', err);
      throw err;
    }
  };

  const registerWithEmail = async (email: string, pass: string, fullName: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(cred.user, { displayName: fullName });
      const newProfile: UserProfile = {
        uid: cred.user.uid,
        email,
        fullName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'users', cred.user.uid), newProfile);
      } catch {
        // fallback gracefully
      }
      setUserProfile(newProfile);
    } catch (err: unknown) {
      console.warn('Registration notice:', err);
      throw err;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err: unknown) {
      console.warn('Reset password notice:', err);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await fbSignOut(auth);
      setDemoAdminMode(false);
    } catch (err: unknown) {
      console.warn('Logout notice:', err);
      throw err;
    }
  };

  const updateDeliveryAddress = async (address: string, district: string, phone: string) => {
    if (!user) return;
    const updated = {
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
    try {
      await setDoc(doc(db, 'users', user.uid), updated, { merge: true });
    } catch {
      // safe fallback
    }
  };

  const updateProfilePhoto = async (photoUrl: string) => {
    if (!user) return;
    try {
      await updateProfile(user, { photoURL: photoUrl });
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { photoURL: photoUrl, updatedAt: new Date().toISOString() }, { merge: true });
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
