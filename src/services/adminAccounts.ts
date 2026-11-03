import { collection, doc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

export interface AdminAccount {
  id: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'store_manager' | 'inventory_staff';
  department?: string;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
}

export const MASTER_ADMIN_EMAIL = 'shafikmatovusnr@gmail.com';
const STORAGE_KEY = 'sportech_admin_accounts_registry';

const INITIAL_ADMINS: AdminAccount[] = [
  {
    id: 'master_admin',
    email: MASTER_ADMIN_EMAIL,
    fullName: 'Shafik Matovu',
    role: 'super_admin',
    department: 'Executive Store Ownership',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    createdBy: 'system_root',
  },
];

export const adminAccountsService = {
  getLocalAccounts(): AdminAccount[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: AdminAccount[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Always ensure master admin is present and active
          const hasMaster = parsed.some(
            (a) => a.email.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()
          );
          if (!hasMaster) {
            return [...INITIAL_ADMINS, ...parsed];
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse local admin accounts:', e);
    }
    return INITIAL_ADMINS;
  },

  async getAdminAccounts(): Promise<AdminAccount[]> {
    const local = this.getLocalAccounts();
    try {
      const snap = await getDocs(collection(db, 'admins'));
      if (!snap.empty) {
        const remoteList: AdminAccount[] = [];
        snap.forEach((d) => {
          const data = d.data();
          remoteList.push({
            id: d.id,
            email: data.email || d.id,
            fullName: data.fullName || 'Admin User',
            role: data.role || 'store_manager',
            department: data.department || 'Operations',
            isActive: data.isActive !== false,
            createdAt: data.createdAt || new Date().toISOString(),
            createdBy: data.createdBy || 'super_admin',
          });
        });

        // Merge ensuring master admin is first
        const map = new Map<string, AdminAccount>();
        INITIAL_ADMINS.forEach((a) => map.set(a.email.toLowerCase(), a));
        local.forEach((a) => map.set(a.email.toLowerCase(), a));
        remoteList.forEach((a) => map.set(a.email.toLowerCase(), a));

        const merged = Array.from(map.values());
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        return merged;
      }
    } catch (err) {
      console.warn('Firestore admins read notice (using local registry):', err);
    }
    return local;
  },

  async addAdminAccount(account: {
    email: string;
    fullName: string;
    role: 'super_admin' | 'store_manager' | 'inventory_staff';
    department?: string;
  }): Promise<AdminAccount> {
    const cleanEmail = account.email.trim().toLowerCase();
    const id = cleanEmail.replace(/[^a-zA-Z0-9]/g, '_');
    const newRecord: AdminAccount = {
      id,
      email: cleanEmail,
      fullName: account.fullName.trim() || 'Store Administrator',
      role: account.role,
      department: account.department?.trim() || 'Operations',
      isActive: true,
      createdAt: new Date().toISOString(),
      createdBy: MASTER_ADMIN_EMAIL,
    };

    const current = this.getLocalAccounts();
    const updated = [...current.filter((a) => a.email.toLowerCase() !== cleanEmail), newRecord];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('sportech_admin_registry_updated'));

    try {
      await setDoc(doc(db, 'admins', id), newRecord, { merge: true });
    } catch (err) {
      console.warn('Firestore admin account save notice:', err);
    }

    return newRecord;
  },

  async toggleAdminStatus(email: string, isActive: boolean): Promise<void> {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === MASTER_ADMIN_EMAIL.toLowerCase()) {
      throw new Error('Master owner account cannot be deactivated.');
    }

    const current = this.getLocalAccounts();
    const updated = current.map((a) => {
      if (a.email.toLowerCase() === cleanEmail) {
        return { ...a, isActive };
      }
      return a;
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('sportech_admin_registry_updated'));

    try {
      const id = cleanEmail.replace(/[^a-zA-Z0-9]/g, '_');
      await setDoc(doc(db, 'admins', id), { isActive }, { merge: true });
    } catch (err) {
      console.warn('Firestore toggle notice:', err);
    }
  },

  async deleteAdminAccount(email: string): Promise<void> {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === MASTER_ADMIN_EMAIL.toLowerCase()) {
      throw new Error('Master owner account cannot be deleted.');
    }

    const current = this.getLocalAccounts();
    const updated = current.filter((a) => a.email.toLowerCase() !== cleanEmail);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('sportech_admin_registry_updated'));

    try {
      const id = cleanEmail.replace(/[^a-zA-Z0-9]/g, '_');
      await deleteDoc(doc(db, 'admins', id));
    } catch (err) {
      console.warn('Firestore delete admin notice:', err);
    }
  },

  isAuthorizedAdmin(email?: string | null): boolean {
    if (!email) return false;
    const clean = email.trim().toLowerCase();
    if (clean === MASTER_ADMIN_EMAIL.toLowerCase()) return true;

    const list = this.getLocalAccounts();
    return list.some((a) => a.email.toLowerCase() === clean && a.isActive);
  },
};
