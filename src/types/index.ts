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
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cod_confirmed' | 'pending_verification' | 'refunded';
export type PaymentMethod =
  | 'cod'
  | 'mobile_money'
  | 'flutterwave'
  | 'pesapal'
  | 'mtn_momo_direct'
  | 'airtel_direct'
  | 'mobile_money_mtn'
  | 'mobile_money_airtel'
  | 'card_test';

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

export type FulfillmentType = 'delivery' | 'pickup';

export interface PickupLocation {
  id: string;
  name: string;
  address: string;
  district: string;
  contactPhone: string;
  contactPerson?: string;
  operatingHours: string;
  instructions?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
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
  fulfillmentType?: FulfillmentType;
  pickupLocationId?: string;
  pickupLocationName?: string;
  pickupLocationAddress?: string;
  pickupContactPhone?: string;
  items: string; // JSON encoded OrderItemSnapshot[]
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  transactionReference?: string;
  paymentGateway?: string;
  settlementStatus?: 'unsettled' | 'settled_to_bank' | 'pending_verification';
  paymentDetails?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FlutterwaveConfig {
  enabled: boolean;
  publicKey: string;
  isLive: boolean;
}

export interface PesapalConfig {
  enabled: boolean;
  consumerKey: string;
  isLive: boolean;
}

export interface DirectMoMoConfig {
  enabled: boolean;
  mtnMerchantCode: string;
  mtnAccountName: string;
  airtelMerchantCode: string;
  airtelAccountName: string;
  instructions: string;
}

export interface PaymentConfig {
  flutterwave: FlutterwaveConfig;
  pesapal: PesapalConfig;
  directMoMo: DirectMoMoConfig;
  codEnabled: boolean;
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
