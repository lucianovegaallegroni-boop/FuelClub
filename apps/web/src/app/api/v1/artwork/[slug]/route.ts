import { NextRequest, NextResponse } from 'next/server';
import { generateProductSvg } from '@fuel-club/shared';
import { getProductBySlug } from '@/lib/catalog-store';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  const { slug } = await context.params;
  const product = getProductBySlug(slug);

  if (!product) {
    return new NextResponse('Not found', { status: 404 });
  }

  const svg = generateProductSvg(product);
  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-cache',
    },
  });
}
