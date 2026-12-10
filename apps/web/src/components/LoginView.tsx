'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, KeyRound, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';

export function LoginView({ demoEmail }: { demoEmail: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'No se pudo iniciar sesión.');
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Error de conexión. Intenta nuevamente.');
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail(demoEmail);
    setPassword('fuelclub2026');
    setError(null);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md items-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 340, damping: 28 }}
        className="ios-glass-strong relative w-full overflow-hidden rounded-[32px] p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-volt/18 blur-[70px]"
        />

        <div className="relative text-center">
          <div className="ios-volt-glow mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-volt text-carbon">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-volt">
            FUEL CLUB // ADMIN CONSOLE
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-bone sm:text-3xl">
            Iniciar sesión
          </h1>
          <p className="mt-1.5 text-xs text-ash">
            Administra productos del catálogo, stock, precios y combos en tiempo
            real.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-mono text-[10px] uppercase tracking-wider text-ash"
            >
              Correo administrador
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@fuelclub.pa"
                className="h-12 w-full rounded-2xl border border-white/12 bg-black/45 pl-10 pr-4 text-sm text-bone placeholder:text-ash focus:border-volt focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[10px] uppercase tracking-wider text-ash"
            >
              Contraseña
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="h-12 w-full rounded-2xl border border-white/12 bg-black/45 pl-10 pr-4 text-sm text-bone placeholder:text-ash focus:border-volt focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-signal/40 bg-signal/15 px-3.5 py-2.5 text-xs font-medium text-bone"
            >
              {error}
            </motion.div>
          )}

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.97 }}
            className="ios-volt-glow flex h-12 w-full items-center justify-center gap-2 rounded-full bg-volt text-sm font-extrabold text-carbon disabled:opacity-60"
          >
            {loading ? 'Verificando...' : 'Entrar al panel'}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </motion.button>
        </form>

        {/* Demo credentials helper */}
        <div className="relative mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-volt">
              <KeyRound className="h-3.5 w-3.5" />
              Credenciales demo
            </span>
            <button
              type="button"
              onClick={fillDemo}
              className="ios-glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold text-bone hover:border-volt hover:text-volt"
            >
              <Sparkles className="h-3 w-3 text-volt" />
              Autocompletar
            </button>
          </div>
          <div className="mt-2 space-y-1 font-mono text-[11px] text-ash">
            <p>
              Correo: <strong className="text-bone">{demoEmail}</strong>
            </p>
            <p>
              Clave: <strong className="text-bone">fuelclub2026</strong>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
