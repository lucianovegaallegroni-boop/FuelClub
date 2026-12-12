# Proyecto E-commerce: FUEL CLUB (Panamá)

> **Marca elegida:** **FUEL CLUB** — *Daily fuel for your grind.*  
> **Estado:** Fase 2 — MVP Técnico en Desarrollo (datos de prueba quemados en código)  
> **Modelo:** Tienda multimarca (suplementos + accesorios/equipamiento)  
> **Mercado:** Panamá (USD `$`) — Ciudad de Panamá + envíos al interior  
> **Enfoque:** Fitness general y estilo de vida saludable  
> **Estética:** Urbano, lifestyle y comunidad fitness (*streetwear vibe*)  
> **Desarrollo:** Monorepo TypeScript desde cero (`Next.js` + `Tailwind` + `Web Component Vite`) + **Catálogo embebible** para webs externas

---

## 1. Concepto y Visión

Crear una tienda online moderna de suplementos deportivos y accesorios de gimnasio en **Panamá** con identidad urbana (*streetwear/lifestyle*), desarrollada completamente desde cero y diseñada desde el día uno como una **plataforma abierta de catálogo**: además de vender en nuestra propia web, **otras webs** (gimnasios locales, blogs fitness, entrenadores personales o aliados) podrán incrustar y mostrar nuestro catálogo actualizado en tiempo real con un simple fragmento de código.

### Problema que resuelve
1. **Confianza y originalidad:** Garantizar suplementos 100% originales en el mercado panameño con entrega rápida y pagos locales cómodos.
2. **Experiencia de compra moderna:** Reemplazar tiendas sobrecargadas por una experiencia *mobile-first* limpia, guiada por objetivos (*Masa*, *Definición*, *Energía*, *Principiante*).
3. **Distribución escalable (Diferenciador clave):** Permitir que gimnasios y entrenadores en Panamá muestren nuestro catálogo dentro de sus propias páginas web sin manejar inventario, abriendo la puerta a un canal B2B2C / afiliados.

---

## 2. Propuestas de Nombre de Marca (Inglés, Moderno y Memorable)

Opciones cortas, fáciles de recordar y pronunciar en Panamá, con estética urbana y lifestyle:

| # | Nombre | Eslogan sugerido | Por qué funciona |
| :--- | :--- | :--- | :--- |
| **1** | **FUEL CLUB** | *Daily fuel for your grind.* | Corto, clarísimo y con vibra de club urbano. Fácil de recordar y pronunciar. |
| **2** | **KORE** *(o KORE SUPPLY)* | *Built from the core.* | Minimalista, muy *streetwear*, suena a marca premium moderna. |
| **3** | **DAILY FORM** | *Move better. Every day.* | Atractivo para público amplio (hombres y mujeres), muy lifestyle y estético. |
| **4** | **RAWLINE** | *Pure fuel. No noise.* | Carácter urbano, directo y moderno; luce increíble en shakers, ropa y cajas. |
| **5** | **GRIT CLUB** | *Show up. Stay sharp.* | Una sola sílaba + *club*; transmite constancia y comunidad de gimnasio. |
| **6** | **PULSE SUPPLY** | *Keep the pace.* | Dinámico, fresco y natural para una tienda multimarca de suplementos y gear. |

### Dirección Visual Sugerida (Urbano / Streetwear Fitness)
- **Paleta base:** Negro carbón (`#0F0F10`), Gris asfalto (`#1C1C1F`) y Blanco hueso (`#F4F4F0`).
- **Color de acento (a elegir):** Verde Lima ácido (`#C8FF00`) **o** Naranja Eléctrico (`#FF4D00`).
- **Tipografía:** Sans-serif bold/geométrica para titulares (`Space Grotesk` / `Syne`), limpia para lectura (`Inter`), y monospace (`JetBrains Mono`) para gramajes, precios y códigos de producto.

---

## 3. Operación y Negocio en Panamá

- **Moneda:** Dólar estadounidense (USD `$`).
- **Medios de pago clave en Panamá:**
  - **Yappy** (imprescindible para conversión rápida en Panamá).
  - **Transferencia ACH** (Banco General, BAC, Banistmo, etc.).
  - **Tarjeta de crédito/débito** vía pasarela compatible con Panamá (ej. **PagueloFacil**, **Tilopay** o **BAC/Cybersource**).
  - **Pedido asistido por WhatsApp** como respaldo o compra rápida.
- **Logística de envíos:**
  - **Ciudad de Panamá:** Entrega mismo día o 24h con mensajería local / motorizado.
  - **Interior del país:** Envío por **Uno Express**, **Fletes Chavale** o **Servientrega** (pago contra entrega o prepago).
- **Regulación y confianza:** Trabajar con distribuidores autorizados en Panamá, mostrar sellos de autenticidad, fechas de vencimiento claras y tabla nutricional en cada producto.

---

## 4. Catálogo Inicial (MVP de Productos)

Arrancar con **15 a 25 productos de alta rotación** organizados por categoría y objetivo:
- **Suplementos Core:** Creatina Monohidratada, Proteína Whey (aislada y concentrada), Pre-entreno, Electrolitos, Omega-3 / Multivitamínicos.
- **Accesorios y Gear:** Shakers minimalistas, botellas, straps, muñequeras, cinturones, bandas de resistencia y bolsos de gym.
- **Combos Estratégicos:** *Starter Pack* (Creatina + Shaker), *Pack Fuerza* (Whey + Creatina + Straps), *Pack Energía* (Pre-entreno + Electrolitos).

---

## 5. Arquitectura Técnica (Código desde 0 + Catálogo Embebible)

Para cumplir el requisito de **mostrar nuestro catálogo desde otras webs**, el proyecto se diseñará con arquitectura desacoplada (*Headless + Embeddable Widget*):

### Componentes del Sistema

```text
┌──────────────────────────────────────────────────────────┐
│                 BASE DE DATOS + API REST                 │
│     /api/v1/products   /api/v1/categories   /api/v1/cart │
│         (CORS público, cache CDN, filtros, stock)        │
└───────────────┬──────────────────────────┬───────────────┘
                │                          │
                ▼                          ▼
┌──────────────────────────────┐  ┌───────────────────────────────┐
│   1. TIENDA PRINCIPAL WEB    │  │  2. WIDGET EMBEBIBLE (SDK)    │
│   Nuestra tienda completa    │  │  <script src=".../widget.js"> │
│   (Home, Catálogo, Checkout, │  │  <brand-catalog               │
│    Yappy, WhatsApp, Admin)   │  │    category="creatina"        │
└──────────────────────────────┘  │    theme="dark"               │
                                  │    ref="gym-aliado" />        │
                                  │  (Shadow DOM: estilos         │
                                  │   aislados que nunca chocan)  │
                                  └───────────────────────────────┘
```

### Cómo lo usarán otras webs (ejemplo real)
Cualquier gimnasio, blog o entrenador en Panamá podrá pegar 2 líneas en su web (WordPress, Wix, HTML, React, etc.):

```html
<script src="https://tudominio.com/embed/catalog.js" async></script>
<fuel-club-catalog category="all" theme="dark" limit="8" ref="gym-panama"></fuel-club-catalog>
```

### Ventajas de esta arquitectura
- **Shadow DOM (Web Component):** Nuestro catálogo conserva su diseño urbano intacto sin que el CSS de la web externa lo rompa (ni nosotros rompemos su web).
- **Siempre actualizado:** Cambias un precio o stock una sola vez y se actualiza al instante en todas las webs que lo incrusten.
- **Modo API directa (JSON):** Si otra web quiere renderizar los productos con su propio diseño, puede consumir directamente `GET /api/v1/products`.
- **Soporte para referidos (`ref`):** Al hacer clic en *Comprar* desde una web externa, lleva al cliente a nuestro checkout conservando el `?ref=gym-aliado` para atribuir ventas o pagar comisiones.

### Stack Recomendado (Código desde 0)
- **Monorepo TypeScript:**
  - `apps/web`: Tienda principal + API pública (`/api/v1/*`) en **Next.js (App Router) + Tailwind CSS**.
  - `packages/widget`: Widget embebible compilado con **Vite** (bundle ultra ligero en JS puro o Preact + Web Component con Shadow DOM) servido desde CDN.
  - `packages/shared`: Tipos TypeScript compartidos (Producto, Categoría, Filtros, Carrito).
- **Base de datos y almacenamiento:** **PostgreSQL (Supabase)** para productos, inventario, pedidos y socios/referidos + almacenamiento de imágenes optimizadas.
- **Hosting:** Vercel / Cloudflare (edge caching para que el widget cargue en milisegundos en cualquier web).

---

## 6. Hoja de Ruta: Pasos a Seguir

### Fase 1 — Identidad de Marca (Ahora)
- [ ] Elegir el nombre definitivo en inglés y verificar dominio (`.com` / `.pa`) y redes (`@`).
- [ ] Crear `BRAND.md` con paleta, tipografías, logo textual/isotipo y reglas visuales.

### Fase 2 — Base Técnica del Proyecto (Semana 1–2)
- [ ] Inicializar el monorepo (`apps/web`, `packages/widget`, `packages/shared`).
- [ ] Diseñar el modelo de datos (productos, variantes/sabores, categorías, objetivos, combos, stock, pedidos, afiliados `ref`).
- [ ] Construir la API pública de catálogo (`GET /api/v1/products`, filtros, paginación y CORS).

### Fase 3 — Widget Embebible + Tienda MVP (Semana 2–4)
- [ ] Crear el **Web Component embebible** (`<brand-catalog>`) con Shadow DOM, temas `dark/light`, filtros y demo HTML externa para probar integración.
- [ ] Construir la **Tienda Principal** (*mobile-first*): Home urbano, Catálogo filtrable, Ficha de producto (sabores, modo de uso, tabla nutricional), Carrito y Checkout adaptado a Panamá (Yappy, ACH, WhatsApp, envío Ciudad/Interior).
- [ ] Crear panel simple de administración para cargar/editar productos y stock.

### Fase 4 — Proveedores y Validación en Panamá (En paralelo / Semana 4–5)
- [ ] Cerrar lista de proveedores/distribuidores en Panamá y definir márgenes en USD.
- [ ] Cargar los primeros 15–25 productos reales con fotografías cuidadas.
- [ ] Probar el flujo de compra completo en celular y el widget incrustado en una web externa de prueba.

### Fase 5 — Lanzamiento y Red de Aliados (Semana 6+)
- [ ] Lanzar tienda + perfiles de Instagram y TikTok en Panamá.
- [ ] Ofrecer el widget embebible a 3–5 gimnasios locales o entrenadores con código `ref` de comisión por venta.

---

## 7. Decisiones Confirmadas
1. **Nombre final:** **FUEL CLUB** (ver identidad completa en [BRAND.md](./BRAND.md)).
2. **Mercado:** Panamá (USD `$`, Yappy, ACH, WhatsApp, envíos Ciudad de Panamá e Interior).
3. **Stack confirmado:** Monorepo TypeScript (`apps/web` en Next.js + Tailwind, `packages/widget` Web Component con Vite + Shadow DOM, `packages/shared` tipos y catálogo) + **Supabase** (`https://lpdkcfjtbngczkfeibfd.supabase.co`).
4. **Modelo Marketplace Multi-Vendedor con Comisión Editable:** Además del catálogo propio de FUEL CLUB, **vendedores verificados** pueden subir y vender sus propios productos en la plataforma pagando una **comisión editable por vendedor** a FUEL CLUB (con aprobación previa de productos para garantizar autenticidad, split automático de saldo retenido vs disponible, y opciones logísticas configurables desde el Admin: despacho directo del vendedor y/o fulfillment desde Hub FUEL CLUB). Ver detalle completo en [USUARIOS_Y_ROLES.md](./USUARIOS_Y_ROLES.md).
