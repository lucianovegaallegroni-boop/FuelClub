'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import {
  BRAND_META,
  GOAL_LABELS,
  formatUsd,
  type Product,
} from '@fuel-club/shared';
import { useStore } from '@/context/StoreContext';

export function ProductDetailClient({ product }: { product: Product }) {
  const { addToCart, openCart, referralCode } = useStore();
  const defaultVariant =
    product.variants.find((v) => v.inStock)?.label ||
    product.variants[0]?.label ||
    'Estándar';

  const [selectedVariant, setSelectedVariant] = useState(defaultVariant);
  const [quantity, setQuantity] = useState(1);

  const backHref = product.category === 'combos' ? '/combos' : '/catalogo';
  const backLabel =
    product.category === 'combos' ? 'VOLVER A COMBOS' : 'VOLVER AL CATÁLOGO';

  const whatsappText = [
    `Hola FUEL CLUB! Me interesa este producto:`,
    `• ${quantity}x ${product.name} (${selectedVariant}) - ${formatUsd(
      product.priceUsd * quantity,
    )} USD`,
    ...(referralCode ? [`Partner / Ref: ${referralCode}`] : []),
  ].join('\n');

  const whatsappHref = `https://wa.me/${BRAND_META.whatsappNumber}?text=${encodeURIComponent(
    whatsappText,
  )}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href={backHref}
        className="ios-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] font-bold text-ash transition-colors hover:border-volt hover:text-volt"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {backLabel}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Glass Product Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="ios-glass overflow-hidden rounded-[32px] p-4 lg:col-span-6"
        >
          <div className="overflow-hidden rounded-[24px] border border-white/10 bg-black/50">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
        </motion.div>

        {/* Details Glass Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28, delay: 0.05 }}
          className="ios-glass flex flex-col rounded-[32px] p-6 sm:p-8 lg:col-span-6"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-volt">
              {product.brand}
            </span>
            <span className="text-white/20">•</span>
            <span className="font-mono text-xs text-ash">{product.sku}</span>
            {product.badge && (
              <span className="rounded-full bg-volt px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-carbon">
                {product.badge}
              </span>
            )}
          </div>

          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-bone sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-1.5 font-mono text-[11px] text-ash">
            {product.servingsLabel}
          </p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-mono text-3xl font-extrabold text-volt">
              {formatUsd(product.priceUsd)}
            </span>
            <span className="font-mono text-xs text-ash">USD</span>
            {product.compareAtPriceUsd && (
              <span className="font-mono text-base text-ash line-through">
                {formatUsd(product.compareAtPriceUsd)}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ash">
            {product.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {product.goals.map((g) => (
              <span
                key={g}
                className="ios-glass-pill rounded-full px-3 py-1 font-mono text-[11px] text-bone"
              >
                {GOAL_LABELS[g].label}
              </span>
            ))}
          </div>

          {/* Variants */}
          <div className="mt-6">
            <p className="font-mono text-[10px] uppercase tracking-widest text-ash">
              Sabor / Presentación
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const selected = selectedVariant === variant.label;
                return (
                  <motion.button
                    key={variant.id}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    disabled={!variant.inStock}
                    onClick={() => setSelectedVariant(variant.label)}
                    className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                      !variant.inStock
                        ? 'cursor-not-allowed border-white/5 bg-white/[0.02] text-ash/40 line-through'
                        : selected
                          ? 'border-volt bg-volt/18 text-volt'
                          : 'border-white/12 bg-white/[0.05] text-bone hover:border-white/30'
                    }`}
                  >
                    {variant.label}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Actions */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="ios-glass-pill inline-flex items-center justify-between rounded-full px-3 py-1.5 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-2 font-mono text-lg text-ash hover:text-bone"
              >
                -
              </button>
              <span className="font-mono text-sm font-bold text-bone">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="px-2 font-mono text-lg text-ash hover:text-bone"
              >
                +
              </button>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                addToCart(product, selectedVariant, quantity);
                openCart();
              }}
              className="ios-volt-glow flex flex-1 items-center justify-center gap-2 rounded-full bg-volt px-6 py-3.5 text-sm font-extrabold text-carbon"
            >
              <ShoppingBag className="h-4 w-4" />
              Agregar · {formatUsd(product.priceUsd * quantity)}
            </motion.button>
          </div>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="ios-glass-pill mt-3 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold text-bone transition-colors hover:border-volt hover:text-volt"
          >
            <MessageCircle className="h-4 w-4" />
            Pedir directo por WhatsApp (Panamá)
          </a>

          {/* How to use */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-volt">
              Cómo usarlo
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-bone/90">
              {product.howToUse}
            </p>
          </div>

          {/* Specs */}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-3"
              >
                <p className="font-mono text-[10px] uppercase text-ash">
                  {spec.label}
                </p>
                <p className="mt-0.5 text-xs font-bold text-bone">
                  {spec.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-ash">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-volt" />
              <span>100% original con garantía FUEL CLUB Panamá</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-volt" />
              <span>Ciudad de Panamá 24h · Interior por Uno Express / Fletes Chavale</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-volt" />
              <span>Pagos con Yappy ({BRAND_META.yappyHandle}), ACH o WhatsApp</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
