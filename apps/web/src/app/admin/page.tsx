import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { getAllProducts } from '@/lib/catalog-store';
import { AdminDashboard } from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Console — FUEL CLUB Panamá',
  description: 'Administración de productos del catálogo y combos de FUEL CLUB.',
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/login');
  }

  const products = getAllProducts();
  return (
    <AdminDashboard
      initialProducts={products}
      adminEmail={session.email}
    />
  );
}
