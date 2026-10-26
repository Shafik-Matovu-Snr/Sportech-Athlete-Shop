import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  getDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { PickupLocation } from '../types';

const PICKUP_COLLECTION = 'pickup_locations';
const STORAGE_KEY = 'sportech_pickup_locations_cache';

export const DEFAULT_PICKUP_LOCATIONS: PickupLocation[] = [
  {
    id: 'pickup_lugogo_hub',
    name: 'Lugogo National Stadium Athlete Bay',
    address: 'Lugogo Bypass, Behind National Tennis Club & Indoor Arena',
    district: 'Kampala Central (Nakasero / Kololo / Lugogo)',
    contactPhone: '0772 458 921',
    contactPerson: 'Coach Emma (Kit Desk)',
    operatingHours: 'Mon - Sat: 8:00 AM - 7:30 PM · Sun: 9:00 AM - 3:00 PM',
    instructions: 'Present your Order Number and MoMo transaction reference at the Kit Collection Desk for immediate gear inspection and handoff.',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'pickup_nakasero_lab',
    name: 'Nakasero Sportech Pro Shop',
    address: 'Plot 14 Kyadondo Road, Nakasero Hill',
    district: 'Kampala Central (Nakasero / Kololo / Lugogo)',
    contactPhone: '0701 332 190',
    contactPerson: 'Sarah Nakato (Front Desk)',
    operatingHours: 'Mon - Fri: 8:30 AM - 6:30 PM · Sat: 9:00 AM - 5:00 PM',
    instructions: 'Free athlete parking available at gate. Check in with reception for your packaged athletic gear.',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function notifyPickupLocationsUpdated() {
  window.dispatchEvent(new Event('sportech_pickup_locations_updated'));
}

export const pickupLocationsService = {
  getLocalPickupLocations(): PickupLocation[] {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse cached pickup locations:', e);
    }
    return DEFAULT_PICKUP_LOCATIONS;
  },

  setLocalCache(locations: PickupLocation[]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
    } catch (e) {
      console.warn('Failed to cache pickup locations locally:', e);
    }
  },

  async fetchPickupLocations(): Promise<PickupLocation[]> {
    try {
      const colRef = collection(db, PICKUP_COLLECTION);
      const snapshot = await getDocs(colRef);

      if (!snapshot.empty) {
        const locations: PickupLocation[] = [];
        snapshot.forEach((d) => {
          locations.push({ id: d.id, ...d.data() } as PickupLocation);
        });
        // Sort active first, then by name
        locations.sort((a, b) => {
          if (a.isActive === b.isActive) {
            return a.name.localeCompare(b.name);
          }
          return a.isActive ? -1 : 1;
        });

        this.setLocalCache(locations);
        return locations;
      } else {
        // Seed default locations to Firestore if empty
        for (const loc of DEFAULT_PICKUP_LOCATIONS) {
          await setDoc(doc(db, PICKUP_COLLECTION, loc.id), loc);
        }
        this.setLocalCache(DEFAULT_PICKUP_LOCATIONS);
        return DEFAULT_PICKUP_LOCATIONS;
      }
    } catch (err) {
      console.warn('Failed to fetch pickup locations from Firestore, using cache:', err);
      return this.getLocalPickupLocations();
    }
  },

  async savePickupLocation(data: Partial<PickupLocation>): Promise<PickupLocation> {
    const id = data.id || `pickup_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const location: PickupLocation = {
      id,
      name: data.name?.trim() || 'Sportech Pickup Point',
      address: data.address?.trim() || '',
      district: data.district || 'Kampala Central (Nakasero / Kololo / Lugogo)',
      contactPhone: data.contactPhone?.trim() || '',
      contactPerson: data.contactPerson?.trim() || '',
      operatingHours: data.operatingHours?.trim() || 'Mon - Sat: 8:00 AM - 7:00 PM',
      instructions: data.instructions?.trim() || 'Collect your athletic gear with your Order Number and ID.',
      isActive: data.isActive ?? true,
      createdAt: data.createdAt || now,
      updatedAt: now,
    };

    try {
      await setDoc(doc(db, PICKUP_COLLECTION, id), location, { merge: true });
    } catch (err) {
      console.warn('Error saving pickup location to Firestore:', err);
    }

    // Update local cache
    const current = this.getLocalPickupLocations();
    const existingIndex = current.findIndex((l) => l.id === id);
    let updated: PickupLocation[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = location;
    } else {
      updated = [location, ...current];
    }
    this.setLocalCache(updated);
    notifyPickupLocationsUpdated();

    return location;
  },

  async deletePickupLocation(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, PICKUP_COLLECTION, id));
    } catch (err) {
      console.warn('Error deleting pickup location from Firestore:', err);
    }

    const current = this.getLocalPickupLocations();
    const updated = current.filter((l) => l.id !== id);
    this.setLocalCache(updated);
    notifyPickupLocationsUpdated();
  },

  async togglePickupLocationStatus(id: string, isActive: boolean): Promise<void> {
    try {
      await setDoc(doc(db, PICKUP_COLLECTION, id), { isActive, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (err) {
      console.warn('Error toggling pickup location status in Firestore:', err);
    }

    const current = this.getLocalPickupLocations();
    const updated = current.map((l) => (l.id === id ? { ...l, isActive, updatedAt: new Date().toISOString() } : l));
    this.setLocalCache(updated);
    notifyPickupLocationsUpdated();
  },
};
