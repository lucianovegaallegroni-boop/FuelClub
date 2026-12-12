'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  Check,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  User,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { ROLE_META, type UserProfile, type UserRole } from '@fuel-club/shared';

interface AdminUsersPanelProps {
  initialUsers: UserProfile[];
  currentUserId: string;
  onNotify: (msg: string) => void;
}

const ROLE_FILTERS: Array<{ id: 'all' | UserRole; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'admin', label: 'Admins' },
  { id: 'vendedor', label: 'Vendedores' },
  { id: 'cliente', label: 'Clientes' },
];

const ROLE_BADGE_STYLE: Record<UserRole, string> = {
  admin: 'bg-volt/15 text-volt',
  vendedor: 'bg-sky-400/15 text-sky-300',
  cliente: 'bg-white/10 text-bone',
};

export function AdminUsersPanel({
  initialUsers,
  currentUserId,
  onNotify,
}: AdminUsersPanelProps) {
  const [users, setUsers] = useState<UserProfile[]>(initialUsers);
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // New user form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('vendedor');
  const [referralCode, setReferralCode] = useState('');
  const [commissionRate, setCommissionRate] = useState('10');
  const [gymOrBrand, setGymOrBrand] = useState('');

  const counts = useMemo(() => {
    return {
      total: users.length,
      admins: users.filter((u) => u.role === 'admin').length,
      vendedores: users.filter((u) => u.role === 'vendedor').length,
      clientes: users.filter((u) => u.role === 'cliente').length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.referralCode || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, roleFilter, query]);

  const resetModal = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setPhone('');
    setRole('vendedor');
    setReferralCode('');
    setCommissionRate('10');
    setGymOrBrand('');
    setFormError(null);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          password,
          phone,
          role,
          referralCode: role === 'vendedor' ? referralCode : undefined,
          commissionRate:
            role === 'vendedor' ? Number(commissionRate || 10) : 0,
          gymOrBrand: role === 'vendedor' ? gymOrBrand : undefined,
        }),
      });

      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        setFormError(data.error || 'No se pudo crear el usuario.');
        setSaving(false);
        return;
      }

      setUsers((prev) => [data.user!, ...prev]);
      setModalOpen(false);
      resetModal();
      onNotify(`Usuario ${data.user.fullName} (${data.user.role}) creado.`);
    } catch {
      setFormError('Error de red al crear usuario.');
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (target: UserProfile, nextRole: UserRole) => {
    if (target.role === nextRole) return;
    try {
      const res = await fetch(`/api/admin/users/${target.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        onNotify(data.error || 'No se pudo cambiar el rol.');
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? data.user! : u)),
      );
      onNotify(`Rol de ${data.user.fullName} actualizado a ${nextRole}.`);
    } catch {
      onNotify('Error de conexión al actualizar rol.');
    }
  };

  const handleToggleActive = async (target: UserProfile) => {
    try {
      const res = await fetch(`/api/admin/users/${target.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !target.isActive }),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        onNotify(data.error || 'No se pudo cambiar el estado.');
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? data.user! : u)),
      );
      onNotify(
        data.user.isActive
          ? `${data.user.fullName} activado.`
          : `${data.user.fullName} desactivado.`,
      );
    } catch {
      onNotify('Error de conexión.');
    }
  };

  const handleDeleteUser = async (target: UserProfile) => {
    try {
      const res = await fetch(`/api/admin/users/${target.id}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify(data.error || 'No se pudo eliminar el usuario.');
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      onNotify(`Usuario ${target.fullName} eliminado.`);
    } catch {
      onNotify('Error de red al eliminar.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Users KPI Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Usuarios', value: counts.total, accent: 'text-bone' },
          { label: 'Administradores', value: counts.admins, accent: 'text-volt' },
          { label: 'Vendedores', value: counts.vendedores, accent: 'text-sky-300' },
          { label: 'Clientes', value: counts.clientes, accent: 'text-emerald-300' },
        ].map((kpi) => (
          <div key={kpi.label} className="ios-glass rounded-[22px] p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-ash">
              {kpi.label}
            </p>
            <p className={`mt-1 font-mono text-2xl font-extrabold ${kpi.accent}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </section>

      {/* Filter & Create Bar */}
      <section className="ios-glass flex flex-col gap-3 rounded-[24px] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-full overflow-x-auto rounded-full border border-white/10 bg-black/35 p-1">
          {ROLE_FILTERS.map((item) => {
            const active = roleFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoleFilter(item.id)}
                className={`relative shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                  active ? 'text-carbon' : 'text-ash hover:text-bone'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-user-role-pill"
                    className="ios-volt-glow absolute inset-0 rounded-full bg-volt"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar nombre, correo o ref..."
              className="h-10 w-full rounded-full border border-white/12 bg-black/45 pl-10 pr-4 text-xs text-bone placeholder:text-ash focus:border-volt focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              resetModal();
              setModalOpen(true);
            }}
            className="ios-volt-glow inline-flex h-10 items-center gap-1.5 rounded-full bg-volt px-4 text-xs font-extrabold text-carbon"
          >
            <Plus className="h-4 w-4" />
            Crear Usuario
          </button>
        </div>
      </section>

      {/* Users List */}
      <section className="space-y-3">
        {filteredUsers.map((u) => {
          const isSelf = u.id === currentUserId;
          const RoleIcon =
            u.role === 'admin'
              ? ShieldCheck
              : u.role === 'vendedor'
                ? Briefcase
                : User;
          return (
            <article
              key={u.id}
              className="ios-glass flex flex-col gap-4 rounded-[24px] p-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 ${ROLE_BADGE_STYLE[u.role]}`}
                >
                  <RoleIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${ROLE_BADGE_STYLE[u.role]}`}
                    >
                      {ROLE_META[u.role].label}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                        u.isActive
                          ? 'bg-emerald-400/15 text-emerald-300'
                          : 'bg-signal/20 text-signal'
                      }`}
                    >
                      {u.isActive ? 'ACTIVO' : 'INACTIVO'}
                    </span>
                    {isSelf && (
                      <span className="rounded-full border border-volt/30 px-2 py-0.5 font-mono text-[10px] text-volt">
                        TÚ
                      </span>
                    )}
                    {u.referralCode && (
                      <span className="rounded-full bg-white/8 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                        ref: {u.referralCode} · {u.commissionRate}%
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1 truncate font-display text-base font-bold text-bone">
                    {u.fullName}
                  </h3>
                  <p className="truncate font-mono text-xs text-ash">
                    {u.email} {u.phone ? `· ${u.phone}` : ''}{' '}
                    {u.gymOrBrand ? `· ${u.gymOrBrand}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Rol de ${u.fullName}`}
                  disabled={isSelf}
                  value={u.role}
                  onChange={(e) =>
                    handleRoleChange(u, e.target.value as UserRole)
                  }
                  className="h-9 rounded-full border border-white/15 bg-black/60 px-3 font-mono text-xs font-bold text-bone focus:border-volt focus:outline-none disabled:opacity-50"
                >
                  <option value="admin">Admin (/admin)</option>
                  <option value="vendedor">Vendedor (/vendedor)</option>
                  <option value="cliente">Cliente (/cuenta)</option>
                </select>

                <button
                  type="button"
                  disabled={isSelf}
                  onClick={() => handleToggleActive(u)}
                  title={u.isActive ? 'Desactivar cuenta' : 'Activar cuenta'}
                  className="ios-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-bone hover:border-volt disabled:opacity-40"
                >
                  {u.isActive ? (
                    <>
                      <UserX className="h-3.5 w-3.5 text-amber-300" />
                      Pausar
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-3.5 w-3.5 text-emerald-300" />
                      Activar
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isSelf}
                  onClick={() => handleDeleteUser(u)}
                  title="Eliminar usuario"
                  className="ios-glass-pill flex h-9 w-9 items-center justify-center rounded-full text-ash hover:border-signal hover:text-signal disabled:opacity-35"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Create User Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="ios-glass-strong relative w-full max-w-lg rounded-[30px] p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-volt">
                    CONTROL DE ACCESO (RBAC)
                  </p>
                  <h2 className="font-display text-xl font-bold text-bone">
                    Crear nuevo usuario
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-ash hover:text-bone"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateUser} className="mt-5 space-y-3.5">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Rol asignado
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {(['admin', 'vendedor', 'cliente'] as const).map((r) => {
                      const active = role === r;
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRole(r)}
                          className={`rounded-2xl border px-3 py-2 text-xs font-bold transition-colors ${
                            active
                              ? 'border-volt bg-volt text-carbon'
                              : 'border-white/12 bg-black/40 text-ash hover:text-bone'
                          }`}
                        >
                          {ROLE_META[r].shortLabel}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-[11px] text-ash">
                    {ROLE_META[role].description}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Nombre completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. Luis Navarro"
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-black/45 px-3 text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Correo *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="luis@gym.pa"
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-black/45 px-3 text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Contraseña inicial *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mín. 6 caracteres"
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-black/45 px-3 text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-ash">
                      Teléfono WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+507 6000-0000"
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-black/45 px-3 text-sm text-bone focus:border-volt focus:outline-none"
                    />
                  </div>
                </div>

                {role === 'vendedor' && (
                  <div className="grid gap-3 rounded-2xl border border-sky-400/20 bg-sky-400/5 p-3 sm:grid-cols-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-sky-300">
                        Código ?ref=
                      </label>
                      <input
                        type="text"
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value)}
                        placeholder="coach-luis-pty"
                        className="mt-1 h-9 w-full rounded-xl border border-white/12 bg-black/50 px-2.5 font-mono text-xs text-bone focus:border-volt focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-sky-300">
                        Comisión (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={50}
                        step="0.5"
                        value={commissionRate}
                        onChange={(e) => setCommissionRate(e.target.value)}
                        className="mt-1 h-9 w-full rounded-xl border border-white/12 bg-black/50 px-2.5 font-mono text-xs text-bone focus:border-volt focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-sky-300">
                        Gym / Marca
                      </label>
                      <input
                        type="text"
                        value={gymOrBrand}
                        onChange={(e) => setGymOrBrand(e.target.value)}
                        placeholder="Iron Box PTY"
                        className="mt-1 h-9 w-full rounded-xl border border-white/12 bg-black/50 px-2.5 text-xs text-bone focus:border-volt focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {formError && (
                  <div className="rounded-xl border border-signal/40 bg-signal/15 px-3 py-2 text-xs text-bone">
                    {formError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="ios-glass-pill rounded-full px-4 py-2 text-xs font-bold text-ash hover:text-bone"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="ios-volt-glow inline-flex items-center gap-1.5 rounded-full bg-volt px-5 py-2 text-xs font-extrabold text-carbon disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {saving ? 'Creando...' : 'Guardar Usuario'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
