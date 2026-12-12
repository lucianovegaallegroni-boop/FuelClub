'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  Database,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { GOAL_LABELS, type FitnessGoal, type UserRole } from '@fuel-club/shared';

interface LoginViewProps {
  supabaseConfigured: boolean;
  supabaseUrl: string;
  demoAccounts: {
    admin: { email: string; password: string };
    vendedor: { email: string; password: string };
    cliente: { email: string; password: string };
  };
}

type AuthMode = 'login' | 'register';

const GOALS = Object.keys(GOAL_LABELS) as FitnessGoal[];

export function LoginView({
  supabaseConfigured,
  supabaseUrl,
  demoAccounts,
}: LoginViewProps) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Ciudad de Panamá');
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal>('masa');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as {
        error?: string;
        redirectTo?: string;
      };
      if (!res.ok) {
        setError(data.error || 'No se pudo iniciar sesión.');
        setLoading(false);
        return;
      }

      window.dispatchEvent(new Event('fc-auth-changed'));
      router.push(data.redirectTo || '/cuenta');
      router.refresh();
    } catch {
      setError('Error de conexión. Intenta nuevamente.');
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          city,
          fitnessGoal,
          password,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        message?: string;
        requiresEmailConfirmation?: boolean;
        redirectTo?: string;
      };

      if (!res.ok) {
        setError(data.error || 'No se pudo crear la cuenta.');
        setLoading(false);
        return;
      }

      if (data.requiresEmailConfirmation) {
        setInfo(
          data.message ||
            'Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.',
        );
        setMode('login');
        setLoading(false);
        return;
      }

      window.dispatchEvent(new Event('fc-auth-changed'));
      router.push(data.redirectTo || '/cuenta');
      router.refresh();
    } catch {
      setError('Error de conexión al registrar cuenta.');
      setLoading(false);
    }
  };

  const fillDemo = (role: UserRole) => {
    setMode('login');
    setEmail(demoAccounts[role].email);
    setPassword(demoAccounts[role].password);
    setError(null);
    setInfo(null);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-lg items-center px-4 py-8">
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
            {mode === 'login' ? (
              <ShieldCheck className="h-7 w-7" />
            ) : (
              <UserPlus className="h-7 w-7" />
            )}
          </div>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-volt">
            FUEL CLUB // ACCESO POR ROL
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-bone sm:text-3xl">
            {mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta cliente'}
          </h1>
          <p className="mt-1.5 text-xs text-ash">
            {mode === 'login'
              ? 'Accede a tu área según tu rol: Admin, Vendedor o Cliente.'
              : 'Regístrate para guardar tu meta fitness, pedidos y envíos en Panamá.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="relative mt-6 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-black/40 p-1">
          {[
            { id: 'login' as const, label: 'Iniciar sesión' },
            { id: 'register' as const, label: 'Crear cuenta' },
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setError(null);
                  setInfo(null);
                }}
                className={`relative rounded-full py-2 text-xs font-bold transition-colors ${
                  active ? 'text-carbon' : 'text-ash hover:text-bone'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="ios-volt-glow absolute inset-0 rounded-full bg-volt"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="relative mt-6 space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="block font-mono text-[10px] uppercase tracking-wider text-ash"
              >
                Correo electrónico
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="h-12 w-full rounded-2xl border border-white/12 bg-black/45 pl-10 pr-4 text-sm text-bone placeholder:text-ash focus:border-volt focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block font-mono text-[10px] uppercase tracking-wider text-ash"
              >
                Contraseña
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
                <input
                  id="auth-password"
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
              <div className="rounded-2xl border border-signal/40 bg-signal/15 px-3.5 py-2.5 text-xs font-medium text-bone">
                {error}
              </div>
            )}
            {info && (
              <div className="rounded-2xl border border-volt/40 bg-volt/12 px-3.5 py-2.5 text-xs font-medium text-volt">
                {info}
              </div>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              className="ios-volt-glow flex h-12 w-full items-center justify-center gap-2 rounded-full bg-volt text-sm font-extrabold text-carbon disabled:opacity-60"
            >
              {loading ? 'Verificando...' : 'Entrar a mi área'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </motion.button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="relative mt-6 space-y-3.5">
            <div>
              <label
                htmlFor="reg-name"
                className="block font-mono text-[10px] uppercase tracking-wider text-ash"
              >
                Nombre completo
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej. Andrea Herrera"
                  className="h-11 w-full rounded-2xl border border-white/12 bg-black/45 pl-10 pr-4 text-sm text-bone placeholder:text-ash focus:border-volt focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-email"
                  className="block font-mono text-[10px] uppercase tracking-wider text-ash"
                >
                  Correo
                </label>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="andrea@mail.com"
                    className="h-11 w-full rounded-2xl border border-white/12 bg-black/45 pl-10 pr-3 text-sm text-bone placeholder:text-ash focus:border-volt focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-phone"
                  className="block font-mono text-[10px] uppercase tracking-wider text-ash"
                >
                  WhatsApp (Panamá)
                </label>
                <div className="relative mt-1">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+507 6000-0000"
                    className="h-11 w-full rounded-2xl border border-white/12 bg-black/45 pl-10 pr-3 text-sm text-bone placeholder:text-ash focus:border-volt focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-goal"
                  className="block font-mono text-[10px] uppercase tracking-wider text-ash"
                >
                  Tu objetivo fitness
                </label>
                <select
                  id="reg-goal"
                  value={fitnessGoal}
                  onChange={(e) => setFitnessGoal(e.target.value as FitnessGoal)}
                  className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/60 px-3.5 text-sm text-bone focus:border-volt focus:outline-none"
                >
                  {GOALS.map((g) => (
                    <option key={g} value={g}>
                      {GOAL_LABELS[g].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="reg-city"
                  className="block font-mono text-[10px] uppercase tracking-wider text-ash"
                >
                  Ciudad
                </label>
                <input
                  id="reg-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ciudad de Panamá"
                  className="mt-1 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 text-sm text-bone placeholder:text-ash focus:border-volt focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block font-mono text-[10px] uppercase tracking-wider text-ash"
              >
                Contraseña (mín. 6 caracteres)
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-2xl border border-white/12 bg-black/45 pl-10 pr-4 text-sm text-bone placeholder:text-ash focus:border-volt focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-signal/40 bg-signal/15 px-3.5 py-2.5 text-xs font-medium text-bone">
                {error}
              </div>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              className="ios-volt-glow flex h-12 w-full items-center justify-center gap-2 rounded-full bg-volt text-sm font-extrabold text-carbon disabled:opacity-60"
            >
              {loading ? 'Creando cuenta...' : 'Registrarme como Cliente'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </motion.button>
          </form>
        )}

        {/* Quick Demo Role Selector */}
        {!supabaseConfigured && (
          <div className="relative mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-volt">
                <KeyRound className="h-3.5 w-3.5" />
                Probar roles en 1 clic (Demo Local)
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(
                [
                  {
                    role: 'admin' as const,
                    label: 'Admin',
                    sub: '/admin',
                    icon: ShieldCheck,
                  },
                  {
                    role: 'vendedor' as const,
                    label: 'Vendedor',
                    sub: '/vendedor',
                    icon: Briefcase,
                  },
                  {
                    role: 'cliente' as const,
                    label: 'Cliente',
                    sub: '/cuenta',
                    icon: User,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => fillDemo(item.role)}
                    className="ios-glass-pill flex flex-col items-center gap-1 rounded-2xl px-2.5 py-2.5 text-center transition-colors hover:border-volt"
                  >
                    <Icon className="h-4 w-4 text-volt" />
                    <span className="text-xs font-bold text-bone">
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px] text-ash">
                      {item.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Supabase Status Footer */}
        <div className="relative mt-4 flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/35 px-3.5 py-2.5 font-mono text-[10px] text-ash">
          <span className="inline-flex items-center gap-1.5 truncate">
            <Database className="h-3.5 w-3.5 shrink-0 text-volt" />
            <span className="truncate">{supabaseUrl.replace('https://', '')}</span>
          </span>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-bold ${
              supabaseConfigured
                ? 'bg-volt/15 text-volt'
                : 'bg-amber-400/15 text-amber-300'
            }`}
          >
            <Sparkles className="h-2.5 w-2.5" />
            {supabaseConfigured ? 'SUPABASE LIVE' : 'DEMO LOCAL'}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
