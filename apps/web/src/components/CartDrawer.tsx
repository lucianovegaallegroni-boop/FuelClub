'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  BRAND_META,
  PANAMA_SHIPPING_OPTIONS,
  formatUsd,
  type PanamaShippingOption,
} from '@fuel-club/shared';
import { useStore } from '@/context/StoreContext';

type PaymentMethod = 'yappy' | 'ach' | 'whatsapp';

export function CartDrawer() {
  const {
    items,
    subtotalUsd,
    isCartOpen,
    referralCode,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useStore();

  const [shippingId, setShippingId] =
    useState<PanamaShippingOption['id']>('panama-city');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('yappy');
  const [customerName, setCustomerName] = useState('');
  const [orderDone, setOrderDone] = useState<{
    orderCode: string;
    totalUsd: number;
    method: PaymentMethod;
  } | null>(null);

  const selectedShipping =
    PANAMA_SHIPPING_OPTIONS.find((opt) => opt.id === shippingId) ||
    PANAMA_SHIPPING_OPTIONS[0];

  const isFreeShipping =
    selectedShipping.priceUsd === 0 ||
    (selectedShipping.freeOverUsd !== undefined &&
      subtotalUsd >= selectedShipping.freeOverUsd);

  const shippingCost =
    items.length === 0 || isFreeShipping ? 0 : selectedShipping.priceUsd;
  const totalUsd = subtotalUsd + shippingCost;
  const remainingForFreePty = Math.max(0, 65 - subtotalUsd);

  const buildWhatsappUrl = () => {
    const lines = [
      `Hola FUEL CLUB! Quiero hacer este pedido${customerName ? ` (${customerName})` : ''}:`,
      ...items.map(
        (entry) =>
          `• ${entry.quantity}x ${entry.product.name} (${entry.variantLabel}) - ${formatUsd(
            entry.product.priceUsd * entry.quantity,
          )}`,
      ),
      `Envío: ${selectedShipping.label} (${shippingCost === 0 ? 'GRATIS' : formatUsd(shippingCost)})`,
      `Método de pago: ${paymentMethod.toUpperCase()}`,
      `Total: ${formatUsd(totalUsd)} USD`,
      ...(referralCode ? [`Partner / Ref: ${referralCode}`] : []),
    ];
    return `https://wa.me/${BRAND_META.whatsappNumber}?text=${encodeURIComponent(
      lines.join('\n'),
    )}`;
  };

  const handleCheckout = () => {
    if (items.length === 0) return;
    if (paymentMethod === 'whatsapp') {
      window.open(buildWhatsappUrl(), '_blank', 'noopener,noreferrer');
    }
    const code = `FC-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderDone({ orderCode: code, totalUsd, method: paymentMethod });
    clearCart();
  };

  const handleClose = () => {
    setOrderDone(null);
    closeCart();
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end p-2 sm:p-4">
          {/* Frosted backdrop */}
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Floating iOS Glass Sheet */}
          <motion.aside
            key="cart-sheet"
            initial={{ x: '105%', opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '105%', opacity: 0.4 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="ios-glass-strong relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden rounded-[28px] text-bone"
          >
            {/* Drag grabber hint */}
            <div className="flex justify-center pt-2.5 sm:hidden">
              <div className="h-1 w-10 rounded-full bg-white/20" />
            </div>

            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-volt/15 text-volt">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold">Tu Carrito</h2>
                  <p className="font-mono text-[10px] text-ash">
                    PANAMÁ CHECKOUT · USD
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={handleClose}
                aria-label="Cerrar carrito"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-ash transition-colors hover:bg-white/15 hover:text-bone"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {orderDone ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="ios-glass rounded-3xl p-6 text-center"
                >
                  <CheckCircle2 className="mx-auto h-12 w-12 text-volt" />
                  <p className="mt-3 font-mono text-xs text-volt">
                    PEDIDO SIMULADO #{orderDone.orderCode}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold">
                    ¡Listo para entrenar!
                  </h3>
                  <p className="mt-2 text-sm text-ash">
                    Total registrado:{' '}
                    <strong className="text-bone">
                      {formatUsd(orderDone.totalUsd)} USD
                    </strong>{' '}
                    vía{' '}
                    <strong className="uppercase text-bone">
                      {orderDone.method}
                    </strong>
                    .
                  </p>
                  {orderDone.method === 'yappy' && (
                    <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 font-mono text-xs text-ash">
                      Envía tu Yappy a{' '}
                      <strong className="text-volt">
                        {BRAND_META.yappyHandle}
                      </strong>{' '}
                      con el código{' '}
                      <strong className="text-bone">{orderDone.orderCode}</strong>.
                    </div>
                  )}
                  {orderDone.method === 'ach' && (
                    <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 font-mono text-xs text-ash">
                      Transferencia ACH a Cuenta Corriente FUEL CLUB PANAMÁ ·
                      Ref:{' '}
                      <strong className="text-bone">{orderDone.orderCode}</strong>.
                    </div>
                  )}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={handleClose}
                    className="ios-volt-glow mt-5 w-full rounded-full bg-volt py-3 text-sm font-extrabold text-carbon"
                  >
                    Seguir explorando
                  </motion.button>
                </motion.div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="ios-glass flex h-16 w-16 items-center justify-center rounded-3xl">
                    <ShoppingBag className="h-7 w-7 text-ash" />
                  </div>
                  <p className="mt-4 font-display text-base font-semibold">
                    Tu carrito está vacío
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-ash">
                    Explora el catálogo o elige un combo con ahorro para empezar.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {remainingForFreePty > 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-xs text-ash">
                      <div className="flex items-center gap-2 text-bone">
                        <Truck className="h-4 w-4 text-volt" />
                        <span>
                          Te faltan{' '}
                          <strong className="text-volt">
                            {formatUsd(remainingForFreePty)}
                          </strong>{' '}
                          para <strong>envío gratis en PTY</strong>.
                        </span>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={false}
                          animate={{
                            width: `${Math.min(100, (subtotalUsd / 65) * 100)}%`,
                          }}
                          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                          className="h-full rounded-full bg-volt"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-volt/30 bg-volt/12 p-3 font-mono text-xs text-volt">
                      ✓ ¡Desbloqueaste envío gratis en Ciudad de Panamá!
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <AnimatePresence initial={false}>
                      {items.map((entry) => (
                        <motion.div
                          key={entry.key}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3"
                        >
                          <img
                            src={entry.product.imageUrl}
                            alt={entry.product.name}
                            className="h-16 w-16 shrink-0 rounded-xl border border-white/10 bg-carbon object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate text-sm font-bold text-bone">
                                {entry.product.name}
                              </p>
                              <button
                                type="button"
                                onClick={() => removeItem(entry.key)}
                                aria-label="Eliminar producto"
                                className="rounded-full p-1 text-ash transition-colors hover:bg-white/10 hover:text-signal"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="font-mono text-[11px] text-ash">
                              {entry.variantLabel}
                            </p>
                            <div className="mt-2 flex items-center justify-between">
                              <div className="inline-flex items-center rounded-full border border-white/10 bg-black/40 p-0.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(entry.key, entry.quantity - 1)
                                  }
                                  className="rounded-full p-1 text-ash hover:bg-white/10 hover:text-bone"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="px-2.5 font-mono text-xs font-bold">
                                  {entry.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(entry.key, entry.quantity + 1)
                                  }
                                  className="rounded-full p-1 text-ash hover:bg-white/10 hover:text-bone"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <span className="font-mono text-sm font-bold text-volt">
                                {formatUsd(entry.product.priceUsd * entry.quantity)}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  <div className="space-y-2 border-t border-white/10 pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-ash">
                      Envío en Panamá
                    </p>
                    {PANAMA_SHIPPING_OPTIONS.map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3 text-xs transition-all ${
                          shippingId === opt.id
                            ? 'border-volt/60 bg-volt/10 text-bone'
                            : 'border-white/10 bg-white/[0.03] text-ash hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name="shipping"
                            checked={shippingId === opt.id}
                            onChange={() => setShippingId(opt.id)}
                            className="accent-volt"
                          />
                          <div>
                            <p className="font-semibold text-bone">{opt.label}</p>
                            <p className="text-[11px] text-ash">{opt.eta}</p>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-bone">
                          {opt.priceUsd === 0 ||
                          (opt.freeOverUsd && subtotalUsd >= opt.freeOverUsd)
                            ? 'GRATIS'
                            : formatUsd(opt.priceUsd)}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="space-y-2 border-t border-white/10 pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-ash">
                      Método de pago
                    </p>
                    <div className="grid grid-cols-3 gap-1.5 rounded-full border border-white/10 bg-white/[0.04] p-1">
                      {(
                        [
                          { id: 'yappy', label: 'Yappy' },
                          { id: 'ach', label: 'ACH' },
                          { id: 'whatsapp', label: 'WhatsApp' },
                        ] as const
                      ).map((method) => (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className={`rounded-full py-2 font-mono text-xs font-bold transition-all ${
                            paymentMethod === method.id
                              ? 'bg-volt text-carbon shadow'
                              : 'text-bone hover:bg-white/5'
                          }`}
                        >
                          {method.label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Tu nombre (opcional para el resumen)"
                      className="mt-2 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs text-bone placeholder:text-ash focus:border-volt focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {!orderDone && items.length > 0 && (
              <div className="border-t border-white/10 bg-black/40 p-5 backdrop-blur-xl">
                {referralCode && (
                  <div className="mb-2 flex justify-between font-mono text-[11px] text-volt">
                    <span>Atribuido a partner:</span>
                    <span className="uppercase">{referralCode}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-ash">
                  <span>Subtotal</span>
                  <span className="font-mono text-bone">
                    {formatUsd(subtotalUsd)}
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-xs text-ash">
                  <span>Envío</span>
                  <span className="font-mono text-bone">
                    {shippingCost === 0 ? 'GRATIS' : formatUsd(shippingCost)}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between border-t border-white/10 pt-3">
                  <span className="font-display text-sm font-bold">
                    Total USD
                  </span>
                  <span className="font-mono text-xl font-extrabold text-volt">
                    {formatUsd(totalUsd)}
                  </span>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCheckout}
                  className="ios-volt-glow mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-volt py-3.5 text-sm font-extrabold text-carbon"
                >
                  {paymentMethod === 'whatsapp' && (
                    <MessageCircle className="h-4 w-4" />
                  )}
                  {paymentMethod === 'yappy' && 'Confirmar pedido con Yappy'}
                  {paymentMethod === 'ach' && 'Confirmar pedido con ACH'}
                  {paymentMethod === 'whatsapp' && 'Enviar pedido por WhatsApp'}
                </motion.button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
