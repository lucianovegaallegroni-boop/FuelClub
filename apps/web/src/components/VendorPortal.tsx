'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BadgeCheck,
  Briefcase,
  Check,
  Clock,
  Code2,
  Copy,
  DollarSign,
  LogOut,
  Minus,
  Package,
  Percent,
  Plus,
  Truck,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  FULFILLMENT_LABELS,
  formatUsd,
  type MarketplaceSettings,
  type OrderSummary,
  type Product,
  type ProductCategory,
  type UserProfile,
} from '@fuel-club/shared';

interface VendorPortalProps {
  user: UserProfile;
  orders: OrderSummary[];
  initialMyProducts: Product[];
  catalogProducts: Product[];
  marketplaceSettings: MarketplaceSettings;
}

export function VendorPortal({
  user,
  orders,
  initialMyProducts,
  marketplaceSettings,
}: VendorPortalProps) {
  const router = useRouter();
  const [myProducts, setMyProducts] = useState<Product[]>(initialMyProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // New vendor product form
  const [name, setName] = useState('');
  const [brand, setBrand] = useState(user.gymOrBrand || '');
  const [category, setCategory] = useState<ProductCategory>('suplementos');
  const [priceUsd, setPriceUsd] = useState('39.00');
  const [stock, setStock] = useState('15');
  const [servingsLabel, setServingsLabel] = useState('30 SERVINGS · ORIGINAL');
  const [shortDescription, setShortDescription] = useState('');

  const refCode = user.referralCode || 'partner-fuelclub-pty';
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'http://localhost:3000';
  const embedSnippet = `<script src="${origin}/embed/catalog.js" async></script>
<fuel-club-catalog
  category="all"
  theme="dark"
  limit="6"
  ref="${refCode}"
></fuel-club-catalog>`;

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${label} copiado al portapapeles.`);
    } catch {
      notify('No se pudo copiar automáticamente.');
    }
  };

  const kpis = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelado');
    const gross = activeOrders.reduce((acc, o) => acc + o.totalUsd, 0);
    const platformFee = activeOrders.reduce((acc, o) => acc + o.platformFeeUsd, 0);
    const netAvailable = activeOrders
      .filter((o) => o.status === 'entregado')
      .reduce((acc, o) => acc + o.vendorNetUsd, 0);
    const netRetained = activeOrders
      .filter((o) => o.status !== 'entregado')
      .reduce((acc, o) => acc + o.vendorNetUsd, 0);

    return {
      orderCount: activeOrders.length,
      gross,
      platformFee,
      netAvailable,
      netRetained,
      rate: user.commissionRate || marketplaceSettings.defaultCommissionRate,
    };
  }, [orders, user.commissionRate, marketplaceSettings.defaultCommissionRate]);

  const handlePublishProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      const res = await fetch('/api/vendor/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          brand,
          category,
          priceUsd: Number(priceUsd),
          stock: Number(stock),
          servingsLabel,
          shortDescription,
        }),
      });
      const data = (await res.json()) as {
        product?: Product;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.product) {
        setFormError(data.error || 'No se pudo publicar el producto.');
        setSaving(false);
        return;
      }

      setMyProducts((prev) => [data.product!, ...prev]);
      setModalOpen(false);
      setName('');
      setShortDescription('');
      notify(data.message || 'Producto guardado.');
      router.refresh();
    } catch {
      setFormError('Error de conexión al publicar.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStock = async (product: Product, nextStock: number) => {
    const safeStock = Math.max(0, nextStock);
    const res = await fetch(`/api/vendor/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock: safeStock }),
    });
    if (!res.ok) return;
    const data = (await res.json()) as { product?: Product };
    if (data.product) {
      setMyProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product! : p)),
      );
      notify(`Stock de ${product.name} actualizado (${safeStock} uds).`);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.dispatchEvent(new Event('fc-auth-changed'));
    router.push('/login');
    router.refresh();
  };

  const willAutoApprove =
    user.role === 'admin' ||
    user.autoApproveProducts ||
    !marketplaceSettings.requireProductApproval;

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

      {/* Seller Header */}
      <section className="ios-glass relative overflow-hidden rounded-[30px] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-sky-400/18 blur-[90px]"
        />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="ios-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase text-sky-300">
                <Briefcase className="h-3 w-3" />
                VENDEDOR MARKETPLACE · COMISIÓN FC: {kpis.rate}%
              </span>
              {user.autoApproveProducts && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
                  <BadgeCheck className="h-3 w-3" />
                  VERIFICADO
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] text-bone">
                <Truck className="h-3 w-3 text-volt" />
                {FULFILLMENT_LABELS[user.fulfillmentMode || 'both'].short}
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-bone sm:text-4xl">
              {user.fullName}
            </h1>
            <p className="mt-1 text-xs text-ash sm:text-sm">
              Publica tus productos en FUEL CLUB, controla tu inventario y revisa
              tus ventas netas tras la comisión de plataforma ({kpis.rate}%).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user.role === 'admin' && (
              <Link
                href="/admin"
                className="ios-glass-pill rounded-full px-4 py-2.5 text-xs font-bold text-volt hover:border-volt"
              >
                Volver a Admin →
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setModalOpen(true);
              }}
              className="ios-volt-glow inline-flex items-center gap-1.5 rounded-full bg-volt px-4 py-2.5 text-xs font-extrabold text-carbon"
            >
              <Plus className="h-4 w-4" />
              Publicar Producto
            </button>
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

      {/* Marketplace Financial Split KPIs */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: 'Ventas Brutas',
            value: formatUsd(kpis.gross),
            accent: 'text-bone',
            sub: `${kpis.orderCount} pedido(s)`,
            icon: DollarSign,
          },
          {
            label: `Comisión FUEL CLUB (${kpis.rate}%)`,
            value: `-${formatUsd(kpis.platformFee)}`,
            accent: 'text-signal',
            sub: 'Tarifa asignada por Admin',
            icon: Percent,
          },
          {
            label: 'Saldo Neto Disponible',
            value: formatUsd(kpis.netAvailable),
            accent: 'text-volt',
            sub: 'Entregados · Listo para pago',
            icon: Check,
          },
          {
            label: 'Saldo Retenido (Garantía)',
            value: formatUsd(kpis.netRetained),
            accent: 'text-amber-300',
            sub: 'Se libera al entregar pedido',
            icon: Clock,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="ios-glass rounded-[24px] p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-wider text-ash">
                  {kpi.label}
                </p>
                <Icon className="h-4 w-4 text-ash" />
              </div>
              <p className={`mt-2 font-mono text-2xl font-extrabold ${kpi.accent}`}>
                {kpi.value}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-ash">{kpi.sub}</p>
            </div>
          );
        })}
      </section>

      {/* My Marketplace Products */}
      <section className="ios-glass rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-bone">
              Mis Productos Publicados ({myProducts.length})
            </h2>
            <p className="text-xs text-ash">
              {willAutoApprove
                ? 'Tienes auto-aprobación activa: tus productos aparecen al instante en la tienda.'
                : 'Los productos nuevos pasan por revisión de autenticidad del Admin antes de mostrarse al público.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="ios-volt-glow inline-flex items-center gap-1.5 self-start rounded-full bg-volt px-4 py-2 text-xs font-extrabold text-carbon"
          >
            <Plus className="h-3.5 w-3.5" />
            Nuevo Producto
          </button>
        </div>

        {myProducts.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-black/30 p-7 text-center">
            <Package className="mx-auto h-8 w-8 text-ash" />
            <p className="mt-2 font-display text-sm font-bold text-bone">
              Todavía no has publicado productos propios
            </p>
            <p className="mt-1 text-xs text-ash">
              Sube tu primer suplemento o accesorio fitness. Por cada venta, FUEL
              CLUB descuenta {kpis.rate}% y recibes el {(100 - kpis.rate).toFixed(1)}%
              neto.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="ios-volt-glow mt-4 inline-flex items-center gap-1.5 rounded-full bg-volt px-4 py-2 text-xs font-extrabold text-carbon"
            >
              <Plus className="h-3.5 w-3.5" />
              Publicar mi primer producto
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {myProducts.map((product) => {
              const feePerUnit = (product.priceUsd * kpis.rate) / 100;
              const netPerUnit = product.priceUsd - feePerUnit;
              return (
                <article
                  key={product.id}
                  className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/35 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-14 w-14 shrink-0 rounded-xl border border-white/10 object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            product.approvalStatus === 'aprobado'
                              ? 'bg-emerald-400/15 text-emerald-300'
                              : product.approvalStatus === 'rechazado'
                                ? 'bg-signal/20 text-signal'
                                : 'bg-amber-400/20 text-amber-300'
                          }`}
                        >
                          {product.approvalStatus || 'aprobado'}
                        </span>
                        <span className="font-mono text-[10px] text-ash">
                          {CATEGORY_LABELS[product.category]} · {product.sku}
                        </span>
                      </div>
                      <h3 className="mt-0.5 truncate font-display text-sm font-bold text-bone">
                        {product.name}
                      </h3>
                      <p className="font-mono text-[11px] text-ash">
                        Precio: <strong className="text-bone">{formatUsd(product.priceUsd)}</strong>{' '}
                        · Comisión FC ({kpis.rate}%):{' '}
                        <span className="text-signal">-{formatUsd(feePerUnit)}</span> ·{' '}
                        Recibes:{' '}
                        <strong className="text-volt">{formatUsd(netPerUnit)}</strong>
                      </p>
                    </div>
                  </div>

                  {/* Vendor can adjust ONLY their own product stock */}
                  <div className="flex items-center gap-1 rounded-full border border-white/12 bg-black/45 px-2 py-1 self-start sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleUpdateStock(product, product.stock - 1)}
                      className="rounded-full p-1 text-ash hover:bg-white/10 hover:text-bone"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-14 text-center font-mono text-[11px] font-bold text-bone">
                      {product.stock} uds
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUpdateStock(product, product.stock + 1)}
                      className="rounded-full p-1 text-ash hover:bg-white/10 hover:text-bone"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Sales & Commission Split History */}
      <section className="ios-glass rounded-[28px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-bone">
              Mis Ventas y Desglose de Comisión
            </h2>
            <p className="text-xs text-ash">
              Detalle de cada pedido: venta bruta, comisión retenida por FUEL CLUB y
              tu saldo neto.
            </p>
          </div>
          <span className="font-mono text-xs text-ash">
            {orders.length} pedido(s)
          </span>
        </div>

        {orders.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-6 text-center text-xs text-ash">
            Aún no registras ventas en el marketplace.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/35 p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-bone">
                      {order.orderNumber}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        order.status === 'entregado'
                          ? 'bg-emerald-400/15 text-emerald-300'
                          : 'bg-amber-400/15 text-amber-300'
                      }`}
                    >
                      {order.status === 'entregado'
                        ? 'ENTREGADO · DISPONIBLE'
                        : `${order.status.replace('_', ' ')} · RETENIDO`}
                    </span>
                    {order.fulfillmentMode && (
                      <span className="rounded-full bg-white/8 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                        {FULFILLMENT_LABELS[order.fulfillmentMode].short}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-medium text-bone">
                    {order.itemsSummary}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-ash">
                    Cliente: {order.customerName} · {order.shippingZone}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-3">
                  <div className="rounded-xl bg-white/[0.04] px-3 py-1.5">
                    <p className="font-mono text-[9px] text-ash">BRUTO</p>
                    <p className="font-mono text-xs font-bold text-bone">
                      {formatUsd(order.totalUsd)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-signal/10 px-3 py-1.5">
                    <p className="font-mono text-[9px] text-signal">
                      COMISIÓN ({order.platformFeeRate}%)
                    </p>
                    <p className="font-mono text-xs font-bold text-signal">
                      -{formatUsd(order.platformFeeUsd)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-volt/30 bg-volt/10 px-3 py-1.5">
                    <p className="font-mono text-[9px] text-volt">TU NETO</p>
                    <p className="font-mono text-xs font-extrabold text-volt">
                      {formatUsd(order.vendorNetUsd)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Logistics & Embed Widget Box */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="ios-glass rounded-[28px] p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-volt" />
            <h2 className="font-display text-base font-bold text-bone">
              Tu Modalidad Logística Activa
            </h2>
          </div>
          <p className="mt-2 font-display text-sm font-bold text-volt">
            {FULFILLMENT_LABELS[user.fulfillmentMode || 'both'].label}
          </p>
          <p className="mt-1 text-xs text-ash">
            {FULFILLMENT_LABELS[user.fulfillmentMode || 'both'].description}
          </p>
          <div className="mt-4 space-y-1.5 rounded-2xl border border-white/10 bg-black/35 p-3 font-mono text-[10px] text-ash">
            <p>
              • Despacho directo global:{' '}
              <strong className="text-bone">
                {marketplaceSettings.allowDirectShipping ? 'HABILITADO' : 'PAUSADO'}
              </strong>
            </p>
            <p>
              • Hub FUEL CLUB global:{' '}
              <strong className="text-bone">
                {marketplaceSettings.allowHubFulfillment ? 'HABILITADO' : 'PAUSADO'}
              </strong>
            </p>
          </div>
        </div>

        <div className="ios-glass rounded-[28px] p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-sky-300" />
              <h2 className="font-display text-base font-bold text-bone">
                Widget Embebible para tu Web / Gym
              </h2>
            </div>
            <button
              type="button"
              onClick={() => copyText(embedSnippet, 'Código embebible')}
              className="ios-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] font-bold text-volt hover:border-volt"
            >
              <Copy className="h-3 w-3" />
              Copiar HTML
            </button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-2xl border border-white/10 bg-black/55 p-3.5 font-mono text-[11px] leading-relaxed text-bone">
            {embedSnippet}
          </pre>
        </div>
      </section>

      {/* Publish New Product Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="ios-glass-strong relative w-full max-w-lg rounded-[30px] p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-volt">
                    MARKETPLACE FUEL CLUB · COMISIÓN {kpis.rate}%
                  </p>
                  <h2 className="font-display text-xl font-bold text-bone">
                    Publicar producto
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-ash hover:text-bone"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handlePublishProduct} className="mt-5 space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Nombre del producto *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Creatina Pure 500g"
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-black/45 px-3 text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Marca *
                    </label>
                    <input
                      type="text"
                      required
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="Ej. Optimum Nutrition"
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-black/45 px-3 text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Categoría
                    </label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as ProductCategory)
                      }
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-black/60 px-2.5 text-xs text-bone focus:border-volt focus:outline-none"
                    >
                      <option value="suplementos">Suplementos</option>
                      <option value="accesorios">Accesorios</option>
                      <option value="combos">Combos</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Precio USD *
                    </label>
                    <input
                      type="number"
                      step="0.50"
                      min="1"
                      required
                      value={priceUsd}
                      onChange={(e) => setPriceUsd(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-black/45 px-3 font-mono text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Stock inicial
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-black/45 px-3 font-mono text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                </div>

                {/* Live commission calculator preview */}
                {Number(priceUsd) > 0 && (
                  <div className="flex items-center justify-between rounded-2xl border border-volt/25 bg-volt/10 px-3.5 py-2.5 font-mono text-[11px]">
                    <span className="text-ash">
                      Comisión FUEL CLUB ({kpis.rate}%):{' '}
                      <strong className="text-signal">
                        -{formatUsd((Number(priceUsd) * kpis.rate) / 100)}
                      </strong>
                    </span>
                    <span className="text-volt">
                      Recibes:{' '}
                      <strong>
                        {formatUsd(
                          Number(priceUsd) - (Number(priceUsd) * kpis.rate) / 100,
                        )}
                      </strong>
                    </span>
                  </div>
                )}

                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Etiqueta técnica
                  </label>
                  <input
                    type="text"
                    value={servingsLabel}
                    onChange={(e) => setServingsLabel(e.target.value)}
                    placeholder="30 SERVINGS · 5G PURE"
                    className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-black/45 px-3 font-mono text-xs text-bone focus:border-volt focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Descripción corta *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="Qué es y para qué sirve en 1-2 líneas..."
                    className="mt-1 w-full rounded-xl border border-white/12 bg-black/45 p-3 text-sm text-bone focus:border-volt focus:outline-none"
                  />
                </div>

                {formError && (
                  <div className="rounded-xl border border-signal/40 bg-signal/15 px-3 py-2 text-xs text-bone">
                    {formError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="ios-glass-pill rounded-full px-4 py-2 text-xs font-bold text-ash hover:text-bone"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="ios-volt-glow inline-flex items-center gap-1.5 rounded-full bg-volt px-5 py-2 text-xs font-extrabold text-carbon disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {saving
                      ? 'Publicando...'
                      : willAutoApprove
                        ? 'Publicar ahora'
                        : 'Enviar a aprobación'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
