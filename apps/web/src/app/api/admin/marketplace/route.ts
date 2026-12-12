import { NextRequest, NextResponse } from 'next/server';
import type { MarketplaceSettings, ProductApprovalStatus } from '@fuel-club/shared';
import { getAdminSession } from '@/lib/auth';
import { getAllProducts, updateProduct } from '@/lib/catalog-store';
import {
  getMarketplaceSettings,
  updateMarketplaceSettings,
} from '@/lib/marketplace-store';
import { getAllOrders, listAllUsers } from '@/lib/users-store';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Solo administradores.' }, { status: 401 });
  }

  const [settings, users, orders] = await Promise.all([
    getMarketplaceSettings(),
    listAllUsers(),
    getAllOrders(),
  ]);

  const vendors = users.filter((u) => u.role === 'vendedor');
  const vendorProducts = getAllProducts({ includeUnapproved: true }).filter((p) =>
    Boolean(p.vendorId),
  );

  return NextResponse.json({
    settings,
    vendors,
    orders,
    vendorProducts,
  });
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Solo administradores.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<MarketplaceSettings> & {
      approveProductId?: string;
      approvalStatus?: ProductApprovalStatus;
      approvalNotes?: string;
    };

    if (body.approveProductId && body.approvalStatus) {
      const updated = updateProduct(body.approveProductId, {
        approvalStatus: body.approvalStatus,
        approvalNotes: body.approvalNotes ?? '',
      });
      if (!updated) {
        return NextResponse.json(
          { error: 'Producto no encontrado.' },
          { status: 404 },
        );
      }
      return NextResponse.json({ ok: true, product: updated });
    }

    const settings = await updateMarketplaceSettings({
      defaultCommissionRate: body.defaultCommissionRate,
      allowDirectShipping: body.allowDirectShipping,
      allowHubFulfillment: body.allowHubFulfillment,
      requireProductApproval: body.requireProductApproval,
    });

    return NextResponse.json({ ok: true, settings });
  } catch {
    return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
  }
}
