import type { CatalogApiResponse, Product } from '@fuel-club/shared';

const SCRIPT_ORIGIN = (() => {
  try {
    const current = document.currentScript as HTMLScriptElement | null;
    if (current?.src) {
      return new URL(current.src).origin;
    }
  } catch {
    // Fallback below
  }
  return typeof window !== 'undefined' ? window.location.origin : '';
})();

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

const CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'Todo' },
  { id: 'suplementos', label: 'Suplementos' },
  { id: 'accesorios', label: 'Accesorios' },
  { id: 'combos', label: 'Combos' },
];

class FuelClubCatalogElement extends HTMLElement {
  static observedAttributes = [
    'api-url',
    'store-url',
    'category',
    'goal',
    'theme',
    'limit',
    'ref',
    'show-filters',
    'title',
  ];

  private shadow: ShadowRoot;
  private products: Product[] = [];
  private activeCategory = 'all';
  private loading = true;
  private errorMessage: string | null = null;
  private fetchSeq = 0;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });
  }

  connectedCallback(): void {
    this.activeCategory = this.getAttribute('category') || 'all';
    this.render();
    void this.loadProducts();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (name === 'category') {
      this.activeCategory = newValue || 'all';
    }
    if (this.isConnected) {
      if (name === 'theme' || name === 'title' || name === 'show-filters' || name === 'ref') {
        this.render();
      } else {
        void this.loadProducts();
      }
    }
  }

  private getStoreUrl(): string {
    const attr = this.getAttribute('store-url');
    return (attr || SCRIPT_ORIGIN || window.location.origin).replace(/\/$/, '');
  }

  private getApiBaseUrl(): string {
    const attr = this.getAttribute('api-url');
    if (attr) return attr.replace(/\/$/, '');
    return `${this.getStoreUrl()}/api/v1/products`;
  }

  private getTheme(): 'dark' | 'light' {
    return this.getAttribute('theme') === 'light' ? 'light' : 'dark';
  }

  private showFilters(): boolean {
    return this.getAttribute('show-filters') !== 'false';
  }

  private resolveImageUrl(imageUrl: string): string {
    if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
    return `${this.getStoreUrl()}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  }

  private buildProductUrl(product: Product): string {
    const base = `${this.getStoreUrl()}/producto/${encodeURIComponent(product.slug)}`;
    const ref = this.getAttribute('ref')?.trim();
    if (!ref) return base;
    return `${base}?ref=${encodeURIComponent(ref)}`;
  }

  private async loadProducts(): Promise<void> {
    const seq = ++this.fetchSeq;
    this.loading = true;
    this.errorMessage = null;
    this.render();

    try {
      const url = new URL(this.getApiBaseUrl());
      if (this.activeCategory && this.activeCategory !== 'all') {
        url.searchParams.set('category', this.activeCategory);
      }
      const goal = this.getAttribute('goal');
      if (goal && goal !== 'all') {
        url.searchParams.set('goal', goal);
      }
      const limit = this.getAttribute('limit');
      if (limit && Number(limit) > 0) {
        url.searchParams.set('limit', String(Number(limit)));
      }

      const response = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json()) as CatalogApiResponse;
      if (seq !== this.fetchSeq) return;

      this.products = Array.isArray(data.products) ? data.products : [];
      this.loading = false;
      this.render();
    } catch (err) {
      if (seq !== this.fetchSeq) return;
      this.loading = false;
      this.errorMessage =
        err instanceof Error
          ? `No pudimos cargar el catálogo de FUEL CLUB (${err.message}).`
          : 'No pudimos cargar el catálogo de FUEL CLUB.';
      this.render();
    }
  }

  private getStyles(theme: 'dark' | 'light'): string {
    const isLight = theme === 'light';
    const bg = isLight
      ? 'linear-gradient(145deg, rgba(255,255,255,0.78), rgba(244,244,240,0.68))'
      : 'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.025))';
    const surface = isLight
      ? 'rgba(255, 255, 255, 0.72)'
      : 'rgba(255, 255, 255, 0.05)';
    const border = isLight ? 'rgba(10,10,11,0.1)' : 'rgba(255,255,255,0.13)';
    const text = isLight ? '#0A0A0B' : '#F5F5F2';
    const muted = isLight ? '#52525B' : '#A1A1AA';
    const chipBg = isLight ? 'rgba(10,10,11,0.06)' : 'rgba(255,255,255,0.07)';
    const accent = '#C8FF00';
    const accentText = '#0A0A0B';
    const ctaBg = isLight ? '#0A0A0B' : '#C8FF00';
    const ctaText = isLight ? '#F5F5F2' : '#0A0A0B';

    return `
      :host {
        display: block;
        font-family: -apple-system, BlinkMacSystemFont, Inter, "Segoe UI", Roboto, sans-serif;
        color: ${text};
        box-sizing: border-box;
      }
      *, *::before, *::after { box-sizing: border-box; }
      .fc-root {
        background: ${bg};
        backdrop-filter: blur(28px) saturate(185%);
        -webkit-backdrop-filter: blur(28px) saturate(185%);
        border: 1px solid ${border};
        border-radius: 26px;
        padding: 22px;
        box-shadow: 0 24px 50px -16px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255,255,255,0.22);
      }
      .fc-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 18px;
        padding-bottom: 16px;
        border-bottom: 1px solid ${border};
      }
      .fc-brand-row {
        display: flex;
        align-items: center;
        gap: 11px;
      }
      .fc-mark {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: ${accent};
        color: ${accentText};
        font-weight: 900;
        font-size: 12px;
        letter-spacing: 0.06em;
        width: 34px;
        height: 34px;
        border-radius: 999px;
        box-shadow: 0 8px 20px -4px rgba(200,255,0,0.45);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      }
      .fc-title {
        margin: 0;
        font-size: 18px;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: ${text};
      }
      .fc-sub {
        margin: 2px 0 0;
        font-size: 12px;
        color: ${muted};
      }
      .fc-filters {
        display: flex;
        flex-wrap: nowrap;
        gap: 6px;
        padding: 4px;
        border-radius: 999px;
        border: 1px solid ${border};
        background: ${chipBg};
        max-width: 100%;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
      }
      .fc-filters::-webkit-scrollbar {
        display: none;
      }
      .fc-tab {
        appearance: none;
        border: 0;
        background: transparent;
        color: ${muted};
        font-size: 12px;
        font-weight: 700;
        padding: 7px 14px;
        border-radius: 999px;
        white-space: nowrap;
        flex: 0 0 auto;
        cursor: pointer;
        transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .fc-tab:hover {
        color: ${text};
      }
      .fc-tab[data-active="true"] {
        background: ${accent};
        color: ${accentText};
        box-shadow: 0 6px 16px -4px rgba(200,255,0,0.45);
      }
      .fc-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
        gap: 14px;
      }
      .fc-card {
        background: ${surface};
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid ${border};
        border-radius: 22px;
        padding: 10px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.22s ease, box-shadow 0.32s ease;
      }
      .fc-card:hover {
        transform: translateY(-4px) scale(1.01);
        border-color: rgba(200,255,0,0.55);
        box-shadow: 0 18px 36px -12px rgba(0, 0, 0, 0.45);
      }
      .fc-img-wrap {
        position: relative;
        aspect-ratio: 15 / 13;
        background: #0D0D10;
        border-radius: 15px;
        overflow: hidden;
      }
      .fc-img-wrap img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .fc-card:hover .fc-img-wrap img {
        transform: scale(1.05);
      }
      .fc-body {
        padding: 12px 6px 4px;
        display: flex;
        flex-direction: column;
        flex: 1;
        gap: 6px;
      }
      .fc-brand {
        font-size: 10px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: ${muted};
      }
      .fc-name {
        margin: 0;
        font-size: 15px;
        font-weight: 700;
        line-height: 1.25;
        color: ${text};
      }
      .fc-desc {
        margin: 0;
        font-size: 12px;
        line-height: 1.45;
        color: ${muted};
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .fc-footer {
        margin-top: auto;
        padding-top: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        border-top: 1px solid ${border};
      }
      .fc-price-wrap {
        display: flex;
        align-items: baseline;
        gap: 6px;
      }
      .fc-price {
        font-size: 17px;
        font-weight: 800;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        color: ${text};
      }
      .fc-compare {
        font-size: 12px;
        color: ${muted};
        text-decoration: line-through;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      }
      .fc-cta {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: ${ctaBg};
        color: ${ctaText};
        text-decoration: none;
        font-size: 12px;
        font-weight: 800;
        padding: 8px 13px;
        border-radius: 999px;
        white-space: nowrap;
        transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.15s ease;
      }
      .fc-cta:hover {
        transform: scale(1.04);
      }
      .fc-cta:active {
        transform: scale(0.95);
      }
      .fc-powered {
        margin-top: 16px;
        padding-top: 12px;
        border-top: 1px solid ${border};
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        color: ${muted};
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      }
      .fc-powered a {
        color: ${text};
        text-decoration: none;
        font-weight: 700;
      }
      .fc-powered a:hover {
        text-decoration: underline;
      }
      .fc-state {
        padding: 32px 16px;
        text-align: center;
        color: ${muted};
        font-size: 13px;
      }
      .fc-retry {
        margin-top: 10px;
        background: ${accent};
        color: ${accentText};
        border: 0;
        border-radius: 999px;
        padding: 8px 16px;
        font-weight: 700;
        cursor: pointer;
      }
      .fc-skeleton {
        height: 280px;
        border-radius: 22px;
        background: ${surface};
        border: 1px solid ${border};
        opacity: 0.55;
      }
      @media (max-width: 520px) {
        .fc-root {
          padding: 14px;
          border-radius: 20px;
        }
        .fc-header {
          flex-direction: column;
          align-items: stretch;
          gap: 10px;
          margin-bottom: 14px;
          padding-bottom: 12px;
        }
        .fc-title {
          font-size: 16px;
        }
        .fc-filters {
          width: 100%;
          justify-content: flex-start;
        }
        .fc-tab {
          padding: 7px 12px;
          font-size: 11px;
        }
        .fc-powered {
          flex-direction: column;
          align-items: flex-start;
        }
      }
    `;
  }

  private render(): void {
    const theme = this.getTheme();
    const title = this.getAttribute('title') || 'FUEL CLUB — Catálogo Oficial';
    const ref = this.getAttribute('ref')?.trim();
    const storeUrl = this.getStoreUrl();
    const isExternalOrigin = storeUrl !== window.location.origin;
    const linkTarget = isExternalOrigin ? ' target="_blank" rel="noopener noreferrer"' : '';

    let contentHtml = '';
    if (this.loading) {
      contentHtml = `
        <div class="fc-grid" aria-busy="true">
          <div class="fc-skeleton"></div>
          <div class="fc-skeleton"></div>
          <div class="fc-skeleton"></div>
          <div class="fc-skeleton"></div>
        </div>
      `;
    } else if (this.errorMessage) {
      contentHtml = `
        <div class="fc-state">
          <div>${escapeHtml(this.errorMessage)}</div>
          <button type="button" class="fc-retry" data-action="retry">Reintentar</button>
        </div>
      `;
    } else if (this.products.length === 0) {
      contentHtml = `
        <div class="fc-state">
          No hay productos disponibles para este filtro en este momento.
        </div>
      `;
    } else {
      contentHtml = `
        <div class="fc-grid">
          ${this.products
            .map((product) => {
              const imgSrc = escapeHtml(this.resolveImageUrl(product.imageUrl));
              const href = escapeHtml(this.buildProductUrl(product));
              return `
                <article class="fc-card">
                  <a class="fc-img-wrap" href="${href}"${linkTarget}>
                    <img src="${imgSrc}" alt="${escapeHtml(product.name)}" loading="lazy" />
                  </a>
                  <div class="fc-body">
                    <div class="fc-brand">${escapeHtml(product.brand)}</div>
                    <h3 class="fc-name">${escapeHtml(product.name)}</h3>
                    <p class="fc-desc">${escapeHtml(product.shortDescription)}</p>
                    <div class="fc-footer">
                      <div class="fc-price-wrap">
                        <span class="fc-price">${formatPrice(product.priceUsd)}</span>
                        ${
                          product.compareAtPriceUsd
                            ? `<span class="fc-compare">${formatPrice(product.compareAtPriceUsd)}</span>`
                            : ''
                        }
                      </div>
                      <a class="fc-cta" href="${href}"${linkTarget}>Comprar →</a>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;
    }

    const filtersHtml = this.showFilters()
      ? `
        <div class="fc-filters" role="tablist" aria-label="Categorías FUEL CLUB">
          ${CATEGORIES.map(
            (cat) => `
              <button
                type="button"
                class="fc-tab"
                data-category="${cat.id}"
                data-active="${this.activeCategory === cat.id ? 'true' : 'false'}"
              >
                ${cat.label}
              </button>
            `,
          ).join('')}
        </div>
      `
      : '';

    const fullStoreHref = ref
      ? `${storeUrl}/?ref=${encodeURIComponent(ref)}`
      : `${storeUrl}/`;

    this.shadow.innerHTML = `
      <style>${this.getStyles(theme)}</style>
      <section class="fc-root" aria-label="Catálogo FUEL CLUB">
        <header class="fc-header">
          <div class="fc-brand-row">
            <span class="fc-mark">FC</span>
            <div>
              <h2 class="fc-title">${escapeHtml(title)}</h2>
              <p class="fc-sub">Suplementos originales &amp; gear · Envíos en todo Panamá (USD)</p>
            </div>
          </div>
          ${filtersHtml}
        </header>
        ${contentHtml}
        <footer class="fc-powered">
          <span>Powered by <a href="${escapeHtml(fullStoreHref)}"${linkTarget}>FUEL CLUB PANAMÁ</a>${
            ref ? ` · Partner: ${escapeHtml(ref)}` : ''
          }</span>
          <a href="${escapeHtml(fullStoreHref)}"${linkTarget}>Ver tienda completa →</a>
        </footer>
      </section>
    `;

    this.shadow.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCat = btn.dataset.category || 'all';
        if (nextCat !== this.activeCategory) {
          this.activeCategory = nextCat;
          void this.loadProducts();
        }
      });
    });

    const retryBtn = this.shadow.querySelector<HTMLButtonElement>('[data-action="retry"]');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        void this.loadProducts();
      });
    }
  }
}

if (typeof window !== 'undefined' && !customElements.get('fuel-club-catalog')) {
  customElements.define('fuel-club-catalog', FuelClubCatalogElement);
}

declare global {
  interface Window {
    FuelClubEmbed?: {
      version: string;
      tagName: string;
    };
  }
}

if (typeof window !== 'undefined') {
  window.FuelClubEmbed = {
    version: '0.1.0',
    tagName: 'fuel-club-catalog',
  };
}
