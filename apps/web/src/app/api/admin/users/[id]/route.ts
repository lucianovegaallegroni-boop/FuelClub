import { NextRequest, NextResponse } from 'next/server';
import type { FulfillmentMode, UserRole } from '@fuel-club/shared';
import { getAdminSession } from '@/lib/auth';
import { adminDeleteUser, adminUpdateUser } from '@/lib/users-store';

const VALID_ROLES = new Set<UserRole>(['admin', 'vendedor', 'cliente']);
const VALID_FULFILLMENT = new Set<FulfillmentMode>([
  'direct',
  'fulfillment',
  'both',
]);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Solo administradores.' }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      fullName?: string;
      phone?: string;
      role?: UserRole;
      isActive?: boolean;
      referralCode?: string;
      commissionRate?: number;
      fulfillmentMode?: FulfillmentMode;
      autoApproveProducts?: boolean;
      gymOrBrand?: string;
    };

    if (id === session.id && body.role && body.role !== 'admin') {
      return NextResponse.json(
        { error: 'No puedes quitarte el rol de administrador a ti mismo.' },
        { status: 400 },
      );
    }
    if (id === session.id && body.isActive === false) {
      return NextResponse.json(
        { error: 'No puedes desactivar tu propia cuenta.' },
        { status: 400 },
      );
    }

    const result = await adminUpdateUser(id, {
      fullName: body.fullName,
      phone: body.phone,
      role: body.role && VALID_ROLES.has(body.role) ? body.role : undefined,
      isActive: body.isActive,
      referralCode: body.referralCode,
      commissionRate: body.commissionRate,
      fulfillmentMode:
        body.fulfillmentMode && VALID_FULFILLMENT.has(body.fulfillmentMode)
          ? body.fulfillmentMode
          : undefined,
      autoApproveProducts: body.autoApproveProducts,
      gymOrBrand: body.gymOrBrand,
    });

    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || 'No se pudo actualizar el usuario.' },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true, user: result.user });
  } catch {
    return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Solo administradores.' }, { status: 401 });
  }

  const { id } = await context.params;
  if (id === session.id) {
    return NextResponse.json(
      { error: 'No puedes eliminar tu propia cuenta de administrador.' },
      { status: 400 },
    );
  }

  const result = await adminDeleteUser(id);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error || 'No se pudo eliminar el usuario.' },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}
