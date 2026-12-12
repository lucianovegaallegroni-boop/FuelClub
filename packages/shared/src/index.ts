export * from './types';
export * from './data';
export * from './artwork';

import type {
  CatalogFilter,
  FulfillmentMode,
  Product,
  UserRole,
} from './types';

export const FULFILLMENT_LABELS: Record<
  FulfillmentMode,
  { label: string; short: string; description: string }
> = {
  direct: {
    label: 'Despacho directo por vendedor',
    short: 'Directo',
    description:
      'El vendedor despacha directo al cliente en Panamá (motorizado o Uno Express).',
  },
  fulfillment: {
    label: 'Hub FUEL CLUB (Fulfillment)',
    short: 'Hub FUEL CLUB',
    description:
      'Stock almacenado en San Francisco, PTY; FUEL CLUB empaca y entrega.',
  },
  both: {
    label: 'Ambas modalidades (Híbrido)',
    short: 'Ambas opciones',
    description:
      'Permite despacho directo del vendedor y entregas desde Hub FUEL CLUB.',
  },
};

export const ROLE_META: Record<
  UserRole,
  {
    label: string;
    shortLabel: string;
    homePath: string;
    description: string;
  }
> = {
  admin: {
    label: 'Administrador',
    shortLabel: 'Admin',
    homePath: '/admin',
    description:
      'Control total de catálogo, comisiones por vendedor, aprobación de productos, logística y usuarios.',
  },
  vendedor: {
    label: 'Vendedor Marketplace',
    shortLabel: 'Vendedor',
    homePath: '/vendedor',
    description:
      'Publica y vende tus propios productos en FUEL CLUB, controla stock y revisa tus ventas netas.',
  },
  cliente: {
    label: 'Cliente',
    shortLabel: 'Mi Cuenta',
    homePath: '/cuenta',
    description:
      'Perfil fitness, recomendaciones personalizadas, favoritos e historial de pedidos.',
  },
};

export function getRoleHomePath(role: UserRole): string {
  return ROLE_META[role]?.homePath || '/cuenta';
}

export function filterProducts(
  products: Product[],
  filter: CatalogFilter = {},
): Product[] {
  let result = [...products];

  if (filter.category && filter.category !== 'all') {
    result = result.filter((p) => p.category === filter.category);
  }

  if (filter.goal && filter.goal !== 'all') {
    const targetGoal = filter.goal;
    result = result.filter((p) => p.goals.includes(targetGoal));
  }

  if (filter.brand) {
    const targetBrand = filter.brand.toLowerCase();
    result = result.filter((p) => p.brand.toLowerCase().includes(targetBrand));
  }

  if (filter.featured !== undefined) {
    result = result.filter((p) => p.featured === filter.featured);
  }

  if (filter.q && filter.q.trim().length > 0) {
    const query = filter.q.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.brand.toLowerCase().includes(query) ||
        p.shortDescription.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query),
    );
  }

  const offset = Math.max(0, filter.offset ?? 0);
  if (filter.limit !== undefined && filter.limit > 0) {
    result = result.slice(offset, offset + filter.limit);
  } else if (offset > 0) {
    result = result.slice(offset);
  }

  return result;
}

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
