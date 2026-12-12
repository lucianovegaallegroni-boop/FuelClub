import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getAllProducts, getProductsByVendor } from '@/lib/catalog-store';
import { getMarketplaceSettings } from '@/lib/marketplace-store';
import { getOrdersForVendor } from '@/lib/users-store';
import { VendorPortal } from '@/components/VendorPortal';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Portal Vendedor — FUEL CLUB Panamá',
  description:
    'Publica tus productos, revisa la comisión de FUEL CLUB, tus ventas netas y tu logística.',
};

export default async function VendorPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role === 'cliente') {
    redirect('/cuenta');
  }

  const [orders, myProducts, catalogProducts, marketplaceSettings] =
    await Promise.all([
      getOrdersForVendor(user),
      Promise.resolve(getProductsByVendor(user.id)),
      Promise.resolve(getAllProducts()),
      getMarketplaceSettings(),
    ]);

  return (
    <VendorPortal
      user={user}
      orders={orders}
      initialMyProducts={myProducts}
      catalogProducts={catalogProducts}
      marketplaceSettings={marketplaceSettings}
    />
  );
}
