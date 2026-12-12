'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Code2,
  Flame,
  Home,
  LayoutGrid,
  LogIn,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import type { UserProfile } from '@fuel-club/shared';
import { useStore } from '@/context/StoreContext';

const BASE_NAV_ITEMS = [
  { href: '/', label: 'Inicio', mobileLabel: 'Inicio', icon: Home },
  { href: '/catalogo', label: 'Catálogo', mobileLabel: 'Catálogo', icon: LayoutGrid },
  { href: '/combos', label: 'Combos', mobileLabel: 'Combos', icon: Flame },
  { href: '/embed', label: 'API / Embed', mobileLabel: 'API', icon: Code2 },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  if (href === '/embed') return pathname.startsWith('/embed');
  if (
    href === '/admin' ||
    href === '/vendedor' ||
    href === '/cuenta' ||
    href === '/login'
  ) {
    return (
      pathname.startsWith('/admin') ||
      pathname.startsWith('/vendedor') ||
      pathname.startsWith('/cuenta') ||
      pathname.startsWith('/login')
    );
  }
  if (href === '/catalogo')
    return pathname.startsWith('/catalogo') || pathname.startsWith('/producto');
  return pathname.startsWith(href);
}

export function Navbar() {
  const pathname = usePathname();
  const { totalItems, openCart, referralCode, clearReferral } = useStore();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadSession = async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as {
          authenticated: boolean;
          user: UserProfile | null;
        };
        if (!cancelled) {
          setUser(data.authenticated ? data.user : null);
        }
      } catch {
        // Ignore transient fetch errors
      }
    };

    void loadSession();
    const onAuthChanged = () => {
      void loadSession();
    };
    window.addEventListener('fc-auth-changed', onAuthChanged);
    return () => {
      cancelled = true;
      window.removeEventListener('fc-auth-changed', onAuthChanged);
    };
  }, [pathname]);

  const navItems = useMemo(() => {
    const accountItem =
      user?.role === 'admin'
        ? {
            href: '/admin',
            label: 'Admin',
            mobileLabel: 'Admin',
            icon: ShieldCheck,
          }
        : user?.role === 'vendedor'
          ? {
              href: '/vendedor',
              label: 'Vendedor',
              mobileLabel: 'Vendedor',
              icon: Briefcase,
            }
          : user?.role === 'cliente'
            ? {
                href: '/cuenta',
                label: 'Mi Cuenta',
                mobileLabel: 'Cuenta',
                icon: User,
              }
            : {
                href: '/login',
                label: 'Entrar',
                mobileLabel: 'Entrar',
                icon: LogIn,
              };

    return [...BASE_NAV_ITEMS, accountItem];
  }, [user]);

  return (
    <>
      {/* ALWAYS FIXED Top Floating Liquid Glass Menu — never moves */}
      <header className="fixed inset-x-0 top-3 z-40 px-3 sm:px-6">
        <div className="ios-glass-strong mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full px-3 sm:h-16 sm:px-5">
          {/* Brand Lockup */}
          <Link href="/" className="group flex shrink-0 items-center gap-2.5 pl-1">
            <motion.span
              whileHover={{ rotate: -6, scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              className="ios-volt-glow flex h-8 w-8 items-center justify-center rounded-full bg-volt font-mono text-xs font-extrabold text-carbon"
            >
              FC
            </motion.span>
            <span className="font-display text-base font-bold tracking-tight text-bone sm:text-lg">
              FUEL <span className="text-volt">CLUB</span>
            </span>
          </Link>

          {/* Desktop Fixed iOS Segmented Navigation */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 md:flex"
          >
            {navItems.map((item) => {
              const active = isRouteActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors lg:px-4 ${
                    active ? 'text-carbon' : 'text-ash hover:text-bone'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="ios-nav-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="ios-volt-glow absolute inset-0 rounded-full bg-volt"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                  <span className="relative z-10 whitespace-nowrap">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right Fixed Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {user ? (
              <Link
                href={
                  user.role === 'admin'
                    ? '/admin'
                    : user.role === 'vendedor'
                      ? '/vendedor'
                      : '/cuenta'
                }
                className="ios-glass-pill hidden items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-volt hover:border-volt lg:inline-flex"
              >
                <span>{user.role}</span>
              </Link>
            ) : (
              <span className="ios-glass-pill hidden items-center rounded-full px-3 py-1.5 font-mono text-[11px] text-ash lg:inline-flex">
                PTY · USD
              </span>
            )}

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              onClick={openCart}
              className="ios-volt-glow relative inline-flex items-center gap-2 rounded-full bg-volt px-3.5 py-2 text-xs font-extrabold text-carbon"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Carrito</span>
              <motion.span
                key={totalItems}
                initial={{ scale: 1.4 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                className="flex h-5 min-w-5 items-center justify-center rounded-full bg-carbon px-1.5 font-mono text-[11px] text-volt"
              >
                {totalItems}
              </motion.span>
            </motion.button>
          </div>
        </div>

        {/* Floating Referral Pill beneath fixed bar without shifting bar position */}
        {referralCode && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mt-2 flex w-fit items-center gap-2 rounded-full border border-volt/30 bg-carbon/85 px-3.5 py-1 font-mono text-[10px] text-volt shadow-lg backdrop-blur-xl"
          >
            <span>
              PARTNER: <strong className="uppercase">{referralCode}</strong>
            </span>
            <button
              type="button"
              onClick={clearReferral}
              aria-label="Quitar referido"
              className="rounded-full p-0.5 hover:bg-volt/20"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        )}
      </header>

      {/* ALWAYS FIXED Mobile iOS Bottom Tab Dock — never moves */}
      <nav
        aria-label="Barra inferior fija estilo iOS"
        className="fixed bottom-3.5 left-1/2 z-40 w-[calc(100%-24px)] max-w-md -translate-x-1/2 md:hidden"
      >
        <div className="ios-glass-strong grid grid-cols-5 items-center gap-1 rounded-[28px] p-1.5">
          {navItems.map((item) => {
            const active = isRouteActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[10px] font-semibold transition-colors ${
                  active ? 'text-carbon' : 'text-ash'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="ios-dock-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="ios-volt-glow absolute inset-0 rounded-2xl bg-volt"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10 truncate">{item.mobileLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
