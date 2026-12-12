import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import type { UserProfile, UserRole } from '@fuel-club/shared';
import { isSupabaseConfigured } from './supabase/config';
import { createSupabaseServerClient } from './supabase/server';
import {
  DEMO_ACCOUNTS,
  getLocalUserByEmail,
  getLocalUserById,
  mapSupabaseProfile,
} from './users-store';

export const SESSION_COOKIE_NAME = 'fc_session';
export const ADMIN_COOKIE_NAME = 'fc_admin_session';

export const DEMO_ADMIN = {
  email: DEMO_ACCOUNTS.admin.email,
  password: DEMO_ACCOUNTS.admin.password,
  name: 'Admin FUEL CLUB',
};

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || 'fuel-club-panama-dev-secret-2026';

function signPayload(payload: string): string {
  return createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
}

export interface SessionPayload {
  id: string;
  email: string;
  role: UserRole;
  iat: number;
}

export function createSessionToken(
  user: Pick<UserProfile, 'id' | 'email' | 'role'>,
): string {
  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      email: user.email,
      role: user.role,
      iat: Date.now(),
    }),
  ).toString('base64url');
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined,
): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payload, sig] = parts;
  const expected = signPayload(payload);

  try {
    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(expected, 'hex');
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as Partial<SessionPayload>;

    if (
      !parsed.email ||
      (parsed.role !== 'admin' &&
        parsed.role !== 'vendedor' &&
        parsed.role !== 'cliente')
    ) {
      return null;
    }

    return {
      id: parsed.id || '',
      email: parsed.email,
      role: parsed.role,
      iat: parsed.iat || 0,
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return null;

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!profile) {
        return {
          id: user.id,
          email: user.email || '',
          fullName:
            (user.user_metadata?.full_name as string) ||
            user.email?.split('@')[0] ||
            'Usuario',
          phone: (user.user_metadata?.phone as string) || '',
          role: 'cliente',
          isActive: true,
          fitnessGoal: 'principiante',
          city: 'Ciudad de Panamá',
          shippingAddress: '',
          commissionRate: 0,
          fulfillmentMode: 'direct',
          autoApproveProducts: false,
          createdAt: user.created_at,
        };
      }

      const mapped = mapSupabaseProfile(profile);
      return mapped.isActive ? mapped : null;
    } catch {
      return null;
    }
  }

  const store = await cookies();
  const token =
    store.get(SESSION_COOKIE_NAME)?.value ||
    store.get(ADMIN_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) return null;

  const user =
    (session.id ? await getLocalUserById(session.id) : null) ||
    (await getLocalUserByEmail(session.email));

  if (!user || !user.isActive) return null;
  return user;
}

export async function getAdminSession(): Promise<{
  id: string;
  email: string;
  role: 'admin';
} | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') return null;
  return { id: user.id, email: user.email, role: 'admin' };
}

export async function hasAnyRole(roles: UserRole[]): Promise<UserProfile | null> {
  const user = await getCurrentUser();
  if (!user || !roles.includes(user.role)) return null;
  return user;
}
