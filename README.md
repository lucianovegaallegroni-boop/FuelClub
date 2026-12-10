# FUEL CLUB — Tienda E-commerce & Catálogo Embebible (Panamá)

> **Daily fuel for your grind.**  
> Monorepo TypeScript con tienda principal en **Next.js + Tailwind CSS**, API pública REST (`/api/v1/products`) con CORS habilitado y **Web Component embebible** (`<fuel-club-catalog>`) con Shadow DOM para mostrar el catálogo desde otras webs.

---

## Estructura del Proyecto

```text
.
├── IDEA.md                        # Concepto, negocio en Panamá y hoja de ruta
├── BRAND.md                       # Manual de identidad de marca FUEL CLUB
├── apps/
│   └── web/                       # Tienda principal (Next.js App Router + Tailwind + API pública)
│       └── public/embed/          # Destino compilado del widget (/embed/catalog.js)
├── packages/
│   ├── shared/                    # Tipos TypeScript, datos de prueba y generador de artwork SVG
│   └── widget/                    # Web Component <fuel-club-catalog> (Vite + Shadow DOM)
└── examples/
    └── external-gym-site.html     # Ejemplo de web externa incrustando nuestro catálogo
```

---

## Cómo correrlo en local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Compilar el widget y levantar la tienda:**
   ```bash
   npm run dev
   ```

3. **Abrir en tu navegador:**
   - Tienda principal: `http://localhost:3000`
   - Playground del catálogo embebible: `http://localhost:3000/embed-demo`
   - API pública JSON: `http://localhost:3000/api/v1/products`
   - Script SDK embebible: `http://localhost:3000/embed/catalog.js`

4. **Probar desde una web externa independiente:**
   Con `npm run dev` corriendo, abre el archivo [examples/external-gym-site.html](./examples/external-gym-site.html) directamente en tu navegador (o sírvelo en otro puerto, ej. `npx serve examples`) y verás el catálogo de **FUEL CLUB** cargando en vivo dentro de otro sitio web.

---

## Integración en webs externas

### Opción 1: Widget Web Component (2 líneas de HTML)
```html
<script src="https://tudominio.com/embed/catalog.js" async></script>
<fuel-club-catalog
  category="all"
  goal="all"
  theme="dark"
  limit="4"
  ref="gym-aliado-pty"
></fuel-club-catalog>
```

### Opción 2: API REST JSON (CORS abierto)
```http
GET /api/v1/products?category=suplementos&goal=masa&limit=6
GET /api/v1/products/creatina-micronizada-300g
```
