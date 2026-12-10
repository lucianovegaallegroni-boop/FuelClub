import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'fc_admin_session';

export const DEMO_ADMIN = {
  email: process.env.ADMIN_EMAIL || 'admin@fuelclub.pa',
  password: process.env.ADMIN_PASSWORD || 'fuelclub2026',
  name: 'Admin FUEL CLUB',
};

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || 'fuel-club-panama-dev-secret-2026';

function signPayload(payload: string): string {
  return createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
}

export function createSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, role: 'admin', iat: Date.now() }),
  ).toString('base64url');
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined,
): { email: string; role: string } | null {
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
    ) as { email?: string; role?: string };

    if (!parsed.email || parsed.role !== 'admin') return null;
    return { email: parsed.email, role: parsed.role };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{
  email: string;
  role: string;
} | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
