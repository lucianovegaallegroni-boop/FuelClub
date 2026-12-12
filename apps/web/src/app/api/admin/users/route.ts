import { NextRequest, NextResponse } from 'next/server';
import type { FitnessGoal, FulfillmentMode, UserRole } from '@fuel-club/shared';
import { getAdminSession } from '@/lib/auth';
import { adminCreateUser, listAllUsers } from '@/lib/users-store';

export const dynamic = 'force-dynamic';

const VALID_ROLES = new Set<UserRole>(['admin', 'vendedor', 'cliente']);

export async function GET(): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Solo administradores.' }, { status: 401 });
  }

  const users = await listAllUsers();
  return NextResponse.json({ users });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Solo administradores.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      fullName?: string;
      phone?: string;
      role?: UserRole;
      referralCode?: string;
      commissionRate?: number;
      fulfillmentMode?: FulfillmentMode;
      autoApproveProducts?: boolean;
      gymOrBrand?: string;
      fitnessGoal?: FitnessGoal;
      city?: string;
    };

    const email = body.email?.trim().toLowerCase() || '';
    const password = body.password || '';
    const fullName = body.fullName?.trim() || '';
    const role: UserRole =
      body.role && VALID_ROLES.has(body.role) ? body.role : 'cliente';

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Ingresa un correo electrónico válido.' },
        { status: 400 },
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 6 caracteres.' },
        { status: 400 },
      );
    }
    if (!fullName) {
      return NextResponse.json(
        { error: 'El nombre completo es obligatorio.' },
        { status: 400 },
      );
    }

    const result = await adminCreateUser({
      email,
      password,
      fullName,
      phone: body.phone,
      role,
      referralCode: body.referralCode,
      commissionRate: body.commissionRate,
      fulfillmentMode: body.fulfillmentMode,
      autoApproveProducts: body.autoApproveProducts,
      gymOrBrand: body.gymOrBrand,
      fitnessGoal: body.fitnessGoal,
      city: body.city,
    });

    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || 'No se pudo crear el usuario.' },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true, user: result.user }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Datos de usuario inválidos.' },
      { status: 400 },
    );
  }
}
