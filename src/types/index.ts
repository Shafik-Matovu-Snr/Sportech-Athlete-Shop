export type Currency = 'UGX';

export type SportCategory =
  | 'football'
  | 'running'
  | 'basketball'
  | 'gym'
  | 'combat'
  | 'rugby'
  | 'tennis'
  | 'cycling'
  | 'other';

export type ProductSegment =
  | 'training_gear'
  | 'match_equipment'
  | 'off_pitch_wear'
  | 'recovery_gear'
  | 'other';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  sport: SportCategory;
  sportName: string;
  segment: ProductSegment;
  segmentName: string;
  imageUrl: string;
  images?: string[]; // Multiple photo gallery for angles & details
  price: number; // in UGX
  currency: Currency;
  stockQuantity: number;
  sku: string;
  isActive: boolean;
  featured?: boolean;
  brand: string;
  sizes?: string[];
  specs?: string[];
  createdAt?: string;
  updatedAt?: string;
  // Backward compatibility fields if any legacy component looks for them
  categoryId?: string;
  categoryName?: string;
  sportType?: string;
}

export interface SportDefinition {
  id: SportCategory;
  name: string;
  icon: string;
  description: string;
}

export interface SegmentDefinition {
  id: ProductSegment;
  name: string;
  description: string;
  badge: string;
}

// Compatibility type for any category references
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sport?: SportCategory;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'dispatched' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cod_confirmed';
export type PaymentMethod = 'cod' | 'mobile_money' | 'mobile_money_mtn' | 'mobile_money_airtel' | 'card_test';

export interface OrderItemSnapshot {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  imageUrl: string;
  sport: SportCategory;
  segment?: ProductSegment;
  selectedSize?: string;
}

export interface Order {
  id?: string;
  orderNumber: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  district: string;
  deliveryInstructions?: string;
  items: string; // JSON encoded OrderItemSnapshot[]
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  photoURL?: string;
  defaultDeliveryAddress?: string;
  district?: string;
  primarySport?: SportCategory;
  createdAt?: string;
  updatedAt?: string;
}
