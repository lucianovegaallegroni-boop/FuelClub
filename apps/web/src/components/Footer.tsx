import Link from 'next/link';
import { BRAND_META } from '@fuel-club/shared';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-black/30 pb-24 backdrop-blur-xl md:pb-8">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-volt font-mono text-xs font-extrabold text-carbon">
              FC
            </span>
            <span className="font-display text-base font-bold tracking-tight text-bone">
              FUEL <span className="text-volt">CLUB</span>
            </span>
          </div>
          <p className="mt-3 max-w-sm text-xs leading-relaxed text-ash">
            {BRAND_META.tagline} Suplementos originales y equipamiento urbano de
            gimnasio en Panamá.
          </p>
          <p className="mt-3 font-mono text-[11px] text-ash">
            YAPPY: <span className="text-volt">{BRAND_META.yappyHandle}</span> ·
            IG: <span className="text-bone">{BRAND_META.instagramHandle}</span>
          </p>
        </div>

        <div>
          <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-bone">
            Vistas
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-ash">
            <li>
              <Link href="/" className="transition-colors hover:text-volt">
                Inicio
              </Link>
            </li>
            <li>
              <Link href="/catalogo" className="transition-colors hover:text-volt">
                Catálogo
              </Link>
            </li>
            <li>
              <Link href="/combos" className="transition-colors hover:text-volt">
                Combos &amp; Packs
              </Link>
            </li>
            <li>
              <Link href="/embed" className="transition-colors hover:text-volt">
                Embeber / API
              </Link>
            </li>
            <li>
              <Link href="/admin" className="transition-colors hover:text-volt">
                Panel Admin
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-bone">
            Developers &amp; Partners
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-ash">
            <li>
              <a
                href="/api/v1/products"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-volt"
              >
                GET /api/v1/products
              </a>
            </li>
            <li>
              <a
                href="/embed/catalog.js"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-volt"
              >
                SDK /embed/catalog.js
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 pt-4 text-center font-mono text-[10px] text-ash">
        © {new Date().getFullYear()} FUEL CLUB PANAMÁ · LIQUID GLASS APP EXPERIENCE
      </div>
    </footer>
  );
}
