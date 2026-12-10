import { redirect } from 'next/navigation';
import { DEMO_ADMIN, getAdminSession } from '@/lib/auth';
import { LoginView } from '@/components/LoginView';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Login — FUEL CLUB Panamá',
  description: 'Acceso al panel administrativo de FUEL CLUB Panamá.',
};

export default async function LoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect('/admin');
  }

  return <LoginView demoEmail={DEMO_ADMIN.email} />;
}
