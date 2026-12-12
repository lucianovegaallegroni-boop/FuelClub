import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  MOCK_PRODUCTS,
  type Product,
  type VisualStyle,
} from '@fuel-club/shared';

const DATA_FILE = resolve(process.cwd(), '.data/products.json');

declare global {
  var __fuelClubProductsCache: Product[] | undefined;
}

function cloneMockProducts(): Product[] {
  return JSON.parse(JSON.stringify(MOCK_PRODUCTS)) as Product[];
}

function loadFromDiskOrSeed(): Product[] {
  if (globalThis.__fuelClubProductsCache) {
    return globalThis.__fuelClubProductsCache;
  }

  try {
    if (existsSync(DATA_FILE)) {
      const raw = readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Product[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        globalThis.__fuelClubProductsCache = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to mock seed
  }

  const seeded = cloneMockProducts();
  globalThis.__fuelClubProductsCache = seeded;
  persistToDisk(seeded);
  return seeded;
}

function persistToDisk(products: Product[]): void {
  globalThis.__fuelClubProductsCache = products;
  try {
    mkdirSync(dirname(DATA_FILE), { recursive: true });
    writeFileSync(DATA_FILE, JSON.stringify(products, null, 2), 'utf8');
  } catch {
    // In read-only environments, keep working in memory
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function getAllProducts(options?: {
  includeUnapproved?: boolean;
}): Product[] {
  const all = loadFromDiskOrSeed();
  if (options?.includeUnapproved) {
    return all;
  }
  return all.filter(
    (p) => p.approvalStatus !== 'pendiente' && p.approvalStatus !== 'rechazado',
  );
}

export function getProductsByVendor(vendorId: string): Product[] {
  return loadFromDiskOrSeed().filter((p) => p.vendorId === vendorId);
}

export function getPendingVendorProducts(): Product[] {
  return loadFromDiskOrSeed().filter((p) => p.approvalStatus === 'pendiente');
}

export function getProductBySlug(slug: string): Product | undefined {
  return loadFromDiskOrSeed().find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return loadFromDiskOrSeed().find((p) => p.id === id);
}

export type ProductInput = Omit<Product, 'id' | 'slug' | 'imageUrl'> & {
  slug?: string;
  imageUrl?: string;
};

const VALID_VISUALS = new Set<VisualStyle>([
  'protein-tub',
  'creatine-jar',
  'preworkout-tub',
  'electrolytes-tub',
  'capsules-bottle',
  'shaker',
  'straps',
  'bands',
  'duffel',
  'combo-box',
]);

export function createProduct(input: ProductInput): Product {
  const products = [...loadFromDiskOrSeed()];
  const baseSlug = slugify(input.slug || input.name) || `item-${Date.now()}`;
  let slug = baseSlug;
  let suffix = 2;
  while (products.some((p) => p.slug === slug)) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const id = `fc-${Date.now().toString(36)}`;
  const visualStyle: VisualStyle = VALID_VISUALS.has(input.visualStyle)
    ? input.visualStyle
    : input.category === 'combos'
      ? 'combo-box'
      : 'protein-tub';

  const newProduct: Product = {
    ...input,
    id,
    slug,
    visualStyle,
    imageUrl: input.imageUrl?.trim() || `/api/v1/artwork/${slug}`,
    variants:
      input.variants && input.variants.length > 0
        ? input.variants
        : [{ id: 'default', label: 'Presentación Estándar', inStock: true }],
    specs: input.specs || [],
  };

  products.unshift(newProduct);
  persistToDisk(products);
  return newProduct;
}

export function updateProduct(
  id: string,
  patch: Partial<ProductInput>,
): Product | null {
  const products = [...loadFromDiskOrSeed()];
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const current = products[index];
  const nextSlug =
    patch.slug && patch.slug.trim()
      ? slugify(patch.slug)
      : current.slug;

  const updated: Product = {
    ...current,
    ...patch,
    id: current.id,
    slug: nextSlug || current.slug,
    imageUrl:
      patch.imageUrl && patch.imageUrl.trim()
        ? patch.imageUrl.trim()
        : current.imageUrl.startsWith('/api/v1/artwork/')
          ? `/api/v1/artwork/${nextSlug || current.slug}`
          : current.imageUrl,
  };

  products[index] = updated;
  persistToDisk(products);
  return updated;
}

export function deleteProduct(id: string): boolean {
  const products = loadFromDiskOrSeed();
  const next = products.filter((p) => p.id !== id);
  if (next.length === products.length) return false;
  persistToDisk(next);
  return true;
}

export function resetProducts(): Product[] {
  const seeded = cloneMockProducts();
  persistToDisk(seeded);
  return seeded;
}
