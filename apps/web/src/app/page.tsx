import { HomeHubClient } from '@/components/HomeHubClient';
import { getAllProducts } from '@/lib/catalog-store';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const allProducts = getAllProducts();
  const catalogProducts = allProducts.filter((p) => p.category !== 'combos');
  const combos = allProducts.filter((p) => p.category === 'combos');
  const featuredDrops = catalogProducts.filter((p) => p.featured).slice(0, 3);

  return (
    <HomeHubClient
      featuredDrops={featuredDrops}
      catalogCount={catalogProducts.length}
      combosCount={combos.length}
    />
  );
}
