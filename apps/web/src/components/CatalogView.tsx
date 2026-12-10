'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Flame, Plus, Search, X } from 'lucide-react';
import {
  GOAL_LABELS,
  filterProducts,
  formatUsd,
  type FitnessGoal,
  type Product,
} from '@fuel-club/shared';
import { useStore } from '@/context/StoreContext';

type CatalogTab = 'all' | 'suplementos' | 'accesorios';

const TABS: Array<{ id: CatalogTab; label: string }> = [
  { id: 'all', label: 'Todo' },
  { id: 'suplementos', label: 'Suplementos' },
  { id: 'accesorios', label: 'Accesorios & Gear' },
];

const GOALS = Object.keys(GOAL_LABELS) as FitnessGoal[];

export function CatalogView({ products }: { products: Product[] }) {
  const { addToCart } = useStore();
  const [tab, setTab] = useState<CatalogTab>('all');
  const [goal, setGoal] = useState<FitnessGoal | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () =>
      filterProducts(products, {
        category: tab,
        goal,
        q: query,
      }),
    [products, tab, goal, query],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      {/* Header Glass Banner */}
      <div className="ios-glass flex flex-wrap items-end justify-between gap-4 rounded-[30px] p-6 sm:p-8">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-volt">
            CATÁLOGO OFICIAL · PANAMÁ
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-bone sm:text-4xl">
            Suplementos &amp; Gear
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-ash">
            Productos individuales 100% originales. Filtra por categoría o por
            tu objetivo de entrenamiento.
          </p>
        </div>

        <Link
          href="/combos"
          className="ios-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-bone transition-colors hover:border-volt/50 hover:text-volt"
        >
          <Flame className="h-3.5 w-3.5 text-signal" />
          ¿Buscas packs con ahorro? Ver Combos →
        </Link>
      </div>

      {/* iOS Segmented Control + Spotlight Search */}
      <div className="ios-glass flex flex-col gap-3 rounded-[26px] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-full border border-white/10 bg-black/35 p-1">
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  active ? 'text-carbon' : 'text-ash hover:text-bone'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="catalog-segmented-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="ios-volt-glow absolute inset-0 rounded-full bg-volt"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Spotlight-style Glass Search */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar proteína, creatina, shaker..."
            className="w-full rounded-full border border-white/12 bg-white/[0.06] py-2.5 pl-10 pr-9 text-xs text-bone placeholder:text-ash backdrop-blur-xl focus:border-volt focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ash hover:text-bone"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Horizontal iOS Goal Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setGoal('all')}
          className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold transition-all ${
            goal === 'all'
              ? 'border-volt bg-volt/15 text-volt'
              : 'ios-glass-pill text-ash hover:text-bone'
          }`}
        >
          Todos los objetivos
        </button>
        {GOALS.map((goalKey) => {
          const active = goal === goalKey;
          return (
            <motion.button
              key={goalKey}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setGoal(active ? 'all' : goalKey)}
              className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold transition-all ${
                active
                  ? 'border-volt bg-volt/18 text-volt'
                  : 'ios-glass-pill text-ash hover:text-bone'
              }`}
            >
              {GOAL_LABELS[goalKey].label}
            </motion.button>
          );
        })}

        <span className="ml-auto font-mono text-[11px] text-ash">
          <strong className="text-bone">{filtered.length}</strong> resultados
        </span>
      </div>

      {/* Animated Liquid Glass Product Grid */}
      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="ios-glass rounded-[28px] p-12 text-center"
        >
          <p className="font-display text-lg font-bold text-bone">
            Sin coincidencias para este filtro
          </p>
          <p className="mt-1 text-xs text-ash">
            Intenta limpiar la búsqueda o cambiar de objetivo.
          </p>
          <button
            type="button"
            onClick={() => {
              setTab('all');
              setGoal('all');
              setQuery('');
            }}
            className="ios-volt-glow mt-4 rounded-full bg-volt px-5 py-2.5 text-xs font-extrabold text-carbon"
          >
            Restablecer filtros
          </button>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((product) => (
              <motion.article
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                whileHover={{ y: -5 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="ios-glass group flex flex-col overflow-hidden rounded-[28px] p-3.5"
              >
                <Link
                  href={`/producto/${product.slug}`}
                  className="relative block aspect-[15/13] overflow-hidden rounded-2xl border border-white/10 bg-black/50"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>

                <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ash">
                      {product.brand}
                    </span>
                    <span className="rounded-full bg-volt/12 px-2 py-0.5 font-mono text-[10px] font-bold text-volt">
                      {product.stock > 5 ? 'STOCK' : `QUEDAN ${product.stock}`}
                    </span>
                  </div>

                  <Link
                    href={`/producto/${product.slug}`}
                    className="mt-1.5 font-display text-lg font-bold leading-snug text-bone transition-colors group-hover:text-volt"
                  >
                    {product.name}
                  </Link>

                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ash">
                    {product.shortDescription}
                  </p>

                  <p className="mt-2.5 font-mono text-[10px] text-ash/80">
                    {product.servingsLabel}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-lg font-extrabold text-bone">
                        {formatUsd(product.priceUsd)}
                      </span>
                      {product.compareAtPriceUsd && (
                        <span className="font-mono text-xs text-ash line-through">
                          {formatUsd(product.compareAtPriceUsd)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/producto/${product.slug}`}
                        aria-label={`Ver ${product.name}`}
                        className="ios-glass-pill flex h-9 w-9 items-center justify-center rounded-full text-ash transition-colors hover:border-volt hover:text-volt"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => addToCart(product)}
                        className="ios-volt-glow inline-flex items-center gap-1 rounded-full bg-volt px-4 py-2 text-xs font-extrabold text-carbon"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Agregar
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
