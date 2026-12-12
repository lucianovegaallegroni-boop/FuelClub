'use client';

import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Check,
  Clock,
  DollarSign,
  Percent,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  FULFILLMENT_LABELS,
  formatUsd,
  type FulfillmentMode,
  type MarketplaceSettings,
  type OrderSummary,
  type Product,
  type UserProfile,
} from '@fuel-club/shared';

interface AdminMarketplacePanelProps {
  initialSettings: MarketplaceSettings;
  initialUsers: UserProfile[];
  initialOrders: OrderSummary[];
  initialProducts: Product[];
  onNotify: (msg: string) => void;
  onProductsChanged: (products: Product[]) => void;
  onUsersChanged: (users: UserProfile[]) => void;
}

export function AdminMarketplacePanel({
  initialSettings,
  initialUsers,
  initialOrders,
  initialProducts,
  onNotify,
  onProductsChanged,
  onUsersChanged,
}: AdminMarketplacePanelProps) {
  const [settings, setSettings] = useState<MarketplaceSettings>(initialSettings);
  const [users, setUsers] = useState<UserProfile[]>(initialUsers);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [savingSettings, setSavingSettings] = useState(false);

  // Per-vendor editable drafts (commissionRate, fulfillmentMode, autoApproveProducts)
  const vendors = useMemo(
    () => users.filter((u) => u.role === 'vendedor'),
    [users],
  );

  const [vendorDrafts, setVendorDrafts] = useState<
    Record<
      string,
      {
        commissionRate: string;
        fulfillmentMode: FulfillmentMode;
        autoApproveProducts: boolean;
      }
    >
  >(() => {
    const map: Record<
      string,
      {
        commissionRate: string;
        fulfillmentMode: FulfillmentMode;
        autoApproveProducts: boolean;
      }
    > = {};
    for (const u of initialUsers) {
      if (u.role === 'vendedor') {
        map[u.id] = {
          commissionRate: String(u.commissionRate ?? 12),
          fulfillmentMode: u.fulfillmentMode || 'both',
          autoApproveProducts: Boolean(u.autoApproveProducts),
        };
      }
    }
    return map;
  });

  const [savingVendorId, setSavingVendorId] = useState<string | null>(null);

  // Live financial summary recalculated from current editable rates
  const vendorStatsMap = useMemo(() => {
    const map: Record<
      string,
      {
        gross: number;
        platformFee: number;
        netAvailable: number;
        netRetained: number;
        orderCount: number;
      }
    > = {};

    for (const v of vendors) {
      map[v.id] = {
        gross: 0,
        platformFee: 0,
        netAvailable: 0,
        netRetained: 0,
        orderCount: 0,
      };
    }

    for (const order of initialOrders) {
      if (!order.vendorId || !map[order.vendorId] || order.status === 'cancelado') {
        continue;
      }
      const vendor = vendors.find((v) => v.id === order.vendorId);
      const rate = vendor ? vendor.commissionRate : order.platformFeeRate;
      const fee = Number(((order.totalUsd * rate) / 100).toFixed(2));
      const net = Number((order.totalUsd - fee).toFixed(2));

      map[order.vendorId].gross += order.totalUsd;
      map[order.vendorId].platformFee += fee;
      map[order.vendorId].orderCount += 1;
      if (order.status === 'entregado') {
        map[order.vendorId].netAvailable += net;
      } else {
        map[order.vendorId].netRetained += net;
      }
    }

    return map;
  }, [vendors, initialOrders]);

  const globalTotals = useMemo(() => {
    let gross = 0;
    let platformFee = 0;
    let available = 0;
    let retained = 0;
    for (const s of Object.values(vendorStatsMap)) {
      gross += s.gross;
      platformFee += s.platformFee;
      available += s.netAvailable;
      retained += s.netRetained;
    }
    return { gross, platformFee, available, retained };
  }, [vendorStatsMap]);

  const vendorProducts = useMemo(
    () => products.filter((p) => Boolean(p.vendorId)),
    [products],
  );
  const pendingProducts = useMemo(
    () => vendorProducts.filter((p) => p.approvalStatus === 'pendiente'),
    [vendorProducts],
  );

  const handleSaveGlobalSettings = async (patch: Partial<MarketplaceSettings>) => {
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/marketplace', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as {
        settings?: MarketplaceSettings;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        onNotify(data.error || 'No se pudo guardar la configuración.');
        return;
      }
      setSettings(data.settings);
      onNotify('Configuración del Marketplace actualizada.');
    } catch {
      onNotify('Error de conexión al guardar configuración.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveVendor = async (vendorId: string) => {
    const draft = vendorDrafts[vendorId];
    if (!draft) return;
    const rate = Number(draft.commissionRate);
    if (!Number.isFinite(rate) || rate < 0 || rate > 50) {
      onNotify('La comisión debe estar entre 0% y 50%.');
      return;
    }

    setSavingVendorId(vendorId);
    try {
      const res = await fetch(`/api/admin/users/${vendorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commissionRate: rate,
          fulfillmentMode: draft.fulfillmentMode,
          autoApproveProducts: draft.autoApproveProducts,
        }),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        onNotify(data.error || 'No se pudo actualizar la comisión del vendedor.');
        return;
      }
      const nextUsers = users.map((u) => (u.id === vendorId ? data.user! : u));
      setUsers(nextUsers);
      onUsersChanged(nextUsers);
      onNotify(
        `Comisión (${data.user.commissionRate}%) y logística de ${data.user.fullName} guardadas.`,
      );
    } catch {
      onNotify('Error de conexión.');
    } finally {
      setSavingVendorId(null);
    }
  };

  const handleModerateProduct = async (
    product: Product,
    approvalStatus: 'aprobado' | 'rechazado',
  ) => {
    try {
      const res = await fetch('/api/admin/marketplace', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approveProductId: product.id,
          approvalStatus,
          approvalNotes:
            approvalStatus === 'rechazado'
              ? 'Revisar autenticidad / fotografía del producto.'
              : '',
        }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        onNotify(data.error || 'No se pudo actualizar el estado del producto.');
        return;
      }
      const nextProducts = products.map((p) =>
        p.id === product.id ? data.product! : p,
      );
      setProducts(nextProducts);
      onProductsChanged(nextProducts);
      onNotify(
        approvalStatus === 'aprobado'
          ? `${product.name} aprobado y visible en tienda.`
          : `${product.name} marcado como rechazado.`,
      );
    } catch {
      onNotify('Error de conexión.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Financial KPI Bento */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: 'GMV Ventas Vendedores',
            value: formatUsd(globalTotals.gross),
            accent: 'text-bone',
            sub: `${vendors.length} vendedor(es) activos`,
          },
          {
            label: 'Ingresos FUEL CLUB (Comisiones)',
            value: formatUsd(globalTotals.platformFee),
            accent: 'text-volt',
            sub: 'Cobro por plataforma',
          },
          {
            label: 'Neto Disponible a Liquidar',
            value: formatUsd(globalTotals.available),
            accent: 'text-emerald-300',
            sub: 'Pedidos entregados',
          },
          {
            label: 'Neto Retenido (En garantía)',
            value: formatUsd(globalTotals.retained),
            accent: 'text-amber-300',
            sub: 'Pagados / En camino',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="ios-glass rounded-[24px] p-4 sm:p-5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-ash">
              {kpi.label}
            </p>
            <p className={`mt-1.5 font-mono text-2xl font-extrabold ${kpi.accent}`}>
              {kpi.value}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-ash">{kpi.sub}</p>
          </div>
        ))}
      </section>

      {/* Global Marketplace Configuration (Logistics & Moderation options) */}
      <section className="ios-glass rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-volt" />
            <div>
              <h2 className="font-display text-lg font-bold text-bone">
                Configuración Global del Marketplace
              </h2>
              <p className="text-xs text-ash">
                Habilita las modalidades logísticas y reglas de moderación disponibles
                para los vendedores.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/12 bg-black/45 px-3 py-1.5">
            <span className="font-mono text-[10px] uppercase text-ash">
              Comisión base:
            </span>
            <input
              type="number"
              min={0}
              max={50}
              step="0.5"
              value={settings.defaultCommissionRate}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  defaultCommissionRate: Number(e.target.value),
                }))
              }
              className="w-14 rounded-lg bg-white/10 px-2 py-0.5 text-center font-mono text-xs font-bold text-volt focus:outline-none"
            />
            <span className="font-mono text-xs text-volt">%</span>
            <button
              type="button"
              disabled={savingSettings}
              onClick={() =>
                handleSaveGlobalSettings({
                  defaultCommissionRate: settings.defaultCommissionRate,
                })
              }
              className="rounded-full bg-volt px-2.5 py-1 font-mono text-[10px] font-extrabold text-carbon"
            >
              Guardar
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {/* Option 1: Despacho Directo */}
          <button
            type="button"
            disabled={savingSettings}
            onClick={() =>
              handleSaveGlobalSettings({
                allowDirectShipping: !settings.allowDirectShipping,
              })
            }
            className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
              settings.allowDirectShipping
                ? 'border-volt/45 bg-volt/10'
                : 'border-white/10 bg-black/35 opacity-75'
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-volt">
                <Truck className="h-3.5 w-3.5" />
                Opción Logística A
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                  settings.allowDirectShipping
                    ? 'bg-volt text-carbon'
                    : 'bg-white/10 text-ash'
                }`}
              >
                {settings.allowDirectShipping ? 'ACTIVA' : 'INACTIVA'}
              </span>
            </div>
            <p className="mt-2 font-display text-sm font-bold text-bone">
              Despacho directo por vendedor
            </p>
            <p className="mt-1 text-xs text-ash">
              El vendedor envía directo al cliente con motorizado o Uno Express /
              Fletes Chavale.
            </p>
          </button>

          {/* Option 2: Hub Fulfillment */}
          <button
            type="button"
            disabled={savingSettings}
            onClick={() =>
              handleSaveGlobalSettings({
                allowHubFulfillment: !settings.allowHubFulfillment,
              })
            }
            className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
              settings.allowHubFulfillment
                ? 'border-sky-400/45 bg-sky-400/10'
                : 'border-white/10 bg-black/35 opacity-75'
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-sky-300">
                <Briefcase className="h-3.5 w-3.5" />
                Opción Logística B
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                  settings.allowHubFulfillment
                    ? 'bg-sky-400 text-carbon'
                    : 'bg-white/10 text-ash'
                }`}
              >
                {settings.allowHubFulfillment ? 'ACTIVA' : 'INACTIVA'}
              </span>
            </div>
            <p className="mt-2 font-display text-sm font-bold text-bone">
              Fulfillment en Hub FUEL CLUB
            </p>
            <p className="mt-1 text-xs text-ash">
              Stock custodiado en San Francisco, PTY; FUEL CLUB empaca y realiza la
              entrega.
            </p>
          </button>

          {/* Moderation Rule */}
          <button
            type="button"
            disabled={savingSettings}
            onClick={() =>
              handleSaveGlobalSettings({
                requireProductApproval: !settings.requireProductApproval,
              })
            }
            className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
              settings.requireProductApproval
                ? 'border-emerald-400/45 bg-emerald-400/10'
                : 'border-white/10 bg-black/35 opacity-75'
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Control de Autenticidad
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                  settings.requireProductApproval
                    ? 'bg-emerald-400 text-carbon'
                    : 'bg-white/10 text-ash'
                }`}
              >
                {settings.requireProductApproval ? 'APROBACIÓN PREVIA' : 'DIRECTA'}
              </span>
            </div>
            <p className="mt-2 font-display text-sm font-bold text-bone">
              Moderación de productos nuevos
            </p>
            <p className="mt-1 text-xs text-ash">
              {settings.requireProductApproval
                ? 'Todo producto nuevo de vendedor requiere aprobación del Admin (salvo verificados).'
                : 'Los vendedores publican directo sin cola de revisión previa.'}
            </p>
          </button>
        </div>
      </section>

      {/* Per-Vendor Editable Commission & Logistics View */}
      <section className="ios-glass rounded-[28px] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Percent className="h-5 w-5 text-volt" />
          <div>
            <h2 className="font-display text-lg font-bold text-bone">
              Comisiones Editables &amp; Logística por Vendedor
            </h2>
            <p className="text-xs text-ash">
              Define individualmente qué porcentaje cobra FUEL CLUB a cada vendedor,
              su modalidad logística y si tiene publicación auto-aprobada.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3.5">
          {vendors.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-black/35 p-6 text-center text-xs text-ash">
              No hay vendedores registrados aún. Crea uno en la pestaña Usuarios &amp;
              Roles.
            </p>
          ) : (
            vendors.map((vendor) => {
              const draft = vendorDrafts[vendor.id] || {
                commissionRate: String(vendor.commissionRate ?? 12),
                fulfillmentMode: vendor.fulfillmentMode || 'both',
                autoApproveProducts: Boolean(vendor.autoApproveProducts),
              };
              const stats = vendorStatsMap[vendor.id] || {
                gross: 0,
                platformFee: 0,
                netAvailable: 0,
                netRetained: 0,
                orderCount: 0,
              };

              return (
                <article
                  key={vendor.id}
                  className="rounded-[24px] border border-white/10 bg-black/40 p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-bone">
                          {vendor.fullName}
                        </span>
                        {vendor.autoApproveProducts && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                            <BadgeCheck className="h-3 w-3" />
                            VERIFICADO
                          </span>
                        )}
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-sky-300">
                          {FULFILLMENT_LABELS[vendor.fulfillmentMode || 'both'].short}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-ash">
                        {vendor.email} · {vendor.gymOrBrand || 'Vendedor Marketplace'} ·{' '}
                        {stats.orderCount} pedido(s)
                      </p>
                    </div>

                    {/* Editable Controls */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      {/* Editable Commission % */}
                      <label className="flex items-center gap-1.5 rounded-2xl border border-volt/30 bg-volt/10 px-3 py-1.5">
                        <span className="font-mono text-[10px] font-bold uppercase text-volt">
                          Comisión FC:
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={50}
                          step="0.5"
                          value={draft.commissionRate}
                          onChange={(e) =>
                            setVendorDrafts((prev) => ({
                              ...prev,
                              [vendor.id]: {
                                ...draft,
                                commissionRate: e.target.value,
                              },
                            }))
                          }
                          className="w-16 rounded-lg bg-black/60 px-2 py-1 text-center font-mono text-xs font-extrabold text-volt focus:outline-none"
                        />
                        <span className="font-mono text-xs font-bold text-volt">%</span>
                      </label>

                      {/* Logistics selector */}
                      <select
                        aria-label={`Logística de ${vendor.fullName}`}
                        value={draft.fulfillmentMode}
                        onChange={(e) =>
                          setVendorDrafts((prev) => ({
                            ...prev,
                            [vendor.id]: {
                              ...draft,
                              fulfillmentMode: e.target.value as FulfillmentMode,
                            },
                          }))
                        }
                        className="h-10 rounded-2xl border border-white/15 bg-black/60 px-3 font-mono text-xs font-bold text-bone focus:border-volt focus:outline-none"
                      >
                        <option value="both">Logística: Ambas opciones</option>
                        <option value="direct">Logística: Directo vendedor</option>
                        <option value="fulfillment">Logística: Hub FUEL CLUB</option>
                      </select>

                      {/* Auto-approve toggle */}
                      <button
                        type="button"
                        onClick={() =>
                          setVendorDrafts((prev) => ({
                            ...prev,
                            [vendor.id]: {
                              ...draft,
                              autoApproveProducts: !draft.autoApproveProducts,
                            },
                          }))
                        }
                        className={`h-10 rounded-2xl border px-3 font-mono text-[11px] font-bold transition-colors ${
                          draft.autoApproveProducts
                            ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-300'
                            : 'border-white/12 bg-black/50 text-ash hover:text-bone'
                        }`}
                      >
                        {draft.autoApproveProducts
                          ? 'Auto-aprobar: SÍ'
                          : 'Moderación: SÍ'}
                      </button>

                      {/* Save Button */}
                      <button
                        type="button"
                        disabled={savingVendorId === vendor.id}
                        onClick={() => handleSaveVendor(vendor.id)}
                        className="ios-volt-glow inline-flex h-10 items-center gap-1.5 rounded-full bg-volt px-4 text-xs font-extrabold text-carbon disabled:opacity-60"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {savingVendorId === vendor.id ? 'Guardando...' : 'Aplicar'}
                      </button>
                    </div>
                  </div>

                  {/* Per-vendor live split breakdown */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3.5 sm:grid-cols-4">
                    <div className="rounded-xl bg-white/[0.03] px-3 py-2">
                      <p className="font-mono text-[10px] text-ash">VENTA BRUTA</p>
                      <p className="font-mono text-sm font-bold text-bone">
                        {formatUsd(stats.gross)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-volt/10 px-3 py-2">
                      <p className="font-mono text-[10px] text-volt">
                        COMISIÓN FUEL CLUB ({vendor.commissionRate}%)
                      </p>
                      <p className="font-mono text-sm font-extrabold text-volt">
                        +{formatUsd(stats.platformFee)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-emerald-400/10 px-3 py-2">
                      <p className="font-mono text-[10px] text-emerald-300">
                        NETO DISPONIBLE
                      </p>
                      <p className="font-mono text-sm font-bold text-emerald-300">
                        {formatUsd(stats.netAvailable)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-amber-400/10 px-3 py-2">
                      <p className="font-mono text-[10px] text-amber-300">
                        RETENIDO (EN TRÁNSITO)
                      </p>
                      <p className="font-mono text-sm font-bold text-amber-300">
                        {formatUsd(stats.netRetained)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Product Moderation Queue */}
      <section className="ios-glass rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="font-display text-lg font-bold text-bone">
                Cola de Aprobación de Productos ({pendingProducts.length} pendientes)
              </h2>
              <p className="text-xs text-ash">
                Aprueba o rechaza productos enviados por vendedores antes de que
                aparezcan en la tienda pública.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] text-ash">
            <DollarSign className="h-3 w-3 text-volt" />
            {vendorProducts.length} producto(s) de vendedores en total
          </span>
        </div>

        {vendorProducts.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-white/10 bg-black/35 p-6 text-center text-xs text-ash">
            Aún no hay productos subidos por vendedores. Cuando un vendedor publique
            un producto desde <code>/vendedor</code>, aparecerá aquí para tu revisión.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {vendorProducts.map((product) => (
              <article
                key={product.id}
                className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/35 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-14 w-14 shrink-0 rounded-xl border border-white/10 object-cover"
                  />
                  <div>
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
                      <span className="font-mono text-[10px] text-sky-300">
                        VENDEDOR: {product.vendorName || product.vendorId}
                      </span>
                    </div>
                    <h3 className="mt-0.5 font-display text-sm font-bold text-bone">
                      {product.name} · {formatUsd(product.priceUsd)}
                    </h3>
                    <p className="text-xs text-ash">{product.shortDescription}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {product.approvalStatus !== 'aprobado' && (
                    <button
                      type="button"
                      onClick={() => handleModerateProduct(product, 'aprobado')}
                      className="ios-volt-glow inline-flex items-center gap-1 rounded-full bg-volt px-3.5 py-1.5 text-xs font-extrabold text-carbon"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Aprobar
                    </button>
                  )}
                  {product.approvalStatus !== 'rechazado' && (
                    <button
                      type="button"
                      onClick={() => handleModerateProduct(product, 'rechazado')}
                      className="ios-glass-pill inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold text-signal hover:border-signal"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Rechazar
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
