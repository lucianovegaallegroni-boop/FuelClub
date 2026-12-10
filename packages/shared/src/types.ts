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

export interface Product {
  id: string;
  slug: string;
  sku: string;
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
