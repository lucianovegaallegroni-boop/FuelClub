import { NextRequest, NextResponse } from 'next/server';
import {
  BRAND_META,
  filterProducts,
  type CatalogApiResponse,
  type FitnessGoal,
  type ProductCategory,
} from '@fuel-club/shared';
import { getAllProducts } from '@/lib/catalog-store';

export const dynamic = 'force-dynamic';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
  'Cache-Control': 'no-store',
};

const VALID_CATEGORIES = new Set<string>(['all', 'suplementos', 'accesorios', 'combos']);
const VALID_GOALS = new Set<string>([
  'all',
  'masa',
  'definicion',
  'energia',
  'recuperacion',
  'principiante',
]);

export function OPTIONS(): NextResponse {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export function GET(request: NextRequest): NextResponse<CatalogApiResponse> {
  const { searchParams, origin } = request.nextUrl;
  const products = getAllProducts();

  const rawCategory = searchParams.get('category') || 'all';
  const rawGoal = searchParams.get('goal') || 'all';
  const brand = searchParams.get('brand') || undefined;
  const q = searchParams.get('q') || undefined;
  const featuredParam = searchParams.get('featured');
  const limitParam = searchParams.get('limit');
  const offsetParam = searchParams.get('offset');

  const category = (
    VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'all'
  ) as ProductCategory | 'all';
  const goal = (VALID_GOALS.has(rawGoal) ? rawGoal : 'all') as FitnessGoal | 'all';
  const featured =
    featuredParam === 'true' ? true : featuredParam === 'false' ? false : undefined;
  const limit = limitParam ? Number(limitParam) : undefined;
  const offset = offsetParam ? Number(offsetParam) : undefined;

  const allMatching = filterProducts(products, {
    category,
    goal,
    brand,
    q,
    featured,
  });

  const paginated = filterProducts(products, {
    category,
    goal,
    brand,
    q,
    featured,
    limit: Number.isFinite(limit) ? limit : undefined,
    offset: Number.isFinite(offset) ? offset : undefined,
  }).map((product) => ({
    ...product,
    imageUrl: product.imageUrl.startsWith('http')
      ? product.imageUrl
      : `${origin}${product.imageUrl}`,
  }));

  return NextResponse.json(
    {
      brand: BRAND_META.name,
      tagline: BRAND_META.tagline,
      market: BRAND_META.market,
      currency: BRAND_META.currency,
      total: allMatching.length,
      count: paginated.length,
      products: paginated,
    },
    { headers: CORS_HEADERS },
  );
}
