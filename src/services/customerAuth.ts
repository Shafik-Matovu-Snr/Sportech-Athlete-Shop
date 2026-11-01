import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { UserProfile } from '../types';

export interface CustomerAccount {
  uid: string;
  email: string;
  fullName: string;
  passwordHash: string;
  phoneNumber?: string;
  photoURL?: string;
  defaultDeliveryAddress?: string;
  district?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppUserSession {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  phoneNumber?: string | null;
  providerData?: {
    providerId?: string | null;
    email?: string | null;
    displayName?: string | null;
    photoURL?: string | null;
  }[];
}

const CUSTOMERS_KEY = 'sportech_customer_accounts_v1';
const ACTIVE_SESSION_KEY = 'sportech_active_athlete_session_v1';

// In-memory fallback if localStorage is unavailable
let memoryAccounts: CustomerAccount[] = [];
let memorySession: AppUserSession | null = null;

// Simple reliable hashing for client authentication fallback
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `h_${Math.abs(hash).toString(36)}_${str.length}`;
}

export const customerAuthService = {
  // Get all registered customer accounts from local storage or memory
  getRegisteredAccounts(): CustomerAccount[] {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const data = window.localStorage.getItem(CUSTOMERS_KEY);
        if (data) {
          return JSON.parse(data);
        }
      }
      return memoryAccounts;
    } catch {
      return memoryAccounts;
    }
  },

  // Save or update a customer account locally and sync to Firestore
  saveAccount(account: CustomerAccount): void {
    try {
      const accounts = this.getRegisteredAccounts();
      const existingIdx = accounts.findIndex(
        (a) => a.email.toLowerCase() === account.email.toLowerCase() || a.uid === account.uid
      );
      if (existingIdx >= 0) {
        accounts[existingIdx] = { ...accounts[existingIdx], ...account, updatedAt: new Date().toISOString() };
      } else {
        accounts.push(account);
      }
      memoryAccounts = accounts;
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(accounts));
      }
    } catch (e) {
      console.warn('Failed to save customer account locally:', e);
    }

    // Attempt resilient write to Firestore users collection without undefined fields
    try {
      const userRef = doc(db, 'users', account.uid);
      const publicProfile: Record<string, any> = {
        uid: account.uid,
        email: account.email,
        fullName: account.fullName,
        photoURL: account.photoURL || '',
        createdAt: account.createdAt,
        updatedAt: new Date().toISOString(),
      };
      if (account.phoneNumber) publicProfile.phoneNumber = account.phoneNumber;
      if (account.defaultDeliveryAddress) publicProfile.defaultDeliveryAddress = account.defaultDeliveryAddress;
      if (account.district) publicProfile.district = account.district;

      setDoc(userRef, publicProfile, { merge: true }).catch(() => {});
    } catch (err) {
      console.warn('Firestore user doc sync notice:', err);
    }
  },

  // Find customer by email (case-insensitive)
  findAccountByEmail(email: string): CustomerAccount | undefined {
    const cleanEmail = email.trim().toLowerCase();
    const accounts = this.getRegisteredAccounts();
    return accounts.find((a) => a.email.toLowerCase() === cleanEmail);
  },

  // Create a brand new customer account
  createAccount(email: string, password: string, fullName: string): CustomerAccount {
    const cleanEmail = email.trim().toLowerCase();
    const existing = this.findAccountByEmail(cleanEmail);
    if (existing) {
      throw new Error('An account with this email address already exists. Please sign in or use another email.');
    }

    const uid = `athlete_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const newAccount: CustomerAccount = {
      uid,
      email: cleanEmail,
      fullName: fullName.trim() || cleanEmail.split('@')[0],
      passwordHash: simpleHash(password),
      photoURL: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.saveAccount(newAccount);
    return newAccount;
  },

  // Validate customer password
  verifyCredentials(email: string, password: string): CustomerAccount | null {
    const cleanEmail = email.trim().toLowerCase();
    const account = this.findAccountByEmail(cleanEmail);
    if (!account) return null;

    if (account.passwordHash === simpleHash(password)) {
      return account;
    }
    return null;
  },

  // Manage active user session for instant recovery
  getActiveSession(): AppUserSession | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const data = window.localStorage.getItem(ACTIVE_SESSION_KEY);
        if (data) return JSON.parse(data);
      }
      return memorySession;
    } catch {
      return memorySession;
    }
  },

  setActiveSession(session: AppUserSession): void {
    memorySession = session;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
      }
    } catch (e) {
      console.warn('Failed to save active session:', e);
    }
  },

  clearActiveSession(): void {
    memorySession = null;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(ACTIVE_SESSION_KEY);
      }
    } catch (e) {
      console.warn('Failed to clear active session:', e);
    }
  },
};
