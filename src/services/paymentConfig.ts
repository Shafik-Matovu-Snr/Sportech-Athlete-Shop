import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth } from './firebase';
import { PaymentConfig } from '../types';

export const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
  directMoMo: {
    enabled: true,
    mtnMerchantCode: '848539912',
    mtnAccountName: 'SPORTECH ATHLETE SHOP',
    airtelMerchantCode: '7271163',
    airtelAccountName: 'SPORTECH ATHLETE SHOP',
    instructions:
      'Dial *165*3# for MTN MoMoPay or *185*9# for Airtel Pay. Enter the Merchant Code and exact amount. Once confirmed, enter your Telco Transaction ID below.',
  },
  pesapal: {
    enabled: false,
    environment: 'sandbox',
    ipnId: '',
    isLive: false,
  },
  codEnabled: false,
};

const STORAGE_KEY = 'sportech_athlete_payment_config_v2';
const FIRESTORE_DOC_ID = 'payment_config';

class PaymentConfigService {
  private config: PaymentConfig = DEFAULT_PAYMENT_CONFIG;
  private isLoadedFromFirestore = false;

  constructor() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const mergedMoMo = { ...DEFAULT_PAYMENT_CONFIG.directMoMo, ...(parsed.directMoMo || {}) };
        if (mergedMoMo.mtnMerchantCode === '129841' || !mergedMoMo.mtnMerchantCode) {
          mergedMoMo.mtnMerchantCode = '848539912';
        }
        if (mergedMoMo.airtelMerchantCode === '592819' || !mergedMoMo.airtelMerchantCode) {
          mergedMoMo.airtelMerchantCode = '7271163';
        }
        this.config = {
          ...DEFAULT_PAYMENT_CONFIG,
          ...parsed,
          pesapal: { ...DEFAULT_PAYMENT_CONFIG.pesapal, ...(parsed.pesapal || {}), enabled: false },
          directMoMo: mergedMoMo,
        };
      }
    } catch (err) {
      console.warn('Failed to parse local payment config:', err);
    }
  }

  public getPaymentConfig(): PaymentConfig {
    return { ...this.config };
  }

  public async syncFromFirestore(): Promise<PaymentConfig> {
    // 1. First sync from server backend
    try {
      const sRes = await fetch('/api/payment/config');
      if (sRes.ok) {
        const sData = await sRes.json();
        if (sData) {
          this.config = {
            ...DEFAULT_PAYMENT_CONFIG,
            ...this.config,
            ...sData,
            directMoMo: { ...DEFAULT_PAYMENT_CONFIG.directMoMo, ...(sData.directMoMo || {}) },
            pesapal: { ...DEFAULT_PAYMENT_CONFIG.pesapal, ...(sData.pesapal || {}) },
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
          this.notifyListeners();
        }
      }
    } catch {
      // server sync fallback
    }

    // 2. Safely sync from Firestore
    try {
      const docRef = doc(db, 'site_content', FIRESTORE_DOC_ID);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data() as Partial<PaymentConfig>;
        this.config = {
          ...DEFAULT_PAYMENT_CONFIG,
          ...this.config,
          ...data,
          pesapal: { ...DEFAULT_PAYMENT_CONFIG.pesapal, ...(data.pesapal || {}) },
          directMoMo: { ...DEFAULT_PAYMENT_CONFIG.directMoMo, ...(data.directMoMo || {}) },
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
        this.isLoadedFromFirestore = true;
        this.notifyListeners();
      }
    } catch (err) {
      console.warn('Could not sync payment config from Firestore (using server/local values):', err);
    }
    return this.getPaymentConfig();
  }

  public async savePaymentConfig(updated: PaymentConfig): Promise<void> {
    this.config = { ...updated };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
    this.notifyListeners();

    // 1. Sync to server backend
    try {
      await fetch('/api/payment/save-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.config),
      });
    } catch (serverErr) {
      console.warn('Could not sync payment config to local backend:', serverErr);
    }

    // 2. Safely sync to Firestore if user is authenticated as admin
    if (auth.currentUser) {
      try {
        const docRef = doc(db, 'site_content', FIRESTORE_DOC_ID);
        await setDoc(docRef, this.config, { merge: true });
      } catch (dbErr) {
        console.warn('Firestore payment config sync notice (persisted safely to server):', dbErr);
      }
    }
  }

  private notifyListeners(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sportech_payment_config_updated', { detail: this.config }));
    }
  }
}

export const paymentConfigService = new PaymentConfigService();
