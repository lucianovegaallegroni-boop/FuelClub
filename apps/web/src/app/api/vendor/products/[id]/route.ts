import { NextRequest, NextResponse } from 'next/server';
import { hasAnyRole } from '@/lib/auth';
import { getProductById, updateProduct } from '@/lib/catalog-store';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const user = await hasAnyRole(['vendedor', 'admin']);
  if (!user) {
    return NextResponse.json({ error: 'Solo vendedores.' }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = getProductById(id);
  if (!existing) {
    return NextResponse.json({ error: 'Producto no encontrado.' }, { status: 404 });
  }

  // Strict vendor isolation: vendor can ONLY update their own products
  if (user.role !== 'admin' && existing.vendorId !== user.id) {
    return NextResponse.json(
      { error: 'Solo puedes modificar tus propios productos.' },
      { status: 403 },
    );
  }

  try {
    const body = (await request.json()) as {
      priceUsd?: number;
      stock?: number;
      shortDescription?: string;
    };

    const updated = updateProduct(id, {
      ...(body.priceUsd !== undefined && Number(body.priceUsd) > 0
        ? { priceUsd: Number(body.priceUsd) }
        : {}),
      ...(body.stock !== undefined && Number(body.stock) >= 0
        ? { stock: Number(body.stock) }
        : {}),
      ...(body.shortDescription !== undefined
        ? { shortDescription: body.shortDescription.trim() }
        : {}),
    });

    return NextResponse.json({ ok: true, product: updated });
  } catch {
    return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
  }
}
