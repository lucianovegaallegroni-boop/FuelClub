'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Flame,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { GOAL_LABELS, formatUsd, type Product } from '@fuel-club/shared';
import { useStore } from '@/context/StoreContext';

function ComboGlassCard({ combo, index }: { combo: Product; index: number }) {
  const { addToCart, openCart } = useStore();
  const [selectedVariant, setSelectedVariant] = useState(
    combo.variants[0]?.label || 'Estándar',
  );

  const savings = combo.compareAtPriceUsd
    ? combo.compareAtPriceUsd - combo.priceUsd
    : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: index * 0.07,
        type: 'spring',
        stiffness: 320,
        damping: 26,
      }}
      whileHover={{ y: -5 }}
      className="ios-glass group flex flex-col overflow-hidden rounded-[32px] p-4 sm:p-5"
    >
      <div className="relative overflow-hidden rounded-[22px] border border-white/10 bg-black/50">
        <Link href={`/producto/${combo.slug}`} className="block">
          <img
            src={combo.imageUrl}
            alt={combo.name}
            className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {savings > 0 && (
          <span className="ios-volt-glow absolute left-3 top-3 rounded-full bg-volt px-3 py-1 font-mono text-[11px] font-extrabold text-carbon">
            AHORRAS {formatUsd(savings)}
          </span>
        )}
        {combo.priceUsd >= 65 && (
          <span className="ios-glass-strong absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold text-bone">
            <Truck className="h-3 w-3 text-volt" />
            ENVÍO GRATIS PTY
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-1 flex-col px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {combo.goals.map((g) => (
            <span
              key={g}
              className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] text-ash"
            >
              {GOAL_LABELS[g].short}
            </span>
          ))}
        </div>

        <div className="mt-2.5 flex items-start justify-between gap-2">
          <Link
            href={`/producto/${combo.slug}`}
            className="font-display text-2xl font-bold tracking-tight text-bone transition-colors group-hover:text-volt"
          >
            {combo.name}
          </Link>
          <Link
            href={`/producto/${combo.slug}`}
            aria-label={`Detalles de ${combo.name}`}
            className="ios-glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ash hover:border-volt hover:text-volt"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-ash">
          {combo.description}
        </p>

        {/* Included items breakdown */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.035] p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-volt">
            Qué incluye este combo
          </p>
          <ul className="mt-2 space-y-1.5">
            {combo.specs
              .filter((s) => s.label.startsWith('Incluye'))
              .map((spec) => (
                <li
                  key={spec.label}
                  className="flex items-center gap-2 text-xs text-bone"
                >
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-volt/15 text-volt">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                  <span>{spec.value}</span>
                </li>
              ))}
          </ul>
        </div>

        {/* Interactive variant pills */}
        {combo.variants.length > 1 && (
          <div className="mt-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-ash">
              Elige combinación
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {combo.variants.map((variant) => {
                const active = selectedVariant === variant.label;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariant(variant.label)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-all ${
                      active
                        ? 'border-volt bg-volt/15 text-volt'
                        : 'border-white/10 bg-white/[0.04] text-ash hover:text-bone'
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Price + Action */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-extrabold text-volt">
                {formatUsd(combo.priceUsd)}
              </span>
              {combo.compareAtPriceUsd && (
                <span className="font-mono text-xs text-ash line-through">
                  {formatUsd(combo.compareAtPriceUsd)}
                </span>
              )}
            </div>
            <p className="font-mono text-[10px] text-ash">USD · PANAMÁ</p>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              addToCart(combo, selectedVariant);
              openCart();
            }}
            className="ios-volt-glow inline-flex items-center gap-2 rounded-full bg-volt px-5 py-3 text-xs font-extrabold text-carbon"
          >
            <ShoppingBag className="h-4 w-4" />
            Agregar Pack
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

export function CombosView({ combos }: { combos: Product[] }) {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      {/* Liquid Glass Header */}
      <div className="ios-glass relative overflow-hidden rounded-[32px] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-signal/20 blur-[80px]"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="ios-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold text-volt">
              <Flame className="h-3.5 w-3.5 text-signal" />
              STACKS CURADOS · AHORRO REAL
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-bone sm:text-5xl">
              Combos &amp; Packs <span className="text-volt">FUEL CLUB</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-ash">
              Combinaciones listas según tu objetivo con descuento directo frente
              al precio individual. Pedidos desde $65 incluyen envío gratis en
              Ciudad de Panamá.
            </p>
          </div>

          <div className="ios-glass-pill flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs text-bone">
            <Sparkles className="h-3.5 w-3.5 text-volt" />
            {combos.length} packs disponibles
          </div>
        </div>
      </div>

      {/* 2-Column Bento Glass Bundles */}
      <div className="grid gap-6 md:grid-cols-2">
        {combos.map((combo, index) => (
          <ComboGlassCard key={combo.id} combo={combo} index={index} />
        ))}
      </div>
    </div>
  );
}
