'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { Product } from '@fuel-club/shared';

export interface CartEntry {
  key: string;
  product: Product;
  variantLabel: string;
  quantity: number;
}

interface StoreContextValue {
  items: CartEntry[];
  totalItems: number;
  subtotalUsd: number;
  isCartOpen: boolean;
  referralCode: string | null;
  toastMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, variantLabel?: string, quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  clearReferral: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'fuel_club_cart_v1';
const REF_STORAGE_KEY = 'fuel_club_ref_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartEntry[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartEntry[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const params = new URLSearchParams(window.location.search);
      const urlRef = params.get('ref')?.trim();
      if (urlRef) {
        localStorage.setItem(REF_STORAGE_KEY, urlRef);
        setReferralCode(urlRef);
      } else {
        const savedRef = localStorage.getItem(REF_STORAGE_KEY);
        if (savedRef) setReferralCode(savedRef);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = (product: Product, variantLabel?: string, quantity = 1) => {
    const resolvedVariant =
      variantLabel || product.variants[0]?.label || 'Estándar';
    const key = `${product.id}::${resolvedVariant}`;

    setItems((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key
            ? { ...entry, quantity: entry.quantity + quantity }
            : entry,
        );
      }
      return [...prev, { key, product, variantLabel: resolvedVariant, quantity }];
    });

    setToastMessage(`Agregado · ${product.name}`);
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((entry) => entry.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((entry) => (entry.key === key ? { ...entry, quantity } : entry)),
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((entry) => entry.key !== key));
  };

  const clearCart = () => setItems([]);

  const clearReferral = () => {
    setReferralCode(null);
    try {
      localStorage.removeItem(REF_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const totalItems = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotalUsd = items.reduce(
    (sum, entry) => sum + entry.product.priceUsd * entry.quantity,
    0,
  );

  return (
    <StoreContext.Provider
      value={{
        items,
        totalItems,
        subtotalUsd,
        isCartOpen,
        referralCode,
        toastMessage,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        clearReferral,
      }}
    >
      {children}

      {/* iOS Dynamic Island style Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="ios-toast"
            role="status"
            initial={{ opacity: 0, y: -26, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="ios-glass-strong fixed left-1/2 top-20 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full px-4 py-2.5 text-xs font-semibold text-bone"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-volt text-carbon">
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
            <span className="whitespace-nowrap">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
