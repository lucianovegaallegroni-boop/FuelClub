import { CombosView } from '@/components/CombosView';
import { getAllProducts } from '@/lib/catalog-store';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Combos & Packs — FUEL CLUB Panamá',
  description:
    'Stacks armados de suplementos y accesorios con descuento directo y envío gratis en Ciudad de Panamá.',
};

export default function CombosPage() {
  const combos = getAllProducts().filter((p) => p.category === 'combos');
  return <CombosView combos={combos} />;
}
