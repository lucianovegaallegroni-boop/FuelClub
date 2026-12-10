import { NextRequest, NextResponse } from 'next/server';
import { getProductBySlug } from '@/lib/catalog-store';

export const dynamic = 'force-dynamic';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
  'Cache-Control': 'no-store',
};

export function OPTIONS(): NextResponse {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  const { slug } = await context.params;
  const product = getProductBySlug(slug);

  if (!product) {
    return NextResponse.json(
      { error: 'Producto no encontrado' },
      { status: 404, headers: CORS_HEADERS },
    );
  }

  const origin = request.nextUrl.origin;
  return NextResponse.json(
    {
      ...product,
      imageUrl: product.imageUrl.startsWith('http')
        ? product.imageUrl
        : `${origin}${product.imageUrl}`,
    },
    { headers: CORS_HEADERS },
  );
}
