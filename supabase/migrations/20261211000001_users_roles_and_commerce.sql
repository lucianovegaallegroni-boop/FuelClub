-- ============================================================================
-- FUEL CLUB PANAMÁ — Supabase Schema: Usuarios, Roles (RBAC) & Marketplace
-- Project URL: https://lpdkcfjtbngczkfeibfd.supabase.co
-- Roles: admin | vendedor | cliente
-- Modelo: Marketplace Curado (Vendedores venden sus productos y FUEL CLUB
--         cobra una comisión editable por vendedor + moderación + logística)
-- ============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Custom Enums
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('admin', 'vendedor', 'cliente');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.fitness_goal AS ENUM (
    'masa',
    'definicion',
    'energia',
    'recuperacion',
    'principiante'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.fulfillment_mode AS ENUM (
    'direct',
    'fulfillment',
    'both'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.product_approval_status AS ENUM (
    'aprobado',
    'pendiente',
    'rechazado'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.order_status AS ENUM (
    'pendiente',
    'pagado',
    'en_camino',
    'entregado',
    'cancelado'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_method AS ENUM (
    'yappy',
    'ach',
    'tarjeta',
    'whatsapp'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 3. Table: public.profiles (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  role public.user_role NOT NULL DEFAULT 'cliente',
  is_active BOOLEAN NOT NULL DEFAULT true,

  -- Campos de interés para CLIENTES
  fitness_goal public.fitness_goal DEFAULT 'principiante',
  city TEXT DEFAULT 'Ciudad de Panamá',
  shipping_address TEXT DEFAULT '',

  -- Campos de interés para VENDEDORES (Marketplace)
  referral_code TEXT UNIQUE,
  -- Comisión (%) que FUEL CLUB cobra al vendedor sobre cada venta (editable por Admin)
  commission_rate NUMERIC(5,2) NOT NULL DEFAULT 12.00
    CHECK (commission_rate >= 0 AND commission_rate <= 50),
  fulfillment_mode public.fulfillment_mode NOT NULL DEFAULT 'both',
  auto_approve_products BOOLEAN NOT NULL DEFAULT false,
  gym_or_brand TEXT DEFAULT '',

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_referral_code ON public.profiles(referral_code);

-- 4. Table: public.marketplace_settings (Configuración global editable por Admin)
CREATE TABLE IF NOT EXISTS public.marketplace_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  default_commission_rate NUMERIC(5,2) NOT NULL DEFAULT 12.00
    CHECK (default_commission_rate >= 0 AND default_commission_rate <= 50),
  allow_direct_shipping BOOLEAN NOT NULL DEFAULT true,
  allow_hub_fulfillment BOOLEAN NOT NULL DEFAULT true,
  require_product_approval BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.marketplace_settings (
  id, default_commission_rate, allow_direct_shipping, allow_hub_fulfillment, require_product_approval
) VALUES (1, 12.00, true, true, true)
ON CONFLICT (id) DO NOTHING;

-- 5. Table: public.products (Propios de FUEL CLUB o publicados por Vendedores)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  sku TEXT NOT NULL UNIQUE,
  vendor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approval_status public.product_approval_status NOT NULL DEFAULT 'aprobado',
  approval_notes TEXT DEFAULT '',
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('suplementos', 'accesorios', 'combos')),
  goals TEXT[] NOT NULL DEFAULT '{}',
  price_usd NUMERIC(10,2) NOT NULL CHECK (price_usd >= 0),
  compare_at_price_usd NUMERIC(10,2),
  badge TEXT,
  short_description TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  how_to_use TEXT NOT NULL DEFAULT '',
  servings_label TEXT NOT NULL DEFAULT '',
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  featured BOOLEAN NOT NULL DEFAULT false,
  visual_style TEXT NOT NULL DEFAULT 'protein-tub',
  accent_color TEXT NOT NULL DEFAULT '#C8FF00',
  image_url TEXT NOT NULL,
  variants JSONB NOT NULL DEFAULT '[]'::jsonb,
  specs JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_vendor_id ON public.products(vendor_id);
CREATE INDEX IF NOT EXISTS idx_products_approval_status ON public.products(approval_status);

-- 6. Table: public.orders (Split automático: Venta bruta - Comisión FUEL CLUB = Neto vendedor)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT DEFAULT '',
  vendor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  referral_code TEXT,
  fulfillment_mode public.fulfillment_mode NOT NULL DEFAULT 'direct',
  status public.order_status NOT NULL DEFAULT 'pendiente',
  payment_method public.payment_method NOT NULL DEFAULT 'yappy',
  shipping_zone TEXT NOT NULL DEFAULT 'panama-city',
  shipping_address TEXT DEFAULT '',
  subtotal_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
  shipping_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
  platform_fee_rate NUMERIC(5,2) NOT NULL DEFAULT 12.00,
  platform_fee_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
  vendor_net_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_vendor_id ON public.orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_orders_referral_code ON public.orders(referral_code);

-- 7. Table: public.order_items
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  variant_label TEXT DEFAULT '',
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_usd NUMERIC(10,2) NOT NULL CHECK (unit_price_usd >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Table: public.vendor_payouts (Liquidaciones netas pagadas al vendedor)
CREATE TABLE IF NOT EXISTS public.vendor_payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount_usd NUMERIC(10,2) NOT NULL CHECK (amount_usd > 0),
  method TEXT NOT NULL DEFAULT 'yappy',
  reference TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'pagado')),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Table: public.favorites (Cliente)
CREATE TABLE IF NOT EXISTS public.favorites (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

-- ============================================================================
-- 10. Helper Functions & Triggers
-- ============================================================================

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_marketplace_settings_updated_at ON public.marketplace_settings;
CREATE TRIGGER trg_marketplace_settings_updated_at
  BEFORE UPDATE ON public.marketplace_settings
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Helper: verificar si el usuario autenticado es admin (sin recursión RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND is_active = true
  );
$$;

-- Helper: verificar si el usuario autenticado es vendedor activo
CREATE OR REPLACE FUNCTION public.is_vendor()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'vendedor'
      AND is_active = true
  );
$$;

-- Trigger: crear perfil automáticamente al registrarse en auth.users
-- Por seguridad SIEMPRE asigna role = 'cliente' en registros públicos.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, role)
  VALUES (
    NEW.id,
    LOWER(NEW.email),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data ->> 'phone', ''),
    'cliente'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger: bloquear auto-escalamiento de privilegios, comisión o verificación
CREATE OR REPLACE FUNCTION public.prevent_non_admin_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.commission_rate IS DISTINCT FROM OLD.commission_rate
       OR NEW.fulfillment_mode IS DISTINCT FROM OLD.fulfillment_mode
       OR NEW.auto_approve_products IS DISTINCT FROM OLD.auto_approve_products
       OR NEW.is_active IS DISTINCT FROM OLD.is_active THEN
      RAISE EXCEPTION 'Solo un administrador puede modificar rol, comisión, logística, verificación o estado de cuenta.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_non_admin_role_change();

-- Trigger: forzar aprobación en productos de vendedores según su verificación
CREATE OR REPLACE FUNCTION public.enforce_vendor_product_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_auto_approve BOOLEAN;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    NEW.vendor_id = auth.uid();
    SELECT auto_approve_products INTO v_auto_approve
    FROM public.profiles
    WHERE id = auth.uid();

    IF COALESCE(v_auto_approve, false) THEN
      NEW.approval_status = 'aprobado';
    ELSE
      NEW.approval_status = 'pendiente';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_vendor_product_approval ON public.products;
CREATE TRIGGER trg_enforce_vendor_product_approval
  BEFORE INSERT OR UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.enforce_vendor_product_approval();

-- ============================================================================
-- 11. Row Level Security (RLS) Policies
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- --- PROFILES ---
DROP POLICY IF EXISTS "profiles_select_self_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_self_or_admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_self_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_self_or_admin"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_insert_admin_only" ON public.profiles;
CREATE POLICY "profiles_insert_admin_only"
  ON public.profiles FOR INSERT
  WITH CHECK (public.is_admin() OR auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_admin_only" ON public.profiles;
CREATE POLICY "profiles_delete_admin_only"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- --- MARKETPLACE SETTINGS ---
DROP POLICY IF EXISTS "marketplace_settings_read_auth" ON public.marketplace_settings;
CREATE POLICY "marketplace_settings_read_auth"
  ON public.marketplace_settings FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "marketplace_settings_admin_write" ON public.marketplace_settings;
CREATE POLICY "marketplace_settings_admin_write"
  ON public.marketplace_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- --- PRODUCTS ---
DROP POLICY IF EXISTS "products_public_read" ON public.products;
CREATE POLICY "products_public_read"
  ON public.products FOR SELECT
  USING (
    approval_status = 'aprobado'
    OR public.is_admin()
    OR vendor_id = auth.uid()
  );

DROP POLICY IF EXISTS "products_admin_write" ON public.products;
CREATE POLICY "products_admin_write"
  ON public.products FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "products_vendor_insert_own" ON public.products;
CREATE POLICY "products_vendor_insert_own"
  ON public.products FOR INSERT
  WITH CHECK (public.is_vendor() AND vendor_id = auth.uid());

DROP POLICY IF EXISTS "products_vendor_update_own" ON public.products;
CREATE POLICY "products_vendor_update_own"
  ON public.products FOR UPDATE
  USING (public.is_vendor() AND vendor_id = auth.uid())
  WITH CHECK (public.is_vendor() AND vendor_id = auth.uid());

-- --- ORDERS ---
DROP POLICY IF EXISTS "orders_select_by_role" ON public.orders;
CREATE POLICY "orders_select_by_role"
  ON public.orders FOR SELECT
  USING (
    public.is_admin()
    OR customer_id = auth.uid()
    OR vendor_id = auth.uid()
  );

DROP POLICY IF EXISTS "orders_insert_authenticated" ON public.orders;
CREATE POLICY "orders_insert_authenticated"
  ON public.orders FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR customer_id = auth.uid()
  );

DROP POLICY IF EXISTS "orders_update_admin_only" ON public.orders;
CREATE POLICY "orders_update_admin_only"
  ON public.orders FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- --- ORDER ITEMS ---
DROP POLICY IF EXISTS "order_items_select_via_order" ON public.order_items;
CREATE POLICY "order_items_select_via_order"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND (public.is_admin() OR o.customer_id = auth.uid() OR o.vendor_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "order_items_insert_via_order" ON public.order_items;
CREATE POLICY "order_items_insert_via_order"
  ON public.order_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND (public.is_admin() OR o.customer_id = auth.uid())
    )
  );

-- --- VENDOR PAYOUTS ---
DROP POLICY IF EXISTS "payouts_select_vendor_or_admin" ON public.vendor_payouts;
CREATE POLICY "payouts_select_vendor_or_admin"
  ON public.vendor_payouts FOR SELECT
  USING (public.is_admin() OR vendor_id = auth.uid());

DROP POLICY IF EXISTS "payouts_admin_write" ON public.vendor_payouts;
CREATE POLICY "payouts_admin_write"
  ON public.vendor_payouts FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- --- FAVORITES ---
DROP POLICY IF EXISTS "favorites_manage_own" ON public.favorites;
CREATE POLICY "favorites_manage_own"
  ON public.favorites FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
