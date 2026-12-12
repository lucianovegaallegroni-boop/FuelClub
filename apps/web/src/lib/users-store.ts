import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import type {
  FitnessGoal,
  FulfillmentMode,
  OrderSummary,
  UserProfile,
  UserRole,
} from '@fuel-club/shared';
import {
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from './supabase/config';
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from './supabase/server';

const USERS_DATA_FILE = resolve(process.cwd(), '.data/users.json');

interface StoredLocalUser extends UserProfile {
  passwordHash: string;
}

declare global {
  var __fuelClubUsersCache: StoredLocalUser[] | undefined;
}

export const DEMO_ACCOUNTS = {
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@fuelclub.pa',
    password: process.env.ADMIN_PASSWORD || 'fuelclub2026',
  },
  vendedor: {
    email: 'vendedor@fuelclub.pa',
    password: 'vendedor2026',
  },
  cliente: {
    email: 'cliente@fuelclub.pa',
    password: 'cliente2026',
  },
};

function hashPassword(password: string, salt?: string): string {
  const actualSalt = salt || randomBytes(16).toString('hex');
  const derived = scryptSync(password, actualSalt, 32).toString('hex');
  return `${actualSalt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  try {
    const derived = scryptSync(password, salt, 32);
    const keyBuf = Buffer.from(key, 'hex');
    return derived.length === keyBuf.length && timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

function normalizeLocalUser(u: StoredLocalUser): StoredLocalUser {
  return {
    ...u,
    fulfillmentMode:
      u.fulfillmentMode === 'direct' ||
      u.fulfillmentMode === 'fulfillment' ||
      u.fulfillmentMode === 'both'
        ? u.fulfillmentMode
        : 'both',
    autoApproveProducts: Boolean(u.autoApproveProducts),
    commissionRate: Number(u.commissionRate ?? (u.role === 'vendedor' ? 12 : 0)),
  };
}

function stripSensitive(user: StoredLocalUser): UserProfile {
  const normalized = normalizeLocalUser(user);
  const { passwordHash: _ignored, ...profile } = normalized;
  return profile;
}

function buildReferralCode(nameOrEmail: string): string {
  const base = nameOrEmail
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 18);
  return `${base || 'partner'}-pty`;
}

function seedLocalUsers(): StoredLocalUser[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'usr-admin-001',
      email: DEMO_ACCOUNTS.admin.email.toLowerCase(),
      fullName: 'Admin FUEL CLUB',
      phone: '+507 6000-0001',
      role: 'admin',
      isActive: true,
      fitnessGoal: 'masa',
      city: 'Ciudad de Panamá',
      shippingAddress: 'San Francisco, Calle 74 Este, Panamá',
      commissionRate: 0,
      fulfillmentMode: 'both',
      autoApproveProducts: true,
      createdAt: now,
      passwordHash: hashPassword(DEMO_ACCOUNTS.admin.password),
    },
    {
      id: 'usr-vendor-001',
      email: DEMO_ACCOUNTS.vendedor.email,
      fullName: 'Carlos Méndez · PowerBox Store',
      phone: '+507 6420-8811',
      role: 'vendedor',
      isActive: true,
      fitnessGoal: 'energia',
      city: 'Ciudad de Panamá',
      shippingAddress: 'Costa del Este, PowerBox Gym',
      referralCode: 'powerbox-pty',
      commissionRate: 12,
      fulfillmentMode: 'both',
      autoApproveProducts: false,
      gymOrBrand: 'PowerBox Supplements PTY',
      createdAt: now,
      passwordHash: hashPassword(DEMO_ACCOUNTS.vendedor.password),
    },
    {
      id: 'usr-vendor-002',
      email: 'ironbox@fuelclub.pa',
      fullName: 'Valeria Díaz · Iron Box Gear',
      phone: '+507 6511-2900',
      role: 'vendedor',
      isActive: true,
      fitnessGoal: 'masa',
      city: 'Ciudad de Panamá',
      shippingAddress: 'Obarrio, Calle 50, Local 4',
      referralCode: 'ironbox-gear-pty',
      commissionRate: 10,
      fulfillmentMode: 'fulfillment',
      autoApproveProducts: true,
      gymOrBrand: 'Iron Box Gear Panamá',
      createdAt: now,
      passwordHash: hashPassword('vendedor2026'),
    },
    {
      id: 'usr-client-001',
      email: DEMO_ACCOUNTS.cliente.email,
      fullName: 'Sofía Castillo',
      phone: '+507 6789-4321',
      role: 'cliente',
      isActive: true,
      fitnessGoal: 'definicion',
      city: 'Ciudad de Panamá',
      shippingAddress: 'Punta Pacífica, PH Ocean Tower, Apto 14B',
      commissionRate: 0,
      fulfillmentMode: 'direct',
      autoApproveProducts: false,
      createdAt: now,
      passwordHash: hashPassword(DEMO_ACCOUNTS.cliente.password),
    },
  ];
}

function loadLocalUsers(): StoredLocalUser[] {
  if (globalThis.__fuelClubUsersCache) {
    return globalThis.__fuelClubUsersCache;
  }

  try {
    if (existsSync(USERS_DATA_FILE)) {
      const raw = readFileSync(USERS_DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as StoredLocalUser[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const normalized = parsed.map(normalizeLocalUser);
        globalThis.__fuelClubUsersCache = normalized;
        return normalized;
      }
    }
  } catch {
    // Fall back to seeded users
  }

  const seeded = seedLocalUsers();
  persistLocalUsers(seeded);
  return seeded;
}

function persistLocalUsers(users: StoredLocalUser[]): void {
  globalThis.__fuelClubUsersCache = users;
  try {
    mkdirSync(dirname(USERS_DATA_FILE), { recursive: true });
    writeFileSync(USERS_DATA_FILE, JSON.stringify(users, null, 2), 'utf8');
  } catch {
    // Keep operating in memory on read-only filesystems
  }
}

interface SupabaseProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  fitness_goal: FitnessGoal | null;
  city: string | null;
  shipping_address: string | null;
  referral_code: string | null;
  commission_rate: number | string | null;
  fulfillment_mode?: FulfillmentMode | null;
  auto_approve_products?: boolean | null;
  gym_or_brand: string | null;
  created_at: string;
}

export function mapSupabaseProfile(row: SupabaseProfileRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name || row.email.split('@')[0],
    phone: row.phone || '',
    role: row.role || 'cliente',
    isActive: row.is_active ?? true,
    fitnessGoal: row.fitness_goal || 'principiante',
    city: row.city || 'Ciudad de Panamá',
    shippingAddress: row.shipping_address || '',
    referralCode: row.referral_code || undefined,
    commissionRate: Number(row.commission_rate ?? 0),
    fulfillmentMode: row.fulfillment_mode || 'both',
    autoApproveProducts: Boolean(row.auto_approve_products ?? false),
    gymOrBrand: row.gym_or_brand || undefined,
    createdAt: row.created_at,
  };
}

export async function listAllUsers(): Promise<UserProfile[]> {
  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) {
      return (data as SupabaseProfileRow[]).map(mapSupabaseProfile);
    }
  } else if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) {
      return (data as SupabaseProfileRow[]).map(mapSupabaseProfile);
    }
  }

  return loadLocalUsers().map(stripSensitive);
}

export async function getLocalUserById(id: string): Promise<UserProfile | null> {
  const found = loadLocalUsers().find((u) => u.id === id);
  return found ? stripSensitive(found) : null;
}

export async function getLocalUserByEmail(email: string): Promise<UserProfile | null> {
  const normalized = email.trim().toLowerCase();
  const found = loadLocalUsers().find((u) => u.email.toLowerCase() === normalized);
  return found ? stripSensitive(found) : null;
}

export function authenticateLocalUser(
  email: string,
  password: string,
): { user?: UserProfile; error?: string } {
  const normalized = email.trim().toLowerCase();
  const found = loadLocalUsers().find((u) => u.email.toLowerCase() === normalized);
  if (!found || !verifyPassword(password, found.passwordHash)) {
    return { error: 'Correo o contraseña incorrectos.' };
  }
  if (!found.isActive) {
    return { error: 'Tu cuenta está desactivada. Contacta al administrador.' };
  }
  return { user: stripSensitive(found) };
}

export interface RegisterUserInput {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  fitnessGoal?: FitnessGoal;
  city?: string;
}

export async function registerClientLocal(
  input: RegisterUserInput,
): Promise<{ user?: UserProfile; error?: string }> {
  const users = [...loadLocalUsers()];
  const normalizedEmail = input.email.trim().toLowerCase();

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { error: 'Ya existe una cuenta registrada con este correo.' };
  }

  const newUser: StoredLocalUser = {
    id: `usr-${Date.now().toString(36)}`,
    email: normalizedEmail,
    fullName: input.fullName.trim() || normalizedEmail.split('@')[0],
    phone: input.phone?.trim() || '',
    role: 'cliente',
    isActive: true,
    fitnessGoal: input.fitnessGoal || 'principiante',
    city: input.city?.trim() || 'Ciudad de Panamá',
    shippingAddress: '',
    commissionRate: 0,
    fulfillmentMode: 'direct',
    autoApproveProducts: false,
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(input.password),
  };

  users.unshift(newUser);
  persistLocalUsers(users);
  return { user: stripSensitive(newUser) };
}

export interface AdminCreateUserInput {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  referralCode?: string;
  commissionRate?: number;
  fulfillmentMode?: FulfillmentMode;
  autoApproveProducts?: boolean;
  gymOrBrand?: string;
  fitnessGoal?: FitnessGoal;
  city?: string;
}

export async function adminCreateUser(
  input: AdminCreateUserInput,
): Promise<{ user?: UserProfile; error?: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const safeRole: UserRole =
    input.role === 'admin' || input.role === 'vendedor' ? input.role : 'cliente';
  const referralCode =
    safeRole === 'vendedor'
      ? input.referralCode?.trim().toLowerCase() ||
        buildReferralCode(input.fullName || normalizedEmail)
      : undefined;
  const commissionRate =
    safeRole === 'vendedor'
      ? Math.min(50, Math.max(0, Number(input.commissionRate ?? 12)))
      : 0;
  const fulfillmentMode: FulfillmentMode =
    input.fulfillmentMode === 'direct' ||
    input.fulfillmentMode === 'fulfillment' ||
    input.fulfillmentMode === 'both'
      ? input.fulfillmentMode
      : 'both';
  const autoApproveProducts =
    safeRole === 'admin' ? true : Boolean(input.autoApproveProducts ?? false);

  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: normalizedEmail,
      password: input.password,
      email_confirm: true,
      user_metadata: {
        full_name: input.fullName.trim(),
        phone: input.phone?.trim() || '',
      },
    });

    if (createError || !created.user) {
      return {
        error: createError?.message || 'No se pudo crear el usuario en Supabase.',
      };
    }

    const { data: profileRow, error: profileError } = await admin
      .from('profiles')
      .upsert({
        id: created.user.id,
        email: normalizedEmail,
        full_name: input.fullName.trim(),
        phone: input.phone?.trim() || '',
        role: safeRole,
        is_active: true,
        referral_code: referralCode || null,
        commission_rate: commissionRate,
        fulfillment_mode: fulfillmentMode,
        auto_approve_products: autoApproveProducts,
        gym_or_brand: input.gymOrBrand?.trim() || '',
        fitness_goal: input.fitnessGoal || 'principiante',
        city: input.city?.trim() || 'Ciudad de Panamá',
      })
      .select('*')
      .single();

    if (profileError || !profileRow) {
      return {
        error: profileError?.message || 'Usuario creado pero falló actualizar perfil.',
      };
    }

    return { user: mapSupabaseProfile(profileRow as SupabaseProfileRow) };
  }

  const users = [...loadLocalUsers()];
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { error: 'Ya existe un usuario con ese correo.' };
  }
  if (
    referralCode &&
    users.some((u) => u.referralCode?.toLowerCase() === referralCode)
  ) {
    return { error: `El código "${referralCode}" ya está en uso.` };
  }

  const newUser: StoredLocalUser = {
    id: `usr-${Date.now().toString(36)}`,
    email: normalizedEmail,
    fullName: input.fullName.trim() || normalizedEmail.split('@')[0],
    phone: input.phone?.trim() || '',
    role: safeRole,
    isActive: true,
    fitnessGoal: input.fitnessGoal || 'principiante',
    city: input.city?.trim() || 'Ciudad de Panamá',
    shippingAddress: '',
    referralCode,
    commissionRate,
    fulfillmentMode,
    autoApproveProducts,
    gymOrBrand: input.gymOrBrand?.trim() || undefined,
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(input.password),
  };

  users.unshift(newUser);
  persistLocalUsers(users);
  return { user: stripSensitive(newUser) };
}

export interface SelfProfilePatch {
  fullName?: string;
  phone?: string;
  fitnessGoal?: FitnessGoal;
  city?: string;
  shippingAddress?: string;
  gymOrBrand?: string;
}

export async function updateSelfProfile(
  userId: string,
  patch: SelfProfilePatch,
): Promise<{ user?: UserProfile; error?: string }> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('profiles')
      .update({
        ...(patch.fullName !== undefined ? { full_name: patch.fullName.trim() } : {}),
        ...(patch.phone !== undefined ? { phone: patch.phone.trim() } : {}),
        ...(patch.fitnessGoal !== undefined ? { fitness_goal: patch.fitnessGoal } : {}),
        ...(patch.city !== undefined ? { city: patch.city.trim() } : {}),
        ...(patch.shippingAddress !== undefined
          ? { shipping_address: patch.shippingAddress.trim() }
          : {}),
        ...(patch.gymOrBrand !== undefined
          ? { gym_or_brand: patch.gymOrBrand.trim() }
          : {}),
      })
      .eq('id', userId)
      .select('*')
      .single();

    if (error || !data) {
      return { error: error?.message || 'No se pudo actualizar tu perfil.' };
    }
    return { user: mapSupabaseProfile(data as SupabaseProfileRow) };
  }

  const users = [...loadLocalUsers()];
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return { error: 'Usuario no encontrado.' };

  const current = users[idx];
  const updated: StoredLocalUser = {
    ...current,
    fullName:
      patch.fullName !== undefined
        ? patch.fullName.trim() || current.fullName
        : current.fullName,
    phone: patch.phone !== undefined ? patch.phone.trim() : current.phone,
    fitnessGoal: patch.fitnessGoal ?? current.fitnessGoal,
    city: patch.city !== undefined ? patch.city.trim() : current.city,
    shippingAddress:
      patch.shippingAddress !== undefined
        ? patch.shippingAddress.trim()
        : current.shippingAddress,
    gymOrBrand:
      patch.gymOrBrand !== undefined ? patch.gymOrBrand.trim() : current.gymOrBrand,
  };

  users[idx] = updated;
  persistLocalUsers(users);
  return { user: stripSensitive(updated) };
}

export interface AdminUserPatch {
  fullName?: string;
  phone?: string;
  role?: UserRole;
  isActive?: boolean;
  referralCode?: string;
  commissionRate?: number;
  fulfillmentMode?: FulfillmentMode;
  autoApproveProducts?: boolean;
  gymOrBrand?: string;
}

export async function adminUpdateUser(
  targetId: string,
  patch: AdminUserPatch,
): Promise<{ user?: UserProfile; error?: string }> {
  if (isSupabaseAdminConfigured() || isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();

    const payload: Record<string, unknown> = {};
    if (patch.fullName !== undefined) payload.full_name = patch.fullName.trim();
    if (patch.phone !== undefined) payload.phone = patch.phone.trim();
    if (patch.role !== undefined) payload.role = patch.role;
    if (patch.isActive !== undefined) payload.is_active = patch.isActive;
    if (patch.referralCode !== undefined) {
      payload.referral_code = patch.referralCode.trim().toLowerCase() || null;
    }
    if (patch.commissionRate !== undefined) {
      payload.commission_rate = Math.min(50, Math.max(0, Number(patch.commissionRate)));
    }
    if (patch.fulfillmentMode !== undefined) {
      payload.fulfillment_mode = patch.fulfillmentMode;
    }
    if (patch.autoApproveProducts !== undefined) {
      payload.auto_approve_products = patch.autoApproveProducts;
    }
    if (patch.gymOrBrand !== undefined) payload.gym_or_brand = patch.gymOrBrand.trim();

    const { data, error } = await client
      .from('profiles')
      .update(payload)
      .eq('id', targetId)
      .select('*')
      .single();

    if (error || !data) {
      return { error: error?.message || 'No se pudo actualizar el usuario.' };
    }
    return { user: mapSupabaseProfile(data as SupabaseProfileRow) };
  }

  const users = [...loadLocalUsers()];
  const idx = users.findIndex((u) => u.id === targetId);
  if (idx === -1) return { error: 'Usuario no encontrado.' };

  const current = users[idx];
  const nextRole = patch.role ?? current.role;
  const nextReferral =
    nextRole === 'vendedor'
      ? patch.referralCode !== undefined
        ? patch.referralCode.trim().toLowerCase() || buildReferralCode(current.fullName)
        : current.referralCode || buildReferralCode(current.fullName)
      : undefined;

  if (
    nextReferral &&
    users.some(
      (u) => u.id !== targetId && u.referralCode?.toLowerCase() === nextReferral,
    )
  ) {
    return { error: `El código "${nextReferral}" ya pertenece a otro vendedor.` };
  }

  const updated: StoredLocalUser = {
    ...current,
    fullName:
      patch.fullName !== undefined
        ? patch.fullName.trim() || current.fullName
        : current.fullName,
    phone: patch.phone !== undefined ? patch.phone.trim() : current.phone,
    role: nextRole,
    isActive: patch.isActive ?? current.isActive,
    referralCode: nextReferral,
    commissionRate:
      nextRole === 'vendedor'
        ? Math.min(
            50,
            Math.max(
              0,
              Number(
                patch.commissionRate !== undefined
                  ? patch.commissionRate
                  : current.commissionRate || 12,
              ),
            ),
          )
        : 0,
    fulfillmentMode: patch.fulfillmentMode ?? current.fulfillmentMode ?? 'both',
    autoApproveProducts:
      patch.autoApproveProducts !== undefined
        ? patch.autoApproveProducts
        : current.autoApproveProducts,
    gymOrBrand:
      patch.gymOrBrand !== undefined ? patch.gymOrBrand.trim() : current.gymOrBrand,
  };

  users[idx] = updated;
  persistLocalUsers(users);
  return { user: stripSensitive(updated) };
}

export async function adminDeleteUser(
  targetId: string,
): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.auth.admin.deleteUser(targetId);
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }

  const users = loadLocalUsers();
  const next = users.filter((u) => u.id !== targetId);
  if (next.length === users.length) {
    return { ok: false, error: 'Usuario no encontrado.' };
  }
  persistLocalUsers(next);
  return { ok: true };
}

// Marketplace sample orders showing gross sale - FUEL CLUB commission = vendor net
interface BaseSampleOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  vendorId?: string;
  referralCode?: string;
  fulfillmentMode: FulfillmentMode;
  status: OrderSummary['status'];
  paymentMethod: OrderSummary['paymentMethod'];
  shippingZone: string;
  totalUsd: number;
  itemsSummary: string;
  createdAt: string;
}

const SAMPLE_ORDERS: BaseSampleOrder[] = [
  {
    id: 'ord-001',
    orderNumber: 'FC-PTY-1042',
    customerId: 'usr-client-001',
    customerName: 'Sofía Castillo',
    customerEmail: 'cliente@fuelclub.pa',
    vendorId: 'usr-vendor-001',
    referralCode: 'powerbox-pty',
    fulfillmentMode: 'direct',
    status: 'entregado',
    paymentMethod: 'yappy',
    shippingZone: 'Ciudad de Panamá (Express)',
    totalUsd: 79.0,
    itemsSummary: 'Shred & Hydrate Pack (ISO100 Chocolate + Citrus Lime + Bands)',
    createdAt: '2026-12-04T15:20:00.000Z',
  },
  {
    id: 'ord-002',
    orderNumber: 'FC-PTY-1068',
    customerId: 'usr-client-001',
    customerName: 'Sofía Castillo',
    customerEmail: 'cliente@fuelclub.pa',
    vendorId: 'usr-vendor-002',
    referralCode: 'ironbox-gear-pty',
    fulfillmentMode: 'fulfillment',
    status: 'en_camino',
    paymentMethod: 'yappy',
    shippingZone: 'Hub FUEL CLUB → Ciudad de Panamá',
    totalUsd: 54.0,
    itemsSummary: 'Street Gym Duffel 35L (Matte Carbon)',
    createdAt: '2026-12-10T18:10:00.000Z',
  },
  {
    id: 'ord-003',
    orderNumber: 'FC-PTY-1071',
    customerId: 'usr-ext-201',
    customerName: 'Ricardo Morales',
    customerEmail: 'ricardo.m@ptyfit.com',
    vendorId: 'usr-vendor-001',
    referralCode: 'powerbox-pty',
    fulfillmentMode: 'direct',
    status: 'pagado',
    paymentMethod: 'ach',
    shippingZone: 'Ciudad de Panamá (Express)',
    totalUsd: 89.0,
    itemsSummary: 'Strength Grind Pack (Whey Chocolate + Creatina + Straps)',
    createdAt: '2026-12-09T11:45:00.000Z',
  },
  {
    id: 'ord-004',
    orderNumber: 'FC-PTY-1075',
    customerId: 'usr-ext-202',
    customerName: 'Valeria Arosemena',
    customerEmail: 'valeria.a@gmail.com',
    vendorId: 'usr-vendor-001',
    referralCode: 'powerbox-pty',
    fulfillmentMode: 'fulfillment',
    status: 'entregado',
    paymentMethod: 'yappy',
    shippingZone: 'Retiro en Hub San Francisco, PTY',
    totalUsd: 118.0,
    itemsSummary: 'All-Day Street Gym Kit (Duffel 35L + Pre + Creatina + Shaker)',
    createdAt: '2026-12-07T09:30:00.000Z',
  },
  {
    id: 'ord-005',
    orderNumber: 'FC-PTY-1081',
    customerId: 'usr-ext-203',
    customerName: 'Diego Quintero',
    customerEmail: 'diego.q@panama.com',
    vendorId: 'usr-vendor-002',
    referralCode: 'ironbox-gear-pty',
    fulfillmentMode: 'fulfillment',
    status: 'entregado',
    paymentMethod: 'tarjeta',
    shippingZone: 'Hub FUEL CLUB → Interior (Uno Express)',
    totalUsd: 40.5,
    itemsSummary: 'Heavy Duty Lifting Straps + Urban Fabric Resistance Bands',
    createdAt: '2026-12-08T14:15:00.000Z',
  },
];

function hydrateOrderSplit(
  order: BaseSampleOrder,
  users: UserProfile[],
): OrderSummary {
  const vendor = order.vendorId
    ? users.find((u) => u.id === order.vendorId)
    : undefined;
  const rate = vendor ? vendor.commissionRate : 0;
  const fee =
    order.status === 'cancelado'
      ? 0
      : Number(((order.totalUsd * rate) / 100).toFixed(2));
  const net =
    order.status === 'cancelado'
      ? 0
      : Number((order.totalUsd - fee).toFixed(2));

  return {
    ...order,
    platformFeeRate: rate,
    platformFeeUsd: fee,
    vendorNetUsd: net,
  };
}

export async function getAllOrders(): Promise<OrderSummary[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map((row) => ({
        id: row.id,
        orderNumber: row.order_number,
        customerId: row.customer_id || '',
        customerName: row.customer_name,
        customerEmail: row.customer_email,
        vendorId: row.vendor_id || undefined,
        referralCode: row.referral_code || undefined,
        fulfillmentMode: row.fulfillment_mode || 'direct',
        status: row.status,
        paymentMethod: row.payment_method,
        shippingZone: row.shipping_zone,
        totalUsd: Number(row.total_usd || 0),
        platformFeeRate: Number(row.platform_fee_rate || 0),
        platformFeeUsd: Number(row.platform_fee_usd || 0),
        vendorNetUsd: Number(row.vendor_net_usd || 0),
        itemsSummary: 'Pedido FUEL CLUB Marketplace',
        createdAt: row.created_at,
      }));
    }
  }

  const users = await listAllUsers();
  return SAMPLE_ORDERS.map((o) => hydrateOrderSplit(o, users));
}

export async function getOrdersForCustomer(user: UserProfile): Promise<OrderSummary[]> {
  const all = await getAllOrders();
  return all.filter(
    (o) =>
      o.customerId === user.id ||
      o.customerEmail.toLowerCase() === user.email.toLowerCase(),
  );
}

export async function getOrdersForVendor(user: UserProfile): Promise<OrderSummary[]> {
  const all = await getAllOrders();
  if (user.role === 'admin') {
    return all.filter((o) => Boolean(o.vendorId));
  }
  return all.filter(
    (o) =>
      o.vendorId === user.id ||
      (user.referralCode &&
        o.referralCode?.toLowerCase() === user.referralCode.toLowerCase()),
  );
}
