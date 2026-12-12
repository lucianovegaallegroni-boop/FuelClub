'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Heart,
  LogOut,
  MapPin,
  Package,
  Save,
  ShoppingBag,
  Sparkles,
  Target,
  Truck,
  User,
} from 'lucide-react';
import {
  GOAL_LABELS,
  formatUsd,
  type FitnessGoal,
  type OrderSummary,
  type Product,
  type UserProfile,
} from '@fuel-club/shared';
import { useStore } from '@/context/StoreContext';

interface ClientPortalProps {
  initialUser: UserProfile;
  orders: OrderSummary[];
  products: Product[];
}

const GOALS = Object.keys(GOAL_LABELS) as FitnessGoal[];

const ORDER_STATUS_STYLE: Record<OrderSummary['status'], string> = {
  pendiente: 'bg-amber-400/15 text-amber-300',
  pagado: 'bg-sky-400/15 text-sky-300',
  en_camino: 'bg-volt/15 text-volt',
  entregado: 'bg-emerald-400/15 text-emerald-300',
  cancelado: 'bg-signal/15 text-signal',
};

export function ClientPortal({
  initialUser,
  orders,
  products,
}: ClientPortalProps) {
  const router = useRouter();
  const { addToCart } = useStore();
  const [user, setUser] = useState<UserProfile>(initialUser);
  const [fullName, setFullName] = useState(initialUser.fullName);
  const [phone, setPhone] = useState(initialUser.phone);
  const [city, setCity] = useState(initialUser.city);
  const [shippingAddress, setShippingAddress] = useState(
    initialUser.shippingAddress,
  );
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal>(
    initialUser.fitnessGoal,
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>([
    'fc-001',
    'fc-003',
    'fc-007',
  ]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const recommendedProducts = useMemo(() => {
    return products.filter((p) => p.goals.includes(fitnessGoal)).slice(0, 6);
  }, [products, fitnessGoal]);

  const favoriteProducts = useMemo(() => {
    return products.filter((p) => favoriteIds.includes(p.id));
  }, [products, favoriteIds]);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          city,
          shippingAddress,
          fitnessGoal,
        }),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        notify(data.error || 'No se pudo actualizar tu perfil.');
        setSaving(false);
        return;
      }
      setUser(data.user);
      notify('Perfil y objetivo fitness actualizados.');
      router.refresh();
    } catch {
      notify('Error de conexión al guardar.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.dispatchEvent(new Event('fc-auth-changed'));
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-3 py-6 sm:px-6 sm:py-8">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.94 }}
            className="ios-glass-strong fixed left-1/2 top-20 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-bone"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-volt text-carbon">
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Client Hero Header */}
      <section className="ios-glass relative overflow-hidden rounded-[30px] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-volt/16 blur-[85px]"
        />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="ios-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase text-volt">
                <User className="h-3 w-3" />
                ÁREA CLIENTE · {user.email}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-bone">
                META: {GOAL_LABELS[fitnessGoal].label}
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-bone sm:text-4xl">
              Hola, {user.fullName}
            </h1>
            <p className="mt-1 text-xs text-ash sm:text-sm">
              Gestiona tu objetivo fitness, tus datos de envío en Panamá,
              favoritos y seguimiento de pedidos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user.role === 'admin' && (
              <Link
                href="/admin"
                className="ios-glass-pill rounded-full px-4 py-2.5 text-xs font-bold text-volt hover:border-volt"
              >
                Ir a Admin →
              </Link>
            )}
            {user.role === 'vendedor' && (
              <Link
                href="/vendedor"
                className="ios-glass-pill rounded-full px-4 py-2.5 text-xs font-bold text-volt hover:border-volt"
              >
                Portal Vendedor →
              </Link>
            )}
            <Link
              href="/catalogo"
              className="ios-volt-glow inline-flex items-center gap-1.5 rounded-full bg-volt px-4 py-2.5 text-xs font-extrabold text-carbon"
            >
              <ShoppingBag className="h-4 w-4" />
              Explorar tienda
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="ios-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 font-mono text-[11px] font-bold text-ash hover:border-signal/60 hover:text-signal"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>
      </section>

      {/* Main 2-column Bento: Profile & Orders */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editable Profile + Fitness Goal */}
        <section className="ios-glass rounded-[28px] p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-volt" />
            <h2 className="font-display text-lg font-bold text-bone">
              Mi Perfil y Envío en Panamá
            </h2>
          </div>
          <p className="mt-1 text-xs text-ash">
            Ajusta tu meta fitness para personalizar tus recomendaciones.
          </p>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
                Objetivo principal
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {GOALS.map((goal) => {
                  const active = fitnessGoal === goal;
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => setFitnessGoal(goal)}
                      className={`rounded-full px-3 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                        active
                          ? 'bg-volt text-carbon'
                          : 'border border-white/10 bg-black/40 text-ash hover:text-bone'
                      }`}
                    >
                      {GOAL_LABELS[goal].short}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-ash">
                {GOAL_LABELS[fitnessGoal].description}
              </p>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
                Nombre completo
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 text-sm text-bone focus:border-volt focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
                  WhatsApp / Yappy
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+507 6000-0000"
                  className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 text-sm text-bone focus:border-volt focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
                  Ciudad / Provincia
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ciudad de Panamá"
                  className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 text-sm text-bone focus:border-volt focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
                Dirección de entrega
              </label>
              <div className="relative mt-1">
                <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ash" />
                <textarea
                  rows={2}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Barrio, PH o referencia en Panamá"
                  className="w-full rounded-2xl border border-white/12 bg-black/45 py-2.5 pl-10 pr-3.5 text-sm text-bone placeholder:text-ash focus:border-volt focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="ios-volt-glow inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-volt text-xs font-extrabold text-carbon disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Guardando...' : 'Guardar preferencias'}
            </button>
          </form>
        </section>

        {/* Order History */}
        <section className="ios-glass rounded-[28px] p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-volt" />
              <h2 className="font-display text-lg font-bold text-bone">
                Mis Pedidos y Envíos
              </h2>
            </div>
            <span className="font-mono text-xs text-ash">
              {orders.length} pedido(s)
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-8 text-center">
              <Package className="mx-auto h-8 w-8 text-ash" />
              <p className="mt-2 font-display text-base font-bold text-bone">
                Aún no tienes pedidos registrados
              </p>
              <p className="mt-1 text-xs text-ash">
                Explora nuestros combos con envío gratis en Ciudad de Panamá.
              </p>
              <Link
                href="/combos"
                className="ios-volt-glow mt-4 inline-flex items-center gap-1.5 rounded-full bg-volt px-4 py-2 text-xs font-extrabold text-carbon"
              >
                Ver Combos →
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-2xl border border-white/10 bg-black/35 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-bone">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${ORDER_STATUS_STYLE[order.status]}`}
                      >
                        {order.status.replace('_', ' ')}
                      </span>
                    </div>
                    <span className="font-mono text-sm font-extrabold text-volt">
                      {formatUsd(order.totalUsd)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-bone">
                    {order.itemsSummary}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] text-ash">
                    <span>ENVÍO: {order.shippingZone}</span>
                    <span>PAGO: {order.paymentMethod.toUpperCase()}</span>
                    <span>
                      FECHA: {new Date(order.createdAt).toLocaleDateString('es-PA')}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Favorites Mini-Shelf */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-signal" />
              <h3 className="font-display text-sm font-bold text-bone">
                Tus Favoritos ({favoriteProducts.length})
              </h3>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {favoriteProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-black/35 p-2.5"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/producto/${product.slug}`}
                      className="block truncate text-xs font-bold text-bone hover:text-volt"
                    >
                      {product.name}
                    </Link>
                    <p className="font-mono text-[11px] font-bold text-volt">
                      {formatUsd(product.priceUsd)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Personalized Recommendations for Goal */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-volt">
              <Sparkles className="h-3.5 w-3.5" />
              CURADO PARA TU META: {GOAL_LABELS[fitnessGoal].label}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-bone">
              Recomendados para ti
            </h2>
          </div>
          <Link
            href={`/catalogo?goal=${fitnessGoal}`}
            className="font-mono text-xs font-bold text-volt hover:underline"
          >
            Ver todos los de {GOAL_LABELS[fitnessGoal].short} →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recommendedProducts.map((product) => {
            const isFav = favoriteIds.includes(product.id);
            return (
              <article
                key={product.id}
                className="ios-glass group flex flex-col overflow-hidden rounded-[26px] p-3.5"
              >
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/50">
                  <Link href={`/producto/${product.slug}`}>
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="aspect-[15/12] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(product.id)}
                    aria-label="Favorito"
                    className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
                      isFav
                        ? 'bg-signal text-bone'
                        : 'bg-black/60 text-ash hover:text-bone'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="mt-3 flex flex-1 flex-col px-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ash">
                    {product.brand}
                  </span>
                  <Link
                    href={`/producto/${product.slug}`}
                    className="mt-0.5 font-display text-base font-bold text-bone group-hover:text-volt"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-xs text-ash">
                    {product.shortDescription}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="font-mono text-base font-extrabold text-bone">
                      {formatUsd(product.priceUsd)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(
                          product,
                          product.variants[0]?.label || 'Estándar',
                          1,
                        );
                        notify(`${product.name} agregado al carrito.`);
                      }}
                      className="rounded-full bg-volt px-3.5 py-1.5 text-xs font-extrabold text-carbon hover:brightness-105"
                    >
                      + Carrito
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
