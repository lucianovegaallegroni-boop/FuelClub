import { EmbedPlayground } from '@/components/EmbedPlayground';

export const metadata = {
  title: 'Embeber Catálogo & API — FUEL CLUB Panamá',
  description:
    'Incrusta el catálogo de FUEL CLUB en cualquier sitio web externo usando nuestro Web Component con Shadow DOM o nuestra API REST pública.',
};

export default function EmbedPage() {
  return <EmbedPlayground />;
}
