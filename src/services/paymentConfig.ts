import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { PaymentConfig } from '../types';

export const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
  flutterwave: {
    enabled: false, // Disabled until user creates their Flutterwave merchant account
    publicKey: '',
    isLive: false,
  },
  pesapal: {
    enabled: false,
    consumerKey: '',
    isLive: false,
  },
  directMoMo: {
    enabled: true,
    mtnMerchantCode: '129841',
    mtnAccountName: 'SPORTECH ATHLETE SHOP',
    airtelMerchantCode: '592819',
    airtelAccountName: 'SPORTECH ATHLETE SHOP',
    instructions:
      'Dial *165*3# for MTN MoMoPay or *185*9# for Airtel Pay. Enter the Merchant Code and exact amount. Once confirmed, enter your Telco Transaction ID below.',
  },
  codEnabled: true,
};

const STORAGE_KEY = 'sportech_athlete_payment_config_v1';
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
        this.config = {
          ...DEFAULT_PAYMENT_CONFIG,
          ...parsed,
          flutterwave: { ...DEFAULT_PAYMENT_CONFIG.flutterwave, ...(parsed.flutterwave || {}) },
          pesapal: { ...DEFAULT_PAYMENT_CONFIG.pesapal, ...(parsed.pesapal || {}) },
          directMoMo: { ...DEFAULT_PAYMENT_CONFIG.directMoMo, ...(parsed.directMoMo || {}) },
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
    try {
      const docRef = doc(db, 'site_content', FIRESTORE_DOC_ID);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data() as Partial<PaymentConfig>;
        this.config = {
          ...DEFAULT_PAYMENT_CONFIG,
          ...data,
          flutterwave: { ...DEFAULT_PAYMENT_CONFIG.flutterwave, ...(data.flutterwave || {}) },
          pesapal: { ...DEFAULT_PAYMENT_CONFIG.pesapal, ...(data.pesapal || {}) },
          directMoMo: { ...DEFAULT_PAYMENT_CONFIG.directMoMo, ...(data.directMoMo || {}) },
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
        this.isLoadedFromFirestore = true;
        this.notifyListeners();
      }
    } catch (err) {
      console.warn('Could not sync payment config from Firestore:', err);
    }
    return this.getPaymentConfig();
  }

  public async savePaymentConfig(updated: PaymentConfig): Promise<void> {
    this.config = { ...updated };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
    this.notifyListeners();

    try {
      const docRef = doc(db, 'site_content', FIRESTORE_DOC_ID);
      await setDoc(docRef, this.config, { merge: true });
    } catch (err) {
      console.error('Failed to save payment config to Firestore:', err);
      throw err;
    }
  }

  private notifyListeners(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sportech_payment_config_updated', { detail: this.config }));
    }
  }
}

export const paymentConfigService = new PaymentConfigService();
