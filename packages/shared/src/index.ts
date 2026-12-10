export * from './types';
export * from './data';
export * from './artwork';

import type { CatalogFilter, Product } from './types';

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
