import { NextResponse } from 'next/server';
import { DEMO_ADMIN, getAdminSession } from '@/lib/auth';

export async function GET(): Promise<NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  return NextResponse.json({
    authenticated: true,
    user: { email: session.email, name: DEMO_ADMIN.name },
  });
}
