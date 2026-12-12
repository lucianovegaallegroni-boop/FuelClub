'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ExternalLink,
  Flame,
  LogOut,
  Minus,
  Package,
  Pencil,
  Percent,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  GOAL_LABELS,
  formatUsd,
  type FitnessGoal,
  type MarketplaceSettings,
  type OrderSummary,
  type Product,
  type ProductCategory,
  type UserProfile,
  type VisualStyle,
} from '@fuel-club/shared';
import { AdminMarketplacePanel } from './AdminMarketplacePanel';
import { AdminUsersPanel } from './AdminUsersPanel';

interface AdminDashboardProps {
  initialProducts: Product[];
  initialUsers: UserProfile[];
  initialOrders: OrderSummary[];
  initialMarketplaceSettings: MarketplaceSettings;
  adminEmail: string;
  currentUserId: string;
}

type AdminSection = 'catalog' | 'marketplace' | 'users';

type AdminTab = 'all' | ProductCategory;

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: 'all', label: 'Todo' },
  { id: 'suplementos', label: 'Suplementos' },
  { id: 'accesorios', label: 'Accesorios' },
  { id: 'combos', label: 'Combos' },
];

const GOALS = Object.keys(GOAL_LABELS) as FitnessGoal[];

const VISUAL_STYLES: Array<{ id: VisualStyle; label: string }> = [
  { id: 'protein-tub', label: 'Bote Proteína' },
  { id: 'creatine-jar', label: 'Frasco Creatina' },
  { id: 'preworkout-tub', label: 'Pre-entreno' },
  { id: 'electrolytes-tub', label: 'Electrolitos' },
  { id: 'capsules-bottle', label: 'Cápsulas' },
  { id: 'shaker', label: 'Shaker' },
  { id: 'straps', label: 'Straps' },
  { id: 'bands', label: 'Bandas' },
  { id: 'duffel', label: 'Bolso Duffel' },
  { id: 'combo-box', label: 'Caja Combo / Pack' },
];

const ACCENT_SWATCHES = [
  '#C8FF00',
  '#FF4D00',
  '#38BDF8',
  '#22D3EE',
  '#A855F7',
  '#FACC15',
];

interface EditorState {
  id?: string;
  name: string;
  brand: string;
  sku: string;
  category: ProductCategory;
  goals: FitnessGoal[];
  priceUsd: string;
  compareAtPriceUsd: string;
  stock: string;
  badge: string;
  servingsLabel: string;
  shortDescription: string;
  description: string;
  howToUse: string;
  visualStyle: VisualStyle;
  accentColor: string;
  featured: boolean;
  variantsText: string;
  specs: Array<{ label: string; value: string }>;
}

function createEmptyEditor(defaultCategory: ProductCategory = 'suplementos'): EditorState {
  const isCombo = defaultCategory === 'combos';
  return {
    name: '',
    brand: isCombo ? 'FUEL CLUB Bundle' : '',
    sku: isCombo ? 'FC-CMB-005' : 'FC-SUP-007',
    category: defaultCategory,
    goals: ['masa'],
    priceUsd: isCombo ? '69.00' : '34.00',
    compareAtPriceUsd: isCombo ? '79.00' : '',
    stock: '20',
    badge: isCombo ? 'AHORRA $10' : 'NEW DROP',
    servingsLabel: isCombo
      ? '2 ITEMS · CURATED STACK'
      : '30 SERVINGS · ORIGINAL',
    shortDescription: '',
    description: '',
    howToUse: '',
    visualStyle: isCombo ? 'combo-box' : 'protein-tub',
    accentColor: '#C8FF00',
    featured: false,
    variantsText: isCombo ? 'Combinación Estándar' : 'Chocolate\nVainilla',
    specs: isCombo
      ? [
          { label: 'Incluye 1', value: '' },
          { label: 'Incluye 2', value: '' },
        ]
      : [
          { label: 'Porciones', value: '30' },
          { label: 'Origen', value: '100% Original' },
        ],
  };
}

function productToEditor(product: Product): EditorState {
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    sku: product.sku,
    category: product.category,
    goals: [...product.goals],
    priceUsd: String(product.priceUsd),
    compareAtPriceUsd: product.compareAtPriceUsd
      ? String(product.compareAtPriceUsd)
      : '',
    stock: String(product.stock),
    badge: product.badge || '',
    servingsLabel: product.servingsLabel,
    shortDescription: product.shortDescription,
    description: product.description,
    howToUse: product.howToUse,
    visualStyle: product.visualStyle,
    accentColor: product.accentColor,
    featured: product.featured,
    variantsText: product.variants.map((v) => v.label).join('\n'),
    specs:
      product.specs.length > 0
        ? product.specs.map((s) => ({ ...s }))
        : [{ label: 'Detalle', value: '' }],
  };
}

export function AdminDashboard({
  initialProducts,
  initialUsers,
  initialOrders,
  initialMarketplaceSettings,
  adminEmail,
  currentUserId,
}: AdminDashboardProps) {
  const router = useRouter();
  const [section, setSection] = useState<AdminSection>('catalog');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [users, setUsers] = useState<UserProfile[]>(initialUsers);
  const [tab, setTab] = useState<AdminTab>('all');
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const notify = (msg: string) => {
    setStatusNote(msg);
    setTimeout(() => setStatusNote(null), 2600);
  };

  const stats = useMemo(() => {
    const sup = products.filter((p) => p.category === 'suplementos').length;
    const acc = products.filter((p) => p.category === 'accesorios').length;
    const cmb = products.filter((p) => p.category === 'combos').length;
    const lowStock = products.filter((p) => p.stock <= 10).length;
    return { total: products.length, sup, acc, cmb, lowStock };
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (tab !== 'all' && p.category !== tab) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, tab, query]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.dispatchEvent(new Event('fc-auth-changed'));
    router.push('/login');
    router.refresh();
  };

  const handleQuickPatch = async (
    product: Product,
    patch: Partial<Product>,
    message: string,
  ) => {
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (!res.ok) return;
    const data = (await res.json()) as { product: Product };
    setProducts((prev) =>
      prev.map((item) => (item.id === product.id ? data.product : item)),
    );
    notify(message);
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) return;
    setProducts((prev) => prev.filter((item) => item.id !== id));
    setConfirmDeleteId(null);
    notify('Producto eliminado del catálogo');
  };

  const handleResetDemo = async () => {
    const res = await fetch('/api/admin/products/reset', { method: 'POST' });
    if (!res.ok) return;
    const data = (await res.json()) as { products: Product[] };
    setProducts(data.products);
    notify('Catálogo demo restaurado');
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    setFormError(null);
    setSaving(true);

    const priceUsd = Number(editor.priceUsd);
    const compareVal = editor.compareAtPriceUsd.trim()
      ? Number(editor.compareAtPriceUsd)
      : undefined;

    if (!editor.name.trim() || !editor.brand.trim()) {
      setFormError('Nombre y marca son obligatorios.');
      setSaving(false);
      return;
    }
    if (!Number.isFinite(priceUsd) || priceUsd <= 0) {
      setFormError('Ingresa un precio válido en USD.');
      setSaving(false);
      return;
    }

    const variants = editor.variantsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((label, idx) => ({
        id: `var-${idx + 1}`,
        label,
        inStock: true,
      }));

    const specs = editor.specs
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      .filter((s) => s.label && s.value);

    const payload = {
      name: editor.name.trim(),
      brand: editor.brand.trim(),
      sku: editor.sku.trim() || `FC-${Date.now().toString().slice(-4)}`,
      category: editor.category,
      goals: editor.goals.length > 0 ? editor.goals : (['principiante'] as FitnessGoal[]),
      priceUsd,
      compareAtPriceUsd:
        compareVal && Number.isFinite(compareVal) && compareVal > priceUsd
          ? compareVal
          : undefined,
      stock: Math.max(0, Number(editor.stock) || 0),
      badge: editor.badge.trim() || undefined,
      servingsLabel:
        editor.servingsLabel.trim() || 'FUEL CLUB // ORIGINAL EDITION',
      shortDescription:
        editor.shortDescription.trim() ||
        'Producto seleccionado por FUEL CLUB Panamá.',
      description:
        editor.description.trim() ||
        editor.shortDescription.trim() ||
        'Producto 100% original disponible en Panamá.',
      howToUse:
        editor.howToUse.trim() ||
        'Seguir las indicaciones del fabricante.',
      visualStyle: editor.visualStyle,
      accentColor: editor.accentColor,
      featured: editor.featured,
      variants:
        variants.length > 0
          ? variants
          : [{ id: 'std', label: 'Estándar', inStock: true }],
      specs,
    };

    try {
      const isEdit = Boolean(editor.id);
      const url = isEdit
        ? `/api/admin/products/${editor.id}`
        : '/api/admin/products';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        setFormError(data.error || 'No se pudo guardar.');
        setSaving(false);
        return;
      }

      if (isEdit) {
        setProducts((prev) =>
          prev.map((item) => (item.id === data.product!.id ? data.product! : item)),
        );
        notify(`Actualizado · ${data.product.name}`);
      } else {
        setProducts((prev) => [data.product!, ...prev]);
        notify(`Creado · ${data.product.name}`);
      }

      setEditor(null);
      setSaving(false);
      router.refresh();
    } catch {
      setFormError('Error de red al guardar.');
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 overflow-x-clip px-3 py-6 sm:space-y-6 sm:px-6 sm:py-8">
      {/* Floating Status Toast */}
      <AnimatePresence>
        {statusNote && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.92 }}
            className="ios-glass-strong fixed left-1/2 top-20 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-bone"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-volt text-carbon">
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
            <span>{statusNote}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Glass Admin Header */}
      <section className="ios-glass relative overflow-hidden rounded-[28px] p-5 sm:rounded-[32px] sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-volt/16 blur-[85px]"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="ios-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold text-volt">
              <Sparkles className="h-3 w-3" />
              ADMIN ACTIVO · {adminEmail}
            </span>
            <h1 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-bone sm:text-4xl">
              {section === 'catalog'
                ? 'Panel de Catálogo & Combos'
                : section === 'marketplace'
                  ? 'Comisiones & Marketplace'
                  : 'Gestión de Usuarios & Roles'}
            </h1>
            <p className="mt-1 text-xs text-ash sm:text-sm">
              {section === 'catalog'
                ? 'Los cambios se reflejan al instante en la tienda, la API pública y el widget embebible.'
                : section === 'marketplace'
                  ? 'Edita la comisión por vendedor, aprueba productos nuevos y configura las opciones logísticas.'
                  : 'Administra cuentas de Administradores, Vendedores y Clientes con sus áreas de acceso.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {section === 'catalog' && (
              <>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setEditor(createEmptyEditor('suplementos'))}
                  className="ios-volt-glow inline-flex items-center gap-1.5 rounded-full bg-volt px-4 py-2.5 text-xs font-extrabold text-carbon"
                >
                  <Plus className="h-4 w-4" />
                  Nuevo Producto
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setEditor(createEmptyEditor('combos'))}
                  className="ios-glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold text-bone hover:border-signal hover:text-volt"
                >
                  <Flame className="h-3.5 w-3.5 text-signal" />
                  Nuevo Combo
                </motion.button>

                <button
                  type="button"
                  onClick={handleResetDemo}
                  title="Restaurar datos demo"
                  className="ios-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 font-mono text-[11px] font-bold text-ash hover:border-white/30 hover:text-bone"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Restaurar</span>
                </button>
              </>
            )}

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

        {/* Admin Section Switcher + Role Area Previews */}
        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="inline-flex max-w-full overflow-x-auto rounded-full border border-white/10 bg-black/40 p-1">
            {[
              { id: 'catalog' as const, label: 'Catálogo & Combos', icon: Package },
              {
                id: 'marketplace' as const,
                label: 'Comisiones & Marketplace',
                icon: Percent,
              },
              { id: 'users' as const, label: 'Usuarios & Roles', icon: Users },
            ].map((item) => {
              const active = section === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                    active ? 'text-carbon' : 'text-ash hover:text-bone'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-section-pill"
                      className="ios-volt-glow absolute inset-0 rounded-full bg-volt"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
            <span className="text-ash">VER ÁREAS:</span>
            <Link
              href="/vendedor"
              className="ios-glass-pill rounded-full px-3 py-1 font-bold text-sky-300 hover:border-sky-300"
            >
              Portal Vendedor →
            </Link>
            <Link
              href="/cuenta"
              className="ios-glass-pill rounded-full px-3 py-1 font-bold text-bone hover:border-volt"
            >
              Área Cliente →
            </Link>
          </div>
        </div>
      </section>

      {section === 'marketplace' ? (
        <AdminMarketplacePanel
          initialSettings={initialMarketplaceSettings}
          initialUsers={users}
          initialOrders={initialOrders}
          initialProducts={products}
          onNotify={notify}
          onProductsChanged={setProducts}
          onUsersChanged={setUsers}
        />
      ) : section === 'users' ? (
        <AdminUsersPanel
          initialUsers={users}
          currentUserId={currentUserId}
          onNotify={notify}
        />
      ) : (
        <>

      {/* KPI Bento Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Total', value: stats.total, accent: 'text-bone' },
          { label: 'Suplementos', value: stats.sup, accent: 'text-volt' },
          { label: 'Accesorios', value: stats.acc, accent: 'text-sky-300' },
          { label: 'Combos', value: stats.cmb, accent: 'text-signal' },
          { label: 'Stock bajo (≤10)', value: stats.lowStock, accent: 'text-amber-300' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="ios-glass rounded-[22px] p-4 last:col-span-2 sm:last:col-span-1"
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-ash">
              {kpi.label}
            </p>
            <p className={`mt-1 font-mono text-2xl font-extrabold ${kpi.accent}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </section>

      {/* Filter Bar */}
      <section className="ios-glass flex flex-col gap-3 rounded-[24px] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-full overflow-x-auto rounded-full border border-white/10 bg-black/35 p-1">
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                  active ? 'text-carbon' : 'text-ash hover:text-bone'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="ios-volt-glow absolute inset-0 rounded-full bg-volt"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, marca o SKU..."
            className="h-10 w-full rounded-full border border-white/12 bg-white/[0.06] pl-10 pr-4 text-sm text-bone placeholder:text-ash focus:border-volt focus:outline-none sm:text-xs"
          />
        </div>
      </section>

      {/* Product & Combo Management Cards */}
      <section className="space-y-3">
        {filtered.length === 0 ? (
          <div className="ios-glass rounded-[28px] p-10 text-center">
            <Package className="mx-auto h-9 w-9 text-ash" />
            <p className="mt-3 font-display text-base font-bold text-bone">
              No hay elementos en esta vista
            </p>
            <p className="mt-1 text-xs text-ash">
              Crea un nuevo producto o combo con los botones superiores.
            </p>
          </div>
        ) : (
          filtered.map((product) => (
            <motion.article
              key={product.id}
              layout
              className="ios-glass flex flex-col gap-4 rounded-[24px] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-16 w-16 shrink-0 rounded-2xl border border-white/10 bg-black/50 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        product.category === 'combos'
                          ? 'bg-signal/20 text-signal'
                          : product.category === 'accesorios'
                            ? 'bg-sky-400/15 text-sky-300'
                            : 'bg-volt/15 text-volt'
                      }`}
                    >
                      {CATEGORY_LABELS[product.category]}
                    </span>
                    <span className="font-mono text-[10px] text-ash">
                      {product.sku}
                    </span>
                    {product.badge && (
                      <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 font-mono text-[9px] text-bone">
                        {product.badge}
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex items-center gap-2">
                    <h3 className="truncate font-display text-base font-bold text-bone">
                      {product.name}
                    </h3>
                    <Link
                      href={`/producto/${product.slug}`}
                      target="_blank"
                      title="Ver en tienda"
                      className="text-ash hover:text-volt"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <p className="truncate font-mono text-[11px] text-ash">
                    {product.brand} ·{' '}
                    <strong className="text-bone">
                      {formatUsd(product.priceUsd)}
                    </strong>
                    {product.compareAtPriceUsd && (
                      <span className="ml-1.5 line-through opacity-60">
                        {formatUsd(product.compareAtPriceUsd)}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Controls: Quick Stock + Featured + Edit + Delete */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                {/* Inline Stock Stepper */}
                <div className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-black/40 p-1">
                  <button
                    type="button"
                    aria-label="Reducir stock"
                    onClick={() =>
                      handleQuickPatch(
                        product,
                        { stock: Math.max(0, product.stock - 1) },
                        `Stock actualizado: ${product.name}`,
                      )
                    }
                    className="rounded-full p-1 text-ash hover:bg-white/10 hover:text-bone"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span
                    className={`min-w-14 text-center font-mono text-[11px] font-bold ${
                      product.stock <= 10 ? 'text-amber-300' : 'text-bone'
                    }`}
                  >
                    {product.stock} uds
                  </span>
                  <button
                    type="button"
                    aria-label="Aumentar stock"
                    onClick={() =>
                      handleQuickPatch(
                        product,
                        { stock: product.stock + 1 },
                        `Stock actualizado: ${product.name}`,
                      )
                    }
                    className="rounded-full p-1 text-ash hover:bg-white/10 hover:text-bone"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    title={product.featured ? 'Quitar destacado' : 'Marcar destacado'}
                    onClick={() =>
                      handleQuickPatch(
                        product,
                        { featured: !product.featured },
                        product.featured
                          ? 'Quitado de destacados'
                          : 'Marcado como destacado',
                      )
                    }
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                      product.featured
                        ? 'border-volt/50 bg-volt/15 text-volt'
                        : 'border-white/12 bg-white/[0.04] text-ash hover:text-bone'
                    }`}
                  >
                    <Star
                      className={`h-4 w-4 ${product.featured ? 'fill-volt' : ''}`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setEditor(productToEditor(product));
                    }}
                    className="ios-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold text-bone hover:border-volt hover:text-volt"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Editar
                  </button>

                  {confirmDeleteId === product.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id)}
                      className="inline-flex h-9 items-center gap-1 rounded-full bg-signal px-3.5 text-xs font-extrabold text-bone"
                    >
                      Confirmar
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Eliminar ${product.name}`}
                      onClick={() => setConfirmDeleteId(product.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-ash transition-colors hover:border-signal/60 hover:text-signal"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.article>
          ))
        )}
      </section>
        </>
      )}

      {/* Create / Edit Floating iOS Glass Modal */}
      <AnimatePresence>
        {editor && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditor(null)}
              className="fixed inset-0 bg-black/70 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="ios-glass-strong relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px]"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-volt">
                    {editor.id ? 'EDITAR REGISTRO' : 'NUEVO REGISTRO'}
                  </p>
                  <h2 className="font-display text-lg font-bold text-bone">
                    {editor.category === 'combos'
                      ? 'Combo / Pack FUEL CLUB'
                      : 'Producto de Catálogo'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-ash hover:text-bone"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={handleSaveEditor}
                className="flex-1 space-y-4 overflow-y-auto p-5"
              >
                {/* Category segmented switch */}
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
                    Tipo / Categoría
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-full border border-white/10 bg-black/40 p-1">
                    {(['suplementos', 'accesorios', 'combos'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setEditor({
                            ...editor,
                            category: cat,
                            visualStyle:
                              cat === 'combos'
                                ? 'combo-box'
                                : editor.visualStyle === 'combo-box'
                                  ? 'protein-tub'
                                  : editor.visualStyle,
                          })
                        }
                        className={`rounded-full py-2 font-mono text-xs font-bold transition-all ${
                          editor.category === cat
                            ? 'bg-volt text-carbon'
                            : 'text-ash hover:text-bone'
                        }`}
                      >
                        {cat === 'accesorios'
                          ? 'Accesorios'
                          : cat === 'combos'
                            ? 'Combo'
                            : 'Suplemento'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      required
                      value={editor.name}
                      onChange={(e) =>
                        setEditor({ ...editor, name: e.target.value })
                      }
                      placeholder="Ej. Creatina 300g o Pack Definición"
                      className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Marca *
                    </label>
                    <input
                      type="text"
                      required
                      value={editor.brand}
                      onChange={(e) =>
                        setEditor({ ...editor, brand: e.target.value })
                      }
                      placeholder="Optimum Nutrition / FUEL CLUB Bundle"
                      className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Precio USD *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.5"
                      required
                      value={editor.priceUsd}
                      onChange={(e) =>
                        setEditor({ ...editor, priceUsd: e.target.value })
                      }
                      className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3 font-mono text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Precio antes
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editor.compareAtPriceUsd}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          compareAtPriceUsd: e.target.value,
                        })
                      }
                      placeholder="Opcional"
                      className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3 font-mono text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Stock
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editor.stock}
                      onChange={(e) =>
                        setEditor({ ...editor, stock: e.target.value })
                      }
                      className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3 font-mono text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      SKU
                    </label>
                    <input
                      type="text"
                      value={editor.sku}
                      onChange={(e) =>
                        setEditor({ ...editor, sku: e.target.value })
                      }
                      className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3 font-mono text-xs text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                </div>

                {/* Goals */}
                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Objetivos
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {GOALS.map((g) => {
                      const active = editor.goals.includes(g);
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => {
                            const next = active
                              ? editor.goals.filter((item) => item !== g)
                              : [...editor.goals, g];
                            setEditor({ ...editor, goals: next });
                          }}
                          className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold transition-all ${
                            active
                              ? 'border-volt bg-volt/18 text-volt'
                              : 'border-white/12 bg-white/[0.04] text-ash'
                          }`}
                        >
                          {GOAL_LABELS[g].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Visual style + accent + badge */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Arte SVG
                    </label>
                    <select
                      value={editor.visualStyle}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          visualStyle: e.target.value as VisualStyle,
                        })
                      }
                      className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3 text-sm text-bone focus:border-volt focus:outline-none"
                    >
                      {VISUAL_STYLES.map((vs) => (
                        <option key={vs.id} value={vs.id}>
                          {vs.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Badge
                    </label>
                    <input
                      type="text"
                      value={editor.badge}
                      onChange={(e) =>
                        setEditor({ ...editor, badge: e.target.value })
                      }
                      placeholder="BEST SELLER / AHORRA $8"
                      className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3 font-mono text-xs text-bone focus:border-volt focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Color de acento
                    </label>
                    <div className="mt-2 flex items-center gap-2">
                      {ACCENT_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() =>
                            setEditor({ ...editor, accentColor: hex })
                          }
                          style={{ backgroundColor: hex }}
                          className={`h-7 w-7 rounded-full transition-transform ${
                            editor.accentColor === hex
                              ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-carbon'
                              : 'opacity-75 hover:opacity-100'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Descripción corta
                  </label>
                  <input
                    type="text"
                    value={editor.shortDescription}
                    onChange={(e) =>
                      setEditor({ ...editor, shortDescription: e.target.value })
                    }
                    placeholder="Resumen en 1 línea para la tarjeta"
                    className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 text-sm text-bone focus:border-volt focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Descripción completa
                    </label>
                    <textarea
                      rows={3}
                      value={editor.description}
                      onChange={(e) =>
                        setEditor({ ...editor, description: e.target.value })
                      }
                      className="mt-1 w-full rounded-2xl border border-white/12 bg-black/45 p-3 text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Cómo usarlo
                    </label>
                    <textarea
                      rows={3}
                      value={editor.howToUse}
                      onChange={(e) =>
                        setEditor({ ...editor, howToUse: e.target.value })
                      }
                      className="mt-1 w-full rounded-2xl border border-white/12 bg-black/45 p-3 text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Sabores / Variantes (1 por línea)
                    </label>
                    <textarea
                      rows={3}
                      value={editor.variantsText}
                      onChange={(e) =>
                        setEditor({ ...editor, variantsText: e.target.value })
                      }
                      className="mt-1 w-full rounded-2xl border border-white/12 bg-black/45 p-3 font-mono text-xs text-bone focus:border-volt focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="font-mono text-[10px] uppercase text-ash">
                        {editor.category === 'combos'
                          ? 'Qué incluye el combo'
                          : 'Especificaciones'}
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setEditor({
                            ...editor,
                            specs: [
                              ...editor.specs,
                              {
                                label:
                                  editor.category === 'combos'
                                    ? `Incluye ${editor.specs.length + 1}`
                                    : 'Dato',
                                value: '',
                              },
                            ],
                          })
                        }
                        className="font-mono text-[10px] font-bold text-volt hover:underline"
                      >
                        + Añadir fila
                      </button>
                    </div>
                    <div className="mt-1 space-y-1.5">
                      {editor.specs.map((spec, idx) => (
                        <div key={idx} className="flex gap-1.5">
                          <input
                            type="text"
                            value={spec.label}
                            onChange={(e) => {
                              const next = [...editor.specs];
                              next[idx] = { ...spec, label: e.target.value };
                              setEditor({ ...editor, specs: next });
                            }}
                            placeholder="Etiqueta"
                            className="h-9 w-28 shrink-0 rounded-xl border border-white/12 bg-black/45 px-2.5 font-mono text-xs text-bone focus:border-volt focus:outline-none"
                          />
                          <input
                            type="text"
                            value={spec.value}
                            onChange={(e) => {
                              const next = [...editor.specs];
                              next[idx] = { ...spec, value: e.target.value };
                              setEditor({ ...editor, specs: next });
                            }}
                            placeholder="Valor / Producto incluido"
                            className="h-9 min-w-0 flex-1 rounded-xl border border-white/12 bg-black/45 px-2.5 text-xs text-bone focus:border-volt focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                  <span className="text-xs font-semibold text-bone">
                    Mostrar como destacado en Inicio
                  </span>
                  <input
                    type="checkbox"
                    checked={editor.featured}
                    onChange={(e) =>
                      setEditor({ ...editor, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-volt"
                  />
                </label>

                {formError && (
                  <p className="rounded-2xl border border-signal/40 bg-signal/15 px-3.5 py-2 text-xs text-bone">
                    {formError}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setEditor(null)}
                    className="ios-glass-pill rounded-full px-5 py-2.5 text-xs font-bold text-ash hover:text-bone"
                  >
                    Cancelar
                  </button>
                  <motion.button
                    type="submit"
                    disabled={saving}
                    whileTap={{ scale: 0.96 }}
                    className="ios-volt-glow rounded-full bg-volt px-6 py-2.5 text-xs font-extrabold text-carbon disabled:opacity-60"
                  >
                    {saving
                      ? 'Guardando...'
                      : editor.id
                        ? 'Guardar cambios'
                        : 'Publicar ahora'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
