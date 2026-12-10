import type { Product } from './types';

function escapeXml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function renderSilhouette(product: Product): string {
  const accent = escapeXml(product.accentColor);
  const shortBrand = escapeXml(product.brand.toUpperCase().slice(0, 18));
  const shortName = escapeXml(product.name.toUpperCase().slice(0, 22));
  const sku = escapeXml(product.sku);

  switch (product.visualStyle) {
    case 'protein-tub':
      return `
        <rect x="170" y="92" width="260" height="36" rx="8" fill="#232329" stroke="#383842" stroke-width="2"/>
        <rect x="184" y="128" width="232" height="14" fill="#18181D"/>
        <rect x="155" y="142" width="290" height="310" rx="22" fill="#151519" stroke="#2D2D35" stroke-width="2"/>
        <rect x="155" y="200" width="290" height="168" fill="#1C1C22"/>
        <rect x="155" y="200" width="12" height="168" fill="${accent}"/>
        <text x="190" y="242" fill="${accent}" font-family="monospace" font-size="14" font-weight="700" letter-spacing="2">${shortBrand}</text>
        <text x="190" y="282" fill="#F4F4F0" font-family="system-ui, sans-serif" font-size="22" font-weight="800">${shortName}</text>
        <rect x="190" y="306" width="108" height="28" rx="4" fill="${accent}"/>
        <text x="202" y="325" fill="#0A0A0B" font-family="monospace" font-size="13" font-weight="700">WHEY SERIES</text>
        <text x="190" y="424" fill="#71717A" font-family="monospace" font-size="12">${sku} // ORIGINAL</text>
      `;

    case 'creatine-jar':
    case 'preworkout-tub':
    case 'electrolytes-tub':
      return `
        <rect x="186" y="136" width="228" height="34" rx="8" fill="#24242B" stroke="#3B3B45" stroke-width="2"/>
        <rect x="172" y="170" width="256" height="260" rx="24" fill="#141418" stroke="#2E2E37" stroke-width="2"/>
        <rect x="172" y="218" width="256" height="150" fill="#1D1D23"/>
        <rect x="172" y="218" width="256" height="8" fill="${accent}"/>
        <text x="198" y="258" fill="${accent}" font-family="monospace" font-size="13" font-weight="700" letter-spacing="2">${shortBrand}</text>
        <text x="198" y="294" fill="#F4F4F0" font-family="system-ui, sans-serif" font-size="20" font-weight="800">${shortName}</text>
        <text x="198" y="338" fill="#A1A1AA" font-family="monospace" font-size="12">${escapeXml(product.servingsLabel.slice(0, 28))}</text>
        <text x="198" y="405" fill="#71717A" font-family="monospace" font-size="12">${sku}</text>
      `;

    case 'capsules-bottle':
      return `
        <rect x="232" y="114" width="136" height="32" rx="6" fill="${accent}"/>
        <path d="M236 146 L364 146 L386 196 L386 426 Q386 446 366 446 L234 446 Q214 446 214 426 L214 196 Z" fill="#15151A" stroke="#303039" stroke-width="2"/>
        <rect x="214" y="222" width="172" height="148" fill="#1E1E24"/>
        <text x="232" y="260" fill="${accent}" font-family="monospace" font-size="12" font-weight="700">${shortBrand}</text>
        <text x="232" y="296" fill="#F4F4F0" font-family="system-ui, sans-serif" font-size="18" font-weight="800">OMEGA-3</text>
        <text x="232" y="324" fill="#A1A1AA" font-family="monospace" font-size="12">90 SOFTGELS</text>
        <text x="232" y="418" fill="#71717A" font-family="monospace" font-size="11">${sku}</text>
      `;

    case 'shaker':
      return `
        <rect x="218" y="88" width="164" height="24" rx="6" fill="#26262E"/>
        <rect x="200" y="112" width="200" height="36" rx="10" fill="#1D1D24" stroke="#393944" stroke-width="2"/>
        <path d="M210 148 L390 148 L368 446 Q366 462 350 462 L250 462 Q234 462 232 446 Z" fill="#141418" stroke="#303039" stroke-width="2"/>
        <line x1="252" y1="210" x2="278" y2="210" stroke="#3F3F46" stroke-width="2"/>
        <line x1="252" y1="250" x2="270" y2="250" stroke="#3F3F46" stroke-width="2"/>
        <line x1="252" y1="290" x2="278" y2="290" stroke="#3F3F46" stroke-width="2"/>
        <text x="300" y="285" text-anchor="middle" fill="#F4F4F0" font-family="system-ui, sans-serif" font-size="24" font-weight="900" letter-spacing="2">FUEL</text>
        <text x="300" y="315" text-anchor="middle" fill="${accent}" font-family="system-ui, sans-serif" font-size="24" font-weight="900" letter-spacing="2">CLUB</text>
        <text x="300" y="346" text-anchor="middle" fill="#71717A" font-family="monospace" font-size="12">700 ML // STEALTH</text>
      `;

    case 'straps':
    case 'bands':
      return `
        <circle cx="255" cy="280" r="95" fill="none" stroke="#1E1E24" stroke-width="46"/>
        <circle cx="255" cy="280" r="95" fill="none" stroke="${accent}" stroke-width="6" stroke-dasharray="18 12"/>
        <circle cx="355" cy="295" r="85" fill="none" stroke="#27272F" stroke-width="38"/>
        <rect x="200" y="390" width="200" height="44" rx="8" fill="#141418" stroke="#2E2E36" stroke-width="2"/>
        <text x="300" y="417" text-anchor="middle" fill="#F4F4F0" font-family="monospace" font-size="14" font-weight="700">${shortName.slice(0, 18)}</text>
      `;

    case 'duffel':
      return `
        <path d="M225 215 Q300 130 375 215" fill="none" stroke="#3F3F46" stroke-width="14" stroke-linecap="round"/>
        <rect x="130" y="210" width="340" height="196" rx="34" fill="#15151A" stroke="#34343E" stroke-width="2"/>
        <line x1="160" y1="264" x2="440" y2="264" stroke="${accent}" stroke-width="4"/>
        <rect x="232" y="294" width="136" height="48" rx="6" fill="#0A0A0B" stroke="#2A2A32"/>
        <text x="300" y="324" text-anchor="middle" fill="${accent}" font-family="monospace" font-size="16" font-weight="800" letter-spacing="3">FUEL CLUB</text>
        <text x="300" y="384" text-anchor="middle" fill="#71717A" font-family="monospace" font-size="12">35L STREET DUFFEL</text>
      `;

    case 'combo-box':
      return `
        <rect x="132" y="160" width="336" height="270" rx="18" fill="#15151A" stroke="${accent}" stroke-width="2.5"/>
        <rect x="132" y="160" width="336" height="58" rx="18" fill="#1D1D24"/>
        <rect x="164" y="177" width="110" height="24" rx="4" fill="${accent}"/>
        <text x="176" y="194" fill="#0A0A0B" font-family="monospace" font-size="12" font-weight="800">CURATED PACK</text>
        <text x="164" y="272" fill="#F4F4F0" font-family="system-ui, sans-serif" font-size="28" font-weight="900">${shortName}</text>
        <text x="164" y="308" fill="#A1A1AA" font-family="monospace" font-size="13">${escapeXml(product.servingsLabel.slice(0, 34))}</text>
        <rect x="164" y="352" width="272" height="48" rx="8" fill="#0E0E11" stroke="#2A2A32"/>
        <text x="184" y="381" fill="${accent}" font-family="monospace" font-size="15" font-weight="700">FUEL CLUB // PANAMA DROP</text>
      `;
  }
}

export function generateProductSvg(product: Product): string {
  const accent = escapeXml(product.accentColor);
  const badge = product.badge ? escapeXml(product.badge) : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 560" width="600" height="560" role="img" aria-label="${escapeXml(product.name)}">
  <defs>
    <radialGradient id="bgGlow" cx="50%" cy="45%" r="60%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0A0A0B" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1E1E24" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="600" height="560" fill="#0D0D10"/>
  <rect width="600" height="560" fill="url(#grid)" opacity="0.55"/>
  <rect width="600" height="560" fill="url(#bgGlow)"/>
  <ellipse cx="300" cy="472" rx="150" ry="20" fill="#000000" opacity="0.6"/>
  ${renderSilhouette(product)}
  <text x="32" y="42" fill="#52525B" font-family="monospace" font-size="13" font-weight="700">FUEL CLUB // PTY</text>
  ${
    badge
      ? `<rect x="430" y="22" width="140" height="28" rx="4" fill="${accent}"/><text x="500" y="41" text-anchor="middle" fill="#0A0A0B" font-family="monospace" font-size="12" font-weight="800">${badge}</text>`
      : ''
  }
</svg>`;
}
