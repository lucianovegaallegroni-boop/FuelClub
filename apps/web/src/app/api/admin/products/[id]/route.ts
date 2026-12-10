import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import {
  deleteProduct,
  updateProduct,
  type ProductInput,
} from '@/lib/catalog-store';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<ProductInput>;
    const updated = updateProduct(id, body);

    if (!updated) {
      return NextResponse.json(
        { error: 'Producto no encontrado.' },
        { status: 404 },
      );
    }

    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo actualizar el producto.' },
      { status: 400 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await context.params;
  const removed = deleteProduct(id);
  if (!removed) {
    return NextResponse.json(
      { error: 'Producto no encontrado.' },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}
