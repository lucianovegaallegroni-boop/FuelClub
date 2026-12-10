import { CatalogView } from '@/components/CatalogView';
import { getAllProducts } from '@/lib/catalog-store';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Catálogo — FUEL CLUB Panamá',
  description:
    'Explora suplementos deportivos originales y accesorios urbanos de gimnasio en Panamá.',
};

export default function CatalogoPage() {
  const catalogItems = getAllProducts().filter((p) => p.category !== 'combos');
  return <CatalogView products={catalogItems} />;
}
