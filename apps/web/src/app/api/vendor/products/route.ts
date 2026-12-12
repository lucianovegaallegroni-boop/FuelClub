import { NextRequest, NextResponse } from 'next/server';
import type { FitnessGoal, ProductCategory } from '@fuel-club/shared';
import { hasAnyRole } from '@/lib/auth';
import { createProduct, getProductsByVendor } from '@/lib/catalog-store';
import { getMarketplaceSettings } from '@/lib/marketplace-store';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  const user = await hasAnyRole(['vendedor', 'admin']);
  if (!user) {
    return NextResponse.json({ error: 'Solo vendedores.' }, { status: 401 });
  }

  const products = getProductsByVendor(user.id);
  return NextResponse.json({ products });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const user = await hasAnyRole(['vendedor', 'admin']);
  if (!user) {
    return NextResponse.json({ error: 'Solo vendedores.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      brand?: string;
      sku?: string;
      category?: ProductCategory;
      goals?: FitnessGoal[];
      priceUsd?: number;
      stock?: number;
      servingsLabel?: string;
      shortDescription?: string;
      description?: string;
      howToUse?: string;
      imageUrl?: string;
    };

    const name = body.name?.trim() || '';
    const brand = body.brand?.trim() || user.gymOrBrand || user.fullName;
    const priceUsd = Number(body.priceUsd);
    const stock = Number(body.stock ?? 10);

    if (!name || !Number.isFinite(priceUsd) || priceUsd <= 0) {
      return NextResponse.json(
        { error: 'Nombre y precio válido en USD son obligatorios.' },
        { status: 400 },
      );
    }

    const settings = await getMarketplaceSettings();
    const shouldAutoApprove =
      user.role === 'admin' ||
      user.autoApproveProducts ||
      !settings.requireProductApproval;

    const category: ProductCategory =
      body.category === 'accesorios' || body.category === 'combos'
        ? body.category
        : 'suplementos';

    const created = createProduct({
      vendorId: user.id,
      vendorName: user.gymOrBrand || user.fullName,
      approvalStatus: shouldAutoApprove ? 'aprobado' : 'pendiente',
      approvalNotes: '',
      name,
      brand,
      sku:
        body.sku?.trim() ||
        `FC-VND-${Math.floor(100 + Math.random() * 900)}`,
      category,
      goals:
        Array.isArray(body.goals) && body.goals.length > 0
          ? body.goals
          : ['masa'],
      priceUsd,
      stock: Number.isFinite(stock) && stock >= 0 ? stock : 10,
      badge: user.autoApproveProducts ? 'VERIFICADO' : 'MARKETPLACE',
      servingsLabel: body.servingsLabel?.trim() || 'ORIGINAL · PANAMÁ',
      shortDescription:
        body.shortDescription?.trim() ||
        `Producto publicado por ${user.gymOrBrand || user.fullName} en FUEL CLUB.`,
      description:
        body.description?.trim() ||
        body.shortDescription?.trim() ||
        `Producto oficial vendido por ${user.gymOrBrand || user.fullName}.`,
      howToUse:
        body.howToUse?.trim() ||
        'Seguir las indicaciones de uso impresas en el empaque.',
      featured: false,
      visualStyle:
        category === 'combos'
          ? 'combo-box'
          : category === 'accesorios'
            ? 'shaker'
            : 'protein-tub',
      accentColor: '#38BDF8',
      imageUrl: body.imageUrl?.trim() || undefined,
      variants: [{ id: 'std', label: 'Presentación Estándar', inStock: true }],
      specs: [
        { label: 'Vendedor', value: user.gymOrBrand || user.fullName },
        { label: 'Autenticidad', value: 'Revisado por FUEL CLUB' },
      ],
    });

    return NextResponse.json(
      {
        ok: true,
        product: created,
        message: shouldAutoApprove
          ? 'Producto publicado y aprobado en la tienda.'
          : 'Producto enviado a revisión del Administrador.',
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: 'Error al publicar producto.' },
      { status: 400 },
    );
  }
}
