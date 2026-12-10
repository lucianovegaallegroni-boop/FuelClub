'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Code2, Copy, ExternalLink, Globe, Terminal } from 'lucide-react';

export function EmbedPlayground() {
  const [origin, setOrigin] = useState('http://localhost:3000');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [category, setCategory] = useState<'all' | 'suplementos' | 'accesorios' | 'combos'>('all');
  const [goal, setGoal] = useState<'all' | 'masa' | 'definicion' | 'energia' | 'recuperacion' | 'principiante'>('all');
  const [limit, setLimit] = useState('4');
  const [partnerRef, setPartnerRef] = useState('iron-hub-pty');
  const [showFilters, setShowFilters] = useState(true);
  const [copiedKey, setCopiedKey] = useState<'embed' | 'api' | null>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOrigin(window.location.origin);

    const scriptId = 'fuel-club-embed-sdk';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = '/embed/catalog.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    container.innerHTML = '';
    const el = document.createElement('fuel-club-catalog');
    el.setAttribute('api-url', `${origin}/api/v1/products`);
    el.setAttribute('store-url', origin);
    el.setAttribute('theme', theme);
    el.setAttribute('category', category);
    el.setAttribute('goal', goal);
    el.setAttribute('limit', limit);
    el.setAttribute('show-filters', showFilters ? 'true' : 'false');
    if (partnerRef.trim()) {
      el.setAttribute('ref', partnerRef.trim());
    }
    container.appendChild(el);
  }, [origin, theme, category, goal, limit, partnerRef, showFilters]);

  const embedSnippet = `<script src="${origin}/embed/catalog.js" async></script>
<fuel-club-catalog
  category="${category}"
  goal="${goal}"
  theme="${theme}"
  limit="${limit}"
  show-filters="${showFilters ? 'true' : 'false'}"${
    partnerRef.trim() ? `\n  ref="${partnerRef.trim()}"` : ''
  }
></fuel-club-catalog>`;

  const apiUrl = `${origin}/api/v1/products?category=${category}&goal=${goal}&limit=${limit}`;

  const copyText = async (text: string, key: 'embed' | 'api') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 overflow-x-clip px-3 py-6 sm:space-y-6 sm:px-6 sm:py-10">
      {/* Liquid Glass Header */}
      <div className="ios-glass relative overflow-hidden rounded-[26px] p-5 sm:rounded-[32px] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-sky-400/20 blur-[90px]"
        />
        <div className="relative max-w-3xl">
          <span className="ios-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold text-volt sm:text-[11px]">
            <Code2 className="h-3.5 w-3.5 shrink-0" />
            WIDGET EMBEBIBLE + HEADLESS API
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight text-bone sm:text-5xl">
            Llama el catálogo de <span className="text-volt">FUEL CLUB</span>{' '}
            desde cualquier web
          </h1>
          <p className="mt-2.5 text-xs leading-relaxed text-ash sm:text-base">
            Gimnasios aliados, blogs fitness o entrenadores en Panamá pueden
            incrustar nuestro catálogo con 2 líneas de HTML (aislado con{' '}
            <strong className="text-bone">Shadow DOM</strong>) o consultar la API
            JSON pública con CORS abierto.
          </p>
        </div>
      </div>

      {/* Configurator + Code Panels */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 1. Personaliza el Widget */}
        <section className="ios-glass min-w-0 space-y-4 overflow-hidden rounded-[26px] p-4 sm:rounded-[28px] sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-volt">
              1. Personaliza el Widget
            </h2>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] text-ash">
              En tiempo real
            </span>
          </div>

          {/* iOS Segmented Theme Control */}
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Apariencia
            </label>
            <div className="mt-1.5 grid grid-cols-2 rounded-full border border-white/10 bg-black/40 p-1">
              {(['dark', 'light'] as const).map((t) => {
                const active = theme === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTheme(t)}
                    className={`relative rounded-full py-2.5 font-mono text-xs font-bold transition-colors sm:py-2 ${
                      active ? 'text-carbon' : 'text-ash hover:text-bone'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="embed-theme-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        className="ios-volt-glow absolute inset-0 rounded-full bg-volt"
                      />
                    )}
                    <span className="relative z-10">
                      {t === 'dark' ? 'Dark Glass' : 'Light Glass'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Responsive Selectors: 1 col on tiny screens, 2 cols from sm+ */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="embed-category"
                className="block font-mono text-[10px] uppercase tracking-wider text-ash"
              >
                Categoría
              </label>
              <select
                id="embed-category"
                value={category}
                onChange={(e) =>
                  setCategory(
                    e.target.value as 'all' | 'suplementos' | 'accesorios' | 'combos',
                  )
                }
                className="mt-1.5 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 text-sm text-bone focus:border-volt focus:outline-none sm:h-10 sm:text-xs"
              >
                <option value="all">Todo</option>
                <option value="suplementos">Suplementos</option>
                <option value="accesorios">Accesorios</option>
                <option value="combos">Combos</option>
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="embed-goal"
                className="block font-mono text-[10px] uppercase tracking-wider text-ash"
              >
                Objetivo
              </label>
              <select
                id="embed-goal"
                value={goal}
                onChange={(e) =>
                  setGoal(
                    e.target.value as
                      | 'all'
                      | 'masa'
                      | 'definicion'
                      | 'energia'
                      | 'recuperacion'
                      | 'principiante',
                  )
                }
                className="mt-1.5 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 text-sm text-bone focus:border-volt focus:outline-none sm:h-10 sm:text-xs"
              >
                <option value="all">Todos</option>
                <option value="masa">Ganar Masa</option>
                <option value="definicion">Definición</option>
                <option value="energia">Energía</option>
                <option value="recuperacion">Recuperación</option>
                <option value="principiante">Principiante</option>
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="embed-limit"
                className="block font-mono text-[10px] uppercase tracking-wider text-ash"
              >
                Límite
              </label>
              <select
                id="embed-limit"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 text-sm text-bone focus:border-volt focus:outline-none sm:h-10 sm:text-xs"
              >
                <option value="4">4 productos</option>
                <option value="8">8 productos</option>
                <option value="14">Todos</option>
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="embed-ref"
                className="block font-mono text-[10px] uppercase tracking-wider text-ash"
              >
                Partner (ref)
              </label>
              <input
                id="embed-ref"
                type="text"
                value={partnerRef}
                onChange={(e) => setPartnerRef(e.target.value)}
                placeholder="iron-hub-pty"
                className="mt-1.5 h-11 w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 font-mono text-sm text-bone focus:border-volt focus:outline-none sm:h-10 sm:text-xs"
              />
            </div>
          </div>

          {/* iOS Switch Toggle */}
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition-colors active:bg-white/[0.07]"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-bone">
                Filtros interactivos
              </p>
              <p className="text-[11px] leading-snug text-ash">
                Permite filtrar categorías dentro del widget
              </p>
            </div>
            <span
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                showFilters ? 'bg-volt' : 'bg-white/15'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={`h-5 w-5 rounded-full bg-carbon shadow ${
                  showFilters ? 'ml-auto' : 'mr-auto'
                }`}
              />
            </span>
          </button>
        </section>

        {/* 2. Code + API Column — CRITICAL: min-w-0 prevents horizontal grid overflow on mobile */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {/* Embed HTML Snippet */}
          <section className="ios-glass min-w-0 overflow-hidden rounded-[26px] p-4 sm:rounded-[28px] sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-volt">
                  2. Pega esto en cualquier sitio externo
                </h2>
                <p className="mt-0.5 text-[11px] text-ash">
                  Compatible con HTML, WordPress, Wix, Webflow y React
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => copyText(embedSnippet, 'embed')}
                className="ios-glass-pill inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 font-mono text-xs font-bold text-bone hover:border-volt hover:text-volt sm:w-auto sm:py-1.5 sm:text-[11px]"
              >
                {copiedKey === 'embed' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-volt" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copiar HTML
                  </>
                )}
              </motion.button>
            </div>

            <div className="mt-3 w-full max-w-full overflow-x-auto rounded-2xl border border-white/10 bg-black/55">
              <pre className="p-3.5 font-mono text-[11px] leading-relaxed text-bone sm:p-4 sm:text-xs">
                <code>{embedSnippet}</code>
              </pre>
            </div>
          </section>

          {/* Direct JSON API */}
          <section className="ios-glass min-w-0 overflow-hidden rounded-[26px] p-4 sm:rounded-[28px] sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-bone">
                  <Terminal className="h-3.5 w-3.5 shrink-0 text-volt" />
                  API REST Pública (JSON + CORS)
                </h2>
                <p className="mt-0.5 text-[11px] text-ash">
                  Consume los datos directos si quieres usar tu propio diseño
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => copyText(apiUrl, 'api')}
                  className="ios-glass-pill inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2.5 font-mono text-xs font-bold text-bone hover:border-volt sm:py-1.5 sm:text-[11px]"
                >
                  {copiedKey === 'api' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-volt" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copiar URL
                    </>
                  )}
                </motion.button>
                <a
                  href={apiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-volt-glow inline-flex items-center justify-center gap-1.5 rounded-full bg-volt px-3.5 py-2.5 font-mono text-xs font-extrabold text-carbon sm:py-1.5 sm:text-[11px]"
                >
                  Ver JSON <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-white/10 bg-black/55 p-3.5 sm:items-center sm:p-4">
              <span className="shrink-0 rounded-md bg-volt/15 px-2 py-0.5 font-mono text-[10px] font-extrabold text-volt">
                GET
              </span>
              <code className="min-w-0 flex-1 break-all font-mono text-[11px] leading-relaxed text-bone/95 sm:text-xs">
                {apiUrl}
              </code>
            </div>
          </section>
        </div>
      </div>

      {/* Live Preview inside Safari/macOS Frosted Window */}
      <section className="ios-glass overflow-hidden rounded-[26px] sm:rounded-[32px]">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-black/40 px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </div>
            <div className="ios-glass-pill inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] text-ash">
              <Globe className="h-3 w-3 shrink-0 text-volt" />
              <span className="truncate">ironhubpanama.com/suplementos</span>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-volt/30 bg-volt/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-volt">
            SHADOW DOM EN VIVO
          </span>
        </div>

        <div
          className={`p-3 transition-colors duration-300 sm:p-8 ${
            theme === 'light'
              ? 'bg-gradient-to-br from-[#ecece5] to-[#e0e0d8]'
              : 'bg-gradient-to-br from-[#07070a] via-[#0c0d12] to-[#07070a]'
          }`}
        >
          <div ref={mountRef} className="min-w-0" />
        </div>
      </section>
    </div>
  );
}
