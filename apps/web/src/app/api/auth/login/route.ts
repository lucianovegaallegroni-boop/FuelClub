import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  DEMO_ADMIN,
  createSessionToken,
} from '@/lib/auth';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = body.email?.trim().toLowerCase() || '';
    const password = body.password || '';

    if (
      email !== DEMO_ADMIN.email.toLowerCase() ||
      password !== DEMO_ADMIN.password
    ) {
      return NextResponse.json(
        { error: 'Correo o contraseña incorrectos.' },
        { status: 401 },
      );
    }

    const token = createSessionToken(DEMO_ADMIN.email);
    const response = NextResponse.json({
      ok: true,
      user: { email: DEMO_ADMIN.email, name: DEMO_ADMIN.name },
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Solicitud inválida.' },
      { status: 400 },
    );
  }
}
