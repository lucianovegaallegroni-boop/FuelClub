'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Flame,
  LayoutGrid,
  Plus,
  ShieldCheck,
  Truck,
  Zap,
} from 'lucide-react';
import { formatUsd, type Product } from '@fuel-club/shared';
import { useStore } from '@/context/StoreContext';

interface HomeHubClientProps {
  featuredDrops: Product[];
  catalogCount: number;
  combosCount: number;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring' as const, stiffness: 320, damping: 28 },
  },
};

export function HomeHubClient({
  featuredDrops,
  catalogCount,
  combosCount,
}: HomeHubClientProps) {
  const { addToCart } = useStore();

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12"
    >
      {/* iOS Liquid Glass Hero Panel */}
      <motion.section
        variants={itemVariants}
        className="ios-glass relative overflow-hidden rounded-[34px] p-6 sm:p-10 lg:p-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-volt/20 blur-[90px]"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="ios-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold text-volt">
              <Zap className="h-3.5 w-3.5" />
              DROP 01 · PANAMÁ CITY &amp; INTERIOR
            </span>

            <h1 className="mt-5 font-display text-4xl font-bold uppercase leading-[0.96] tracking-tight text-bone sm:text-6xl">
              DAILY FUEL <br />
              FOR YOUR <span className="text-volt">GRIND.</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-ash sm:text-base">
              Suplementos 100% originales y gear urbano de gimnasio en{' '}
              <strong className="text-bone">Panamá</strong>. Elige tu vista:
              catálogo curado, combos con descuento o incrusta nuestra API en tu
              propia web.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                <Link
                  href="/catalogo"
                  className="ios-volt-glow inline-flex items-center gap-2 rounded-full bg-volt px-6 py-3.5 text-sm font-extrabold text-carbon"
                >
                  Abrir Catálogo
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                <Link
                  href="/combos"
                  className="ios-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold text-bone transition-colors hover:border-volt/50 hover:text-volt"
                >
                  <Flame className="h-4 w-4 text-volt" />
                  Ver Combos
                </Link>
              </motion.div>
            </div>

            <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
              {[
                { val: '100%', label: 'ORIGINAL' },
                { val: '24H', label: 'ENVÍO PTY' },
                { val: 'YAPPY', label: 'ACH · WA' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 font-mono"
                >
                  <p className="text-base font-extrabold text-bone">
                    {stat.val}
                  </p>
                  <p className="text-[10px] text-ash">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Floating Hero Showcase Card */}
          <motion.div
            whileHover={{ y: -6, rotate: 0.5 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="lg:col-span-5"
          >
            <Link
              href="/producto/creatina-micronizada-300g"
              className="ios-glass-strong group block overflow-hidden rounded-[28px] p-4"
            >
              <div className="flex items-center justify-between px-1 font-mono text-[10px] text-ash">
                <span>MOST WANTED // PTY</span>
                <span className="rounded-full bg-volt px-2.5 py-0.5 font-bold text-carbon">
                  BEST SELLER
                </span>
              </div>
              <div className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-black/50">
                <img
                  src="/images/products/creatina-micronizada-300g.jpg"
                  alt="Micronized Creatine 100%"
                  className="aspect-[15/12] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-3.5 flex items-center justify-between px-1">
                <div>
                  <p className="font-display text-base font-bold text-bone">
                    Micronized Creatine 100%
                  </p>
                  <p className="font-mono text-[11px] text-ash">
                    60 servings · 5g pura
                  </p>
                </div>
                <span className="rounded-full bg-white/10 px-3.5 py-1.5 font-mono text-xs font-extrabold text-volt transition-colors group-hover:bg-volt group-hover:text-carbon">
                  $32.00 →
                </span>
              </div>
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* 3 Dedicated Views — iOS App Bento Launchpad */}
      <motion.section variants={itemVariants}>
        <div className="mb-4 flex items-end justify-between px-1">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-volt">
              EXPLORA POR MÓDULO
            </p>
            <h2 className="font-display text-2xl font-bold text-bone">
              Cada experiencia en su propia vista
            </h2>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Card 1: Catálogo */}
          <motion.div
            whileHover={{ y: -5, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          >
            <Link
              href="/catalogo"
              className="ios-glass group flex h-full flex-col justify-between rounded-[28px] p-6 transition-colors hover:border-volt/50"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-volt/15 text-volt">
                    <LayoutGrid className="h-5 w-5" />
                  </span>
                  <span className="ios-glass-pill rounded-full px-3 py-1 font-mono text-[11px] text-bone">
                    {catalogCount} items
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-bone group-hover:text-volt">
                  Catálogo
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ash">
                  Suplementos multimarca originales y accesorios de gimnasio con
                  filtros por objetivo y búsqueda instantánea.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-xs font-bold text-bone group-hover:text-volt">
                <span>Ir a /catalogo</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          </motion.div>

          {/* Card 2: Combos */}
          <motion.div
            whileHover={{ y: -5, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          >
            <Link
              href="/combos"
              className="ios-glass group flex h-full flex-col justify-between rounded-[28px] p-6 transition-colors hover:border-signal/60"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-signal/15 text-signal">
                    <Flame className="h-5 w-5" />
                  </span>
                  <span className="ios-glass-pill rounded-full px-3 py-1 font-mono text-[11px] text-volt">
                    {combosCount} packs
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-bone group-hover:text-volt">
                  Combos &amp; Packs
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ash">
                  Stacks armados para empezar, ganar fuerza o definir con ahorro
                  directo y envío gratis en Ciudad de Panamá.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-xs font-bold text-bone group-hover:text-volt">
                <span>Ir a /combos</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          </motion.div>

          {/* Card 3: Embed / API */}
          <motion.div
            whileHover={{ y: -5, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          >
            <Link
              href="/embed"
              className="ios-glass group flex h-full flex-col justify-between rounded-[28px] p-6 transition-colors hover:border-sky-400/60"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
                    <Code2 className="h-5 w-5" />
                  </span>
                  <span className="ios-glass-pill rounded-full px-3 py-1 font-mono text-[11px] text-sky-300">
                    SDK + CORS
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-bone group-hover:text-volt">
                  Embeber / API
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ash">
                  Llama nuestro catálogo desde otras webs con 2 líneas de HTML
                  (Shadow DOM) o consume la API pública JSON.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-xs font-bold text-bone group-hover:text-volt">
                <span>Ir a /embed</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* Top Drops Quick Glass Strip */}
      <motion.section variants={itemVariants}>
        <div className="mb-4 flex items-center justify-between px-1">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-volt">
              TOP DROPS
            </p>
            <h2 className="font-display text-2xl font-bold text-bone">
              Lo más pedido en Panamá
            </h2>
          </div>
          <Link
            href="/catalogo"
            className="ios-glass-pill rounded-full px-4 py-1.5 font-mono text-xs font-semibold text-bone transition-colors hover:border-volt hover:text-volt"
          >
            Ver todo →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {featuredDrops.map((product) => (
            <motion.article
              key={product.id}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="ios-glass group flex flex-col overflow-hidden rounded-[26px] p-3.5"
            >
              <Link
                href={`/producto/${product.slug}`}
                className="overflow-hidden rounded-2xl border border-white/10 bg-black/50"
              >
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="aspect-[15/12] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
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
                <div className="mt-auto flex items-center justify-between pt-3">
                  <span className="font-mono text-base font-extrabold text-bone">
                    {formatUsd(product.priceUsd)}
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => addToCart(product)}
                    className="inline-flex items-center gap-1 rounded-full bg-volt px-3.5 py-1.5 text-xs font-extrabold text-carbon"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Agregar
                  </motion.button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </motion.section>

      {/* Subtle Panama Trust Pill Bar */}
      <motion.section
        variants={itemVariants}
        className="ios-glass grid gap-4 rounded-[26px] p-5 sm:grid-cols-2"
      >
        <div className="flex items-center gap-3 text-xs text-ash">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-volt/12 text-volt">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <span>
            <strong className="text-bone">Garantía de originalidad:</strong>{' '}
            lotes sellados de distribuidores autorizados.
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-ash">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-volt/12 text-volt">
            <Truck className="h-4 w-4" />
          </span>
          <span>
            <strong className="text-bone">Logística Panamá:</strong> Delivery
            24h en Ciudad de Panamá + Uno Express / Fletes Chavale al interior.
          </span>
        </div>
      </motion.section>
    </motion.div>
  );
}
