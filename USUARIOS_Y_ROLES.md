# USUARIOS_Y_ROLES.md — Sistema de Usuarios, Roles y Marketplace (FUEL CLUB Panamá)

> **Proyecto Supabase:** `https://lpdkcfjtbngczkfeibfd.supabase.co` (`project_ref: lpdkcfjtbngczkfeibfd`)  
> **Modelo de Negocio:** Marketplace Curado de Fitness en Panamá (**FUEL CLUB** + **Vendedores aliados** con comisión editable por vendedor cobrada por la plataforma).  
> **Arquitectura:** Control de acceso basado en roles (**RBAC**) respaldado por **Supabase Auth + PostgreSQL + Row Level Security (RLS)** con modo demo local automático para desarrollo.

---

## 1. Objetivo de la Funcionalidad

Permitir que **FUEL CLUB** opere como un **marketplace multi-vendedor curado** con tres roles claramente separados — **Administrador (`admin`)**, **Vendedor (`vendedor`)** y **Cliente (`cliente`)** — donde:
- Los **Vendedores** publican y venden sus propios suplementos y accesorios fitness dentro de la plataforma (y en el widget embebible).
- **FUEL CLUB** cobra una **comisión editable por vendedor** sobre cada venta cerrada, protege la confianza mediante **aprobación de productos**, gestiona el **flujo de caja y liquidaciones**, y configura desde el panel de administración las opciones operativas de **logística y moderación**.
- Cada rol visualiza únicamente sus **áreas de interés**, tanto en la interfaz web (`Next.js`) como en la capa de base de datos (`Supabase RLS`).

---

## 2. Definición de Roles y Áreas de Interés

### 2.1 Administrador (`admin`)
**Perfil:** Dueños y equipo operativo central de FUEL CLUB Panamá.  
**Ruta principal (Área de Interés):** `/admin` (con 3 vistas integradas: **Catálogo & Combos**, **Comisiones & Marketplace** y **Usuarios & Roles**)

**Qué puede visualizar y gestionar:**
- **Catálogo & Combos:** Crear, editar, eliminar y restablecer productos propios y globales, precios USD, variantes y stock.
- **Comisiones & Marketplace (Vista dedicada en Admin):**
  - **Comisión editable por vendedor (%):** Ajustar de forma individual el porcentaje de comisión que FUEL CLUB cobra a cada vendedor (ej. `8%`, `10%`, `12%`, `15%`), reflejándose al instante en el cálculo de comisiones y saldos netos.
  - **Aprobación de productos (Autenticidad y Calidad):** Revisar la cola de productos subidos por vendedores (`pendiente` → `aprobado` / `rechazado`) antes de que aparezcan en la tienda pública, o activar **Auto-aprobación (Vendedor Verificado)** por vendedor.
  - **Configuración de Logística (Ambas opciones configurables):** Habilitar o deshabilitar a nivel global y asignar por vendedor cualquiera de las dos modalidades (o ambas):
    1. **Despacho directo por vendedor (`direct`):** El vendedor despacha directo al cliente (motorizado en Ciudad de Panamá o Uno Express / Fletes Chavale al interior).
    2. **Fulfillment en Hub FUEL CLUB (`fulfillment`):** El vendedor deja stock en el punto FUEL CLUB (San Francisco, PTY) y FUEL CLUB se encarga del empaque y entrega.
    3. **Híbrido / Ambas (`both`):** El vendedor puede operar bajo ambas modalidades según el producto o pedido.
  - **Desglose financiero y liquidaciones:** Visualizar por vendedor sus ventas brutas, comisión cobrada por FUEL CLUB (`platform_fee_usd`), saldo **Retenido / En garantía** (pedidos pagados o en camino) y saldo **Disponible para liquidar** (pedidos entregados).
- **Usuarios & Roles:** Ver todos los usuarios, crear cuentas directamente con cualquier rol (`admin`, `vendedor`, `cliente`), cambiar roles, activar/pausar cuentas y gestionar datos comerciales de vendedores.

---

### 2.2 Vendedor (`vendedor`)
**Perfil:** Tiendas locales de suplementos, distribuidores autorizados, gimnasios y marcas independientes de accesorios fitness en Panamá.  
**Ruta principal (Área de Interés):** `/vendedor`

**Qué puede visualizar y gestionar:**
- **Publicación y Gestión de Sus Propios Productos:** Crear y editar únicamente sus productos (nombre, marca, precio USD, stock, sabores/variantes, descripción). Cada producto nuevo entra como `pendiente` de aprobación por el Admin (o `aprobado` inmediatamente si el Admin activó la verificación de auto-aprobación para ese vendedor).
- **Dashboard Financiero y Desglose de Comisión:**
  - **Ventas brutas** generadas por sus productos.
  - **Comisión FUEL CLUB (%)** asignada por el Admin y total descontado por la plataforma.
  - **Saldo neto disponible** (pedidos marcados como `entregado`, listos para liquidación vía Yappy/ACH).
  - **Saldo retenido / en garantía** (pedidos `pagado` o `en_camino`, liberados al entregarse).
- **Pedidos de Sus Productos:** Seguimiento de pedidos recibidos con el desglose exacto (`Venta bruta − Comisión FUEL CLUB = Neto del vendedor`) y su modalidad logística activa (`direct`, `fulfillment` o `both`).
- **Enlace de Tienda y Widget Embebible Propio:** Link directo (`?ref=codigo-vendedor`) y snippet `<fuel-club-catalog>` para promover su catálogo desde sus redes o web.

**Restricciones explícitas:**
- Solo puede editar/gestionar **sus propios productos** (`products.vendor_id = auth.uid()`).
- No puede modificar su `%` de comisión, su estado de verificación, ni su modalidad logística (exclusivos del Admin).
- No puede aprobar sus propios productos pendientes ni acceder a `/admin` o a pedidos de otros vendedores.

---

### 2.3 Cliente (`cliente`)
**Perfil:** Compradores finales de suplementos y accesorios fitness en Ciudad de Panamá e interior del país.  
**Ruta principal (Área de Interés):** `/cuenta`

**Qué puede visualizar y gestionar:**
- **Perfil y Meta Fitness:** Configuración de su objetivo principal (`masa`, `definicion`, `energia`, `recuperacion`, `principiante`), WhatsApp/Yappy, ciudad y dirección de entrega en Panamá.
- **Recomendaciones Personalizadas:** Catálogo y combos aprobados curados según su meta fitness.
- **Historial de Pedidos y Envíos:** Seguimiento de sus pedidos, método de pago (`Yappy`, `ACH`, `Tarjeta`, `WhatsApp`) y estado de entrega.
- **Favoritos:** Productos guardados para recomprar rápido.

**Restricciones explícitas:**
- Solo visualiza productos con estado `aprobado` en la tienda pública.
- Al registrarse públicamente en `/login`, todo usuario nuevo recibe obligatoriamente el rol `cliente`.

---

## 3. Reglas del Modelo Marketplace (Puntos Clave)

### 3.1 Aprobación de Productos y Autenticidad
| Estado | Visible en tienda pública / API / Widget | Quién puede asignarlo |
| :--- | :---: | :--- |
| `pendiente` | No (solo visible para el vendedor dueño y el Admin) | Automático al subir producto un vendedor estándar |
| `aprobado` | **Sí** | Admin (manual) o automático si `auto_approve_products = true` |
| `rechazado` | No (el vendedor ve el motivo y puede corregir) | Admin |

### 3.2 Cálculo de Comisión y Flujo de Caja (Split)
1. El cliente paga el **100%** del pedido a **FUEL CLUB** (Yappy, ACH o Tarjeta).
2. Al registrarse el pedido, se congela la comisión configurada para ese vendedor (`platform_fee_rate`):
   - `platform_fee_usd = ROUND(subtotal_usd * (platform_fee_rate / 100), 2)` → **Ingreso de FUEL CLUB**
   - `vendor_net_usd = subtotal_usd - platform_fee_usd` → **Neto para el vendedor**
3. **Liberación de saldo:**
   - Pedidos en estado `pendiente`, `pagado` o `en_camino` → **Saldo Retenido (En garantía)**.
   - Pedidos en estado `entregado` → **Saldo Disponible para liquidación** (pago semanal/quincenal al vendedor vía Yappy o ACH en `vendor_payouts`).
   - Pedidos `cancelado` → No generan comisión ni saldo.

### 3.3 Opciones Configurables desde el Admin
El Administrador controla tanto las opciones globales (`marketplace_settings`) como la configuración individual por vendedor (`profiles`):
- **Comisión por vendedor (`commission_rate`):** Editable libremente de `0%` a `50%` por cada vendedor (default global configurable, ej. `12%`).
- **Logística habilitada (Ambas opciones configurables):**
  - `allow_direct_shipping`: Permite que los vendedores despachen directamente al cliente.
  - `allow_hub_fulfillment`: Permite que los vendedores operen desde el Hub FUEL CLUB (San Francisco, PTY).
  - Por vendedor (`fulfillment_mode`): `direct` (Despacho directo), `fulfillment` (Hub FUEL CLUB) o `both` (Ambas modalidades).
- **Moderación de catálogo:**
  - Global (`require_product_approval`): Requiere aprobación manual del Admin para productos nuevos.
  - Por vendedor (`auto_approve_products`): Permite marcar vendedores de confianza como *Verificados* para publicación directa.

---

## 4. Matriz de Permisos por Rol

| Módulo / Funcionalidad | Visitante | Cliente (`cliente`) | Vendedor (`vendedor`) | Admin (`admin`) |
| :--- | :---: | :---: | :---: | :---: |
| Tienda pública (solo productos `aprobado`) | Lectura | Lectura + Compra | Lectura + Compra | Lectura + Compra |
| Registro e inicio de sesión (`/login`) | Sí | Sesión activa | Sesión activa | Sesión activa |
| Mi Cuenta (`/cuenta`: perfil, meta, pedidos, favoritos) | No | **Sí (propios)** | Sí (propios) | Sí (propios) |
| Portal Vendedor (`/vendedor`: mis productos, ventas, comisión cobrada y saldo neto) | No | No | **Sí (propios)** | **Sí (vista previa)** |
| Consola Admin (`/admin`: Catálogo & Combos globales) | No | No | No | **Sí** |
| Consola Admin (`/admin`: Comisiones editables, aprobación y logística) | No | No | No | **Sí** |
| Consola Admin (`/admin`: Gestión de Usuarios y Roles) | No | No | No | **Sí** |

---

## 5. Arquitectura de Base de Datos en Supabase

**URL del proyecto:** `https://lpdkcfjtbngczkfeibfd.supabase.co`  
**Archivos en el repositorio:**
- `supabase/config.toml` — Configuración Supabase CLI.
- `supabase/migrations/20261211000001_users_roles_and_commerce.sql` — Esquema completo, funciones, triggers anti-escalamiento y RLS.
- `supabase/seed.sql` — Catálogo base de 14 productos aprobados.

### Tablas principales

| Tabla | Descripción | Protección RLS |
| :--- | :--- | :--- |
| `public.profiles` | Perfil extendido 1:1 con `auth.users`: `role`, `commission_rate` (% cobrado por FUEL CLUB), `fulfillment_mode`, `auto_approve_products`, `referral_code`, `gym_or_brand`, `fitness_goal`, `is_active`. | Usuario lee/edita solo campos seguros de su perfil; `admin` controla roles, comisiones, logística y verificación. |
| `public.marketplace_settings` | Configuración global singleton del marketplace (comisión por defecto, toggles de logística directa / hub fulfillment y moderación). | Lectura autenticada; escritura exclusiva de `admin`. |
| `public.products` | Productos de FUEL CLUB (`vendor_id IS NULL`) y de vendedores (`vendor_id = UUID`) con `approval_status` (`aprobado`, `pendiente`, `rechazado`) y `approval_notes`. | Público lee solo `aprobado`; vendedor crea/edita solo sus propios productos; `admin` gestiona y aprueba todos. |
| `public.orders` | Pedidos con desglose financiero: `subtotal_usd`, `platform_fee_rate`, `platform_fee_usd` (comisión FUEL CLUB), `vendor_net_usd` (neto vendedor) y `fulfillment_mode`. | Cliente ve solo sus pedidos; vendedor ve solo pedidos de sus ventas; `admin` ve y actualiza todos. |
| `public.order_items` | Líneas de detalle del pedido. | Hereda visibilidad de `orders`. |
| `public.vendor_payouts` | Liquidaciones pagadas por FUEL CLUB a cada vendedor (Yappy / ACH). | Vendedor lee sus liquidaciones; `admin` las crea y marca como pagadas. |
| `public.favorites` | Productos guardados por clientes. | Cada usuario gestiona solo sus favoritos. |

---

## 6. Cómo Activar el Proyecto en Supabase

1. Abre el SQL Editor en `https://supabase.com/dashboard/project/lpdkcfjtbngczkfeibfd/sql/new`.
2. Ejecuta `supabase/migrations/20261211000001_users_roles_and_commerce.sql` y luego `supabase/seed.sql`.
3. Pega tus llaves en `apps/web/.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://lpdkcfjtbngczkfeibfd.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_public_key_aqui
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui
```
4. Para promover tu primer usuario a Admin en Supabase:
```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'tu-correo@fuelclub.pa';
```

---

## 7. Credenciales de Prueba (Modo Demo Local)

| Rol | Correo | Contraseña | Área de Interés |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@fuelclub.pa` | `fuelclub2026` | `/admin` (Catálogo, Comisiones & Marketplace, Usuarios/Roles) |
| **Vendedor** | `vendedor@fuelclub.pa` | `vendedor2026` | `/vendedor` (Mis productos, ventas brutas, comisión FUEL CLUB y neto) |
| **Cliente** | `cliente@fuelclub.pa` | `cliente2026` | `/cuenta` (Perfil, meta fitness, pedidos y recomendados) |
