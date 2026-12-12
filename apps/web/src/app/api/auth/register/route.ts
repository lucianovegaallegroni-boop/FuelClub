import { NextRequest, NextResponse } from 'next/server';
import type { FitnessGoal } from '@fuel-club/shared';
import {
  ADMIN_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  createSessionToken,
} from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { registerClientLocal } from '@/lib/users-store';

const VALID_GOALS = new Set<FitnessGoal>([
  'masa',
  'definicion',
  'energia',
  'recuperacion',
  'principiante',
]);

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      fullName?: string;
      phone?: string;
      fitnessGoal?: FitnessGoal;
      city?: string;
    };

    const email = body.email?.trim().toLowerCase() || '';
    const password = body.password || '';
    const fullName = body.fullName?.trim() || '';
    const phone = body.phone?.trim() || '';
    const city = body.city?.trim() || 'Ciudad de Panamá';
    const fitnessGoal: FitnessGoal =
      body.fitnessGoal && VALID_GOALS.has(body.fitnessGoal)
        ? body.fitnessGoal
        : 'principiante';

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
    if (fullName.length < 2) {
      return NextResponse.json(
        { error: 'Ingresa tu nombre completo.' },
        { status: 400 },
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
          },
        },
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || 'No se pudo crear la cuenta en Supabase.' },
          { status: 400 },
        );
      }

      if (data.session) {
        await supabase
          .from('profiles')
          .update({
            full_name: fullName,
            phone,
            fitness_goal: fitnessGoal,
            city,
          })
          .eq('id', data.user.id);
      }

      return NextResponse.json(
        {
          ok: true,
          requiresEmailConfirmation: !data.session,
          redirectTo: '/cuenta',
          message: !data.session
            ? 'Cuenta creada. Revisa tu correo para confirmar tu cuenta e iniciar sesión.'
            : '¡Cuenta creada correctamente!',
        },
        { status: 201 },
      );
    }

    const result = await registerClientLocal({
      email,
      password,
      fullName,
      phone,
      fitnessGoal,
      city,
    });

    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || 'No se pudo registrar el usuario.' },
        { status: 409 },
      );
    }

    const token = createSessionToken(result.user);
    const response = NextResponse.json(
      {
        ok: true,
        user: result.user,
        redirectTo: '/cuenta',
      },
      { status: 201 },
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    response.cookies.delete(ADMIN_COOKIE_NAME);

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Datos de registro inválidos.' },
      { status: 400 },
    );
  }
}
