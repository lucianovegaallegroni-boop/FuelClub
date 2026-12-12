import { NextRequest, NextResponse } from 'next/server';
import { getRoleHomePath } from '@fuel-club/shared';
import {
  ADMIN_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  createSessionToken,
} from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  authenticateLocalUser,
  mapSupabaseProfile,
} from '@/lib/users-store';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = body.email?.trim().toLowerCase() || '';
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Ingresa tu correo y contraseña.' },
        { status: 400 },
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: 'Correo o contraseña incorrectos.' },
          { status: 401 },
        );
      }

      const { data: profileRow } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      const profile = profileRow
        ? mapSupabaseProfile(profileRow)
        : {
            id: data.user.id,
            email: data.user.email || email,
            fullName:
              (data.user.user_metadata?.full_name as string) ||
              email.split('@')[0],
            phone: '',
            role: 'cliente' as const,
            isActive: true,
            fitnessGoal: 'principiante' as const,
            city: 'Ciudad de Panamá',
            shippingAddress: '',
            commissionRate: 0,
            fulfillmentMode: 'direct' as const,
            autoApproveProducts: false,
            createdAt: data.user.created_at,
          };

      if (!profile.isActive) {
        await supabase.auth.signOut();
        return NextResponse.json(
          { error: 'Tu cuenta está desactivada. Contacta al administrador.' },
          { status: 403 },
        );
      }

      return NextResponse.json({
        ok: true,
        user: profile,
        redirectTo: getRoleHomePath(profile.role),
      });
    }

    const result = authenticateLocalUser(email, password);
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || 'Correo o contraseña incorrectos.' },
        { status: 401 },
      );
    }

    const token = createSessionToken(result.user);
    const response = NextResponse.json({
      ok: true,
      user: result.user,
      redirectTo: getRoleHomePath(result.user.role),
    });

    const cookieOptions = {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    };

    response.cookies.set(SESSION_COOKIE_NAME, token, cookieOptions);
    if (result.user.role === 'admin') {
      response.cookies.set(ADMIN_COOKIE_NAME, token, cookieOptions);
    } else {
      response.cookies.delete(ADMIN_COOKIE_NAME);
    }

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Solicitud inválida.' },
      { status: 400 },
    );
  }
}
