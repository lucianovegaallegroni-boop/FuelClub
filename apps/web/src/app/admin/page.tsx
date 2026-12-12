import { redirect } from 'next/navigation';
import { getRoleHomePath } from '@fuel-club/shared';
import { getCurrentUser } from '@/lib/auth';
import { getAllProducts } from '@/lib/catalog-store';
import { getMarketplaceSettings } from '@/lib/marketplace-store';
import { getAllOrders, listAllUsers } from '@/lib/users-store';
import { AdminDashboard } from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Console — FUEL CLUB Panamá',
  description:
    'Administración de catálogo, comisiones editables por vendedor, moderación y usuarios/roles.',
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role !== 'admin') {
    redirect(getRoleHomePath(user.role));
  }

  const [products, users, orders, marketplaceSettings] = await Promise.all([
    Promise.resolve(getAllProducts({ includeUnapproved: true })),
    listAllUsers(),
    getAllOrders(),
    getMarketplaceSettings(),
  ]);

  return (
    <AdminDashboard
      initialProducts={products}
      initialUsers={users}
      initialOrders={orders}
      initialMarketplaceSettings={marketplaceSettings}
      adminEmail={user.email}
      currentUserId={user.id}
    />
  );
}
