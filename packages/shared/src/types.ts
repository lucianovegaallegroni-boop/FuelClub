export type ProductCategory = 'suplementos' | 'accesorios' | 'combos';

export type FitnessGoal =
  | 'masa'
  | 'definicion'
  | 'energia'
  | 'recuperacion'
  | 'principiante';

export type VisualStyle =
  | 'protein-tub'
  | 'creatine-jar'
  | 'preworkout-tub'
  | 'electrolytes-tub'
  | 'capsules-bottle'
  | 'shaker'
  | 'straps'
  | 'bands'
  | 'duffel'
  | 'combo-box';

export interface ProductVariant {
  id: string;
  label: string;
  inStock: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export type FulfillmentMode = 'direct' | 'fulfillment' | 'both';

export type ProductApprovalStatus = 'aprobado' | 'pendiente' | 'rechazado';

export interface Product {
  id: string;
  slug: string;
  sku: string;
  vendorId?: string;
  vendorName?: string;
  approvalStatus?: ProductApprovalStatus;
  approvalNotes?: string;
  name: string;
  brand: string;
  category: ProductCategory;
  goals: FitnessGoal[];
  priceUsd: number;
  compareAtPriceUsd?: number;
  badge?: string;
  shortDescription: string;
  description: string;
  howToUse: string;
  servingsLabel: string;
  stock: number;
  featured: boolean;
  visualStyle: VisualStyle;
  accentColor: string;
  imageUrl: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
}

export interface CatalogFilter {
  category?: ProductCategory | 'all';
  goal?: FitnessGoal | 'all';
  brand?: string;
  q?: string;
  featured?: boolean;
  limit?: number;
  offset?: number;
}

export interface CatalogApiResponse {
  brand: string;
  tagline: string;
  market: string;
  currency: 'USD';
  total: number;
  count: number;
  products: Product[];
}

export interface PanamaShippingOption {
  id: 'panama-city' | 'interior-uno-express' | 'pickup';
  label: string;
  eta: string;
  priceUsd: number;
  freeOverUsd?: number;
}

export type UserRole = 'admin' | 'vendedor' | 'cliente';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  fitnessGoal: FitnessGoal;
  city: string;
  shippingAddress: string;
  referralCode?: string;
  /** Comisión (%) que FUEL CLUB cobra al vendedor por cada venta */
  commissionRate: number;
  fulfillmentMode: FulfillmentMode;
  autoApproveProducts: boolean;
  gymOrBrand?: string;
  createdAt: string;
}

export interface MarketplaceSettings {
  defaultCommissionRate: number;
  allowDirectShipping: boolean;
  allowHubFulfillment: boolean;
  requireProductApproval: boolean;
}

export type OrderStatus =
  | 'pendiente'
  | 'pagado'
  | 'en_camino'
  | 'entregado'
  | 'cancelado';

export type PaymentMethod = 'yappy' | 'ach' | 'tarjeta' | 'whatsapp';

export interface OrderSummary {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  vendorId?: string;
  referralCode?: string;
  fulfillmentMode?: FulfillmentMode;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  shippingZone: string;
  totalUsd: number;
  platformFeeRate: number;
  platformFeeUsd: number;
  vendorNetUsd: number;
  itemsSummary: string;
  createdAt: string;
}
