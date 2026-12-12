import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import {
  createProduct,
  getAllProducts,
  type ProductInput,
} from '@/lib/catalog-store';

export async function GET(): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  return NextResponse.json({
    products: getAllProducts({ includeUnapproved: true }),
  });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<ProductInput>;

    if (!body.name?.trim() || !body.brand?.trim()) {
      return NextResponse.json(
        { error: 'Nombre y marca son obligatorios.' },
        { status: 400 },
      );
    }

    const priceUsd = Number(body.priceUsd);
    if (!Number.isFinite(priceUsd) || priceUsd <= 0) {
      return NextResponse.json(
        { error: 'El precio debe ser un número mayor a 0.' },
        { status: 400 },
      );
    }

    const compareAtRaw =
      body.compareAtPriceUsd !== undefined && body.compareAtPriceUsd !== null
        ? Number(body.compareAtPriceUsd)
        : undefined;

    const created = createProduct({
      sku: body.sku?.trim() || `FC-${Date.now().toString().slice(-4)}`,
      name: body.name.trim(),
      brand: body.brand.trim(),
      category:
        body.category === 'accesorios' || body.category === 'combos'
          ? body.category
          : 'suplementos',
      goals:
        Array.isArray(body.goals) && body.goals.length > 0
          ? body.goals
          : ['principiante'],
      priceUsd,
      compareAtPriceUsd:
        compareAtRaw && Number.isFinite(compareAtRaw) && compareAtRaw > priceUsd
          ? compareAtRaw
          : undefined,
      badge: body.badge?.trim() || undefined,
      shortDescription:
        body.shortDescription?.trim() ||
        'Producto seleccionado por FUEL CLUB Panamá.',
      description:
        body.description?.trim() ||
        body.shortDescription?.trim() ||
        'Producto 100% original disponible en Panamá.',
      howToUse:
        body.howToUse?.trim() ||
        'Seguir la dosis recomendada en el envase o consultar con tu entrenador.',
      servingsLabel:
        body.servingsLabel?.trim() || 'FUEL CLUB // ORIGINAL EDITION',
      stock: Math.max(0, Number(body.stock) || 0),
      featured: Boolean(body.featured),
      visualStyle:
        body.visualStyle ||
        (body.category === 'combos' ? 'combo-box' : 'protein-tub'),
      accentColor: body.accentColor || '#C8FF00',
      imageUrl: body.imageUrl,
      variants:
        Array.isArray(body.variants) && body.variants.length > 0
          ? body.variants
          : [{ id: 'std', label: 'Estándar', inStock: true }],
      specs: Array.isArray(body.specs) ? body.specs : [],
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo crear el producto.' },
      { status: 400 },
    );
  }
}
