import { NextRequest, NextResponse } from 'next/server';
import type { FitnessGoal } from '@fuel-club/shared';
import { getCurrentUser } from '@/lib/auth';
import { updateSelfProfile } from '@/lib/users-store';

export const dynamic = 'force-dynamic';

const VALID_GOALS = new Set<FitnessGoal>([
  'masa',
  'definicion',
  'energia',
  'recuperacion',
  'principiante',
]);

export async function GET(): Promise<NextResponse> {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      fullName?: string;
      phone?: string;
      fitnessGoal?: FitnessGoal;
      city?: string;
      shippingAddress?: string;
      gymOrBrand?: string;
    };

    const result = await updateSelfProfile(user.id, {
      fullName: body.fullName,
      phone: body.phone,
      fitnessGoal:
        body.fitnessGoal && VALID_GOALS.has(body.fitnessGoal)
          ? body.fitnessGoal
          : undefined,
      city: body.city,
      shippingAddress: body.shippingAddress,
      gymOrBrand: body.gymOrBrand,
    });

    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || 'No se pudo guardar tu perfil.' },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true, user: result.user });
  } catch {
    return NextResponse.json(
      { error: 'Datos inválidos.' },
      { status: 400 },
    );
  }
}
