import { redirect } from 'next/navigation';
import { getRoleHomePath } from '@fuel-club/shared';
import { getCurrentUser } from '@/lib/auth';
import { DEMO_ACCOUNTS } from '@/lib/users-store';
import { isSupabaseConfigured, SUPABASE_URL } from '@/lib/supabase/config';
import { LoginView } from '@/components/LoginView';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Acceso & Registro — FUEL CLUB Panamá',
  description: 'Inicia sesión o crea tu cuenta en FUEL CLUB Panamá.',
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(getRoleHomePath(user.role));
  }

  return (
    <LoginView
      supabaseConfigured={isSupabaseConfigured()}
      supabaseUrl={SUPABASE_URL}
      demoAccounts={DEMO_ACCOUNTS}
    />
  );
}
