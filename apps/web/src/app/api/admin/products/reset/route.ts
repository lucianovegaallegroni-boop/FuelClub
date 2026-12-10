import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { resetProducts } from '@/lib/catalog-store';

export async function POST(): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const products = resetProducts();
  return NextResponse.json({ products });
}
