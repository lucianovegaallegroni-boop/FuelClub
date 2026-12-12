import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getAllProducts } from '@/lib/catalog-store';
import { getOrdersForCustomer } from '@/lib/users-store';
import { ClientPortal } from '@/components/ClientPortal';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Mi Cuenta — FUEL CLUB Panamá',
  description: 'Tu perfil fitness, favoritos, pedidos y recomendaciones personalizadas.',
};

export default async function ClientAccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const [orders, products] = await Promise.all([
    getOrdersForCustomer(user),
    Promise.resolve(getAllProducts()),
  ]);

  return (
    <ClientPortal initialUser={user} orders={orders} products={products} />
  );
}
