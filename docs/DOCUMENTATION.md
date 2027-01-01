# Documentación Integral del Ecosistema KODA

> **Versión del Sistema:** 0.1.0 (MVP SaaS Multi-tenant)  
> **Fecha de Actualización:** Noviembre 2026  
> **Estado del Proyecto:** En Desarrollo Activo / Producción Preliminar  
> **Ámbito Geográfico y Demográfico:** Pequeños y medianos negocios de retail/confección en La Unión, Nariño, Colombia.

---

## Tabla de Contenidos
1. [Resumen Ejecutivo y Ficha Técnica](#1-resumen-ejecutivo-y-ficha-técnica)
2. [Cimientos, Diagnóstico y Factor Humano](#2-cimientos-diagnóstico-y-factor-humano)
3. [El Modelo de las 7 Capas de Negocio (+ Capa 0 SaaS)](#3-el-modelo-de-las-7-capas-de-negocio--capa-0-saas)
4. [Arquitectura del Sistema y Patrones de Diseño](#4-arquitectura-del-sistema-y-patrones-de-diseño)
5. [Estructura del Código Fuente y Organización del Directorio](#5-estructura-del-código-fuente-y-organización-del-directorio)
6. [Modelo de Datos y Diccionario de Base de Datos (Prisma)](#6-modelo-de-datos-y-diccionario-de-base-de-datos-prisma)
7. [Catálogo de Rutas y Endpoints de la API](#7-catálogo-de-rutas-y-endpoints-de-la-api)
8. [Seguridad, Autenticación y Matriz de Permisos (RBAC)](#8-seguridad-autenticación-y-matriz-de-permisos-rbac)
9. [Módulos Frontend y Experiencia de Usuario (UI/UX)](#9-módulos-frontend-y-experiencia-de-usuario-uiux)
10. [Integraciones Externas e Infraestructura Cloud](#10-integraciones-externas-e-infraestructura-cloud)
11. [Guía de Instalación, Configuración y Despliegue](#11-guía-de-instalación-configuración-y-despliegue)
12. [Reglas de Negocio y Glosario Operativo](#12-reglas-de-negocio-y-glosario-operativo)
13. [Historial de Cambios y Correcciones Técnicas (Changelog)](#13-historial-de-cambios-y-correcciones-técnicas-changelog)

---

## 1. Resumen Ejecutivo y Ficha Técnica

### 1.1 ¿Qué es KODA?
**KODA** es una plataforma SaaS (Software as a Service) multi-tenant diseñada para transformar la administración operativa, el control de inventario, el punto de venta (POS) y la cobranza de créditos locales ("fiados") en comercios minoristas independientes —con foco inicial en negocios de confección y calzado—. 

El sistema combina:
- Una **plataforma administrativa privada** para dueños y empleados.
- Un **Punto de Venta (POS) ultrarrápido** adaptado para dispositivos móviles y de escritorio.
- Un **escaparate digital público (catálogo web por slug)** con sincronización de inventario en tiempo real e interacción directa con clientes mediante WhatsApp.
- Una **capa de gestión SaaS** para administración de membresías, ingresos recurrentes (MRR), métricas de retención y control de inquilinos.

### 1.2 Ficha Técnica

| Componente | Tecnología Seleccionada | Detalle / Justificación |
| :--- | :--- | :--- |
| **Framework Base** | Next.js 16.2.4 (App Router) | Renderizado híbrido (SSR, RSC, Client Components) y Serverless Route Handlers. |
| **Librería de Vista** | React 19.2.4 + React Compiler | Compilación automática de memorización y máximo rendimiento en renderizado. |
| **Lenguaje** | TypeScript 5 | Tipado estático para garantizar consistencia contable, financiera y de inventario. |
| **Base de Datos** | PostgreSQL (Neon Serverless) | Motor relacional ACID con soporte para transacciones financieras y escalabilidad elástica. |
| **ORM / Conectores** | Prisma 7.7.0 + `@prisma/adapter-pg` + `pg` | Tipado de esquemas, migraciones seguras y pool de conexiones optimizado. |
| **Autenticación** | NextAuth.js 4.24.14 (JWT Strategy) | Tokens seguros cifrados con roles y contexto de inquilino inyectado. |
| **Control de Acceso / Proxy** | Custom Proxy (`src/proxy.ts`) | Hardening HTTP, inyección de encabezados de contexto (`x-tenant-id`, etc.) y filtrado RBAC. |
| **Estilos y Diseño** | Tailwind CSS v4 + PostCSS | Utilidades CSS de compilación rápida y diseño altamente responsivo. |
| **Animaciones & Gráficos** | GSAP 3.15 + `@gsap/react` + Recharts 3.8.1 | Transiciones visuales inmersivas y dashboards de analítica interactivos. |
| **Gestión de Estado** | Zustand 5.0.12 | Stores desacopladas para carrito de compras (`useCartStore`) y catálogo (`useProductsStore`). |
| **Almacenamiento Multimedia** | Cloudinary + `next-cloudinary` | Optimización, redimensionamiento dinámico y distribución de imágenes por CDN. |
| **Mensajería / Correos** | Nodemailer 7.0.13 (SMTP Gmail) | Envío de códigos temporales de verificación y restablecimiento de contraseña. |
| **Validación de Datos** | Zod 4.3.6 | Validación de esquemas en controladores y contratos de API. |

---

## 2. Cimientos, Diagnóstico y Factor Humano

### 2.1 El Diagnóstico del Contexto
KODA surge de una investigación de campo en el municipio de **La Unión (Nariño, Colombia)**, caracterizado por un sector comercial dinámico compuesto por micro, pequeñas y medianas tiendas de ropa, calzado y accesorios. 

Los comerciantes locales presentan:
1. **Baja familiaridad tecnológica:** Los sistemas ERP o POS tradicionales del mercado son percibidos como engorrosos, costosos, con interfaces sobrecargadas y curvas de aprendizaje desalentadoras.
2. **Dependencia del cuaderno de notas:** Las ventas de contado, los créditos de palabra ("fiados"), los abonos quincenales y las existencias de mercancía se registran en libretas manuales independientes.
3. **Pérdida de trazabilidad y liquidez:** Con el aumento de clientes y productos, el cuaderno colapsa. Se olvidan cobros de créditos, se producen descuadres de caja y no hay visibilidad real de márgenes de ganancia.

### 2.2 Las Dimensiones del Problema

```
┌────────────────────────────────────────────────────────┐
│               EL CUELLO DE BOTELLA ANALÓGICO            │
└────────────────────────────────────────────────────────┘
          │
          ├──> Dimensión Emocional: Estrés por falta de control, temor al robo, 
          │    resistencia a la digitalización por miedo a "arruinar el sistema".
          │
          ├──> Dimensión Operativa: Demoras en mostrador al buscar precios o tallas, 
          │    cuadernos separados para deudas y stock, errores humanos recurrentes.
          │
          └──> Dimensión Técnica: Datos aislados sin integridad referencial, nula 
               sincronización entre lo que se exhibe y lo que realmente hay en bodega.
```

### 2.3 El Puente de Transición: La Propuesta de KODA
KODA no se concibe como un software rígido, sino como un **Entorno de Resolución de Conflictos Digitales** que opera en dos dimensiones:
1. **Capa Tecnológica:** Software minimalista donde una acción básica (como cobrar en el POS) se resuelve en menos de tres clics, con botones grandes táctiles (ley de Fitts para móviles), contraste visual óptimo y flujo transparente.
2. **Capa Humana (Acompañamiento):** Asistencia en la digitalización de la información histórica (migración del cuaderno a la base de datos) para garantizar que el comerciante supere la barrera inicial de adopción.

---

## 3. El Modelo de las 7 Capas de Negocio (+ Capa 0 SaaS)

KODA descompone la complejidad de una tienda de retail en **7 capas operativas locales** gobernadas por una **Capa 0 transversal de gobernanza SaaS**.

```
┌──────────────────────────────────────────────────────────────────┐
│             CAPA 0: GOBERNANZA MULTI-TENANT (SaaS Core)          │
│   Planes, Subscripciones, Ciclo de Vida (Activo, Mora, Suspensión)│
└──────────────────────────────────────────────────────────────────┘
       │
       ├──> Capa 1: Clasificación (Categorías con iconos e índices)
       │
       ├──> Capa 2: Identidad (Productos base, género y descripción)
       │
       ├──> Capa 3: Especificación (Variantes: Talla, Color, SKU, Stock, Costo, Precio)
       │
       ├──> Capa 4: Capital Humano (Vendedores, autenticación por email y contraseña, auditoría)
       │
       ├──> Capa 5: Transacción (Punto de Venta POS, cobro atómico, Efectivo/Transf.)
       │
       ├──> Capa 6: Resolución (Créditos / Fiados, clientes, historial de abonos)
       │
       └──> Capa 7: Escaparate Digital (Catálogo público móvil por slug + WhatsApp)
```

### Detalle de las Capas

#### Capa 0: Núcleo Multi-tenant (SaaS Core)
- Administra el alta de inquilinos (`Tenant`), control de dominios/slugs y facturación de membresías.
- Modela los estados de cuenta del negocio:
  - `active`: Acceso completo a las 7 capas.
  - `mora` (Periodo de gracia / solo lectura): Acceso a visualización de datos sin permitir registrar nuevas ventas o abonos.
  - `suspended`: Acceso denegado a nivel de proxy y dashboard; datos preservados de forma segura.

#### Capa 1: Clasificación (Categorías)
- Agrupa productos lógicamente (ej. *Camisetas*, *Pantalones*, *Vestidos*, *Calzado*).
- Regla de integridad: No se permite la eliminación de una categoría si tiene productos asociados.

#### Capa 2: Identidad (Productos Base)
- Representa el concepto genérico del artículo (ej. *"Jean Skinny Desgastado"*).
- Centraliza información de género (`hombre`, `mujer`, `mixto`), descripción y visibilidad pública (`isPublic`).

#### Capa 3: Especificación (Variantes de Inventario)
- Representa la existencia física tangible: combinación de **Talla** + **Color**.
- Asigna un código SKU único, precio de venta, costo de adquisición (solo visible para administradores) y popularidad.
- Está vinculada a la tabla `inventories` para llevar el conteo de existencias y emitir alertas visuales cuando el stock es menor o igual a 2 unidades.

#### Capa 4: Capital Humano (Empleados y Vendedores)
- Asocia cada transacción física (venta o abono recibido) a un usuario operador con rol `employee`.
- El empleado cuenta con acceso rápido y directo a la terminal de ventas (POS) sin acceso a márgenes de ganancia ni configuraciones maestras.

#### Capa 5: Transacción (Punto de Venta - POS)
- Permite la búsqueda predictiva instantánea de productos por nombre o SKU.
- Soporta múltiples métodos de pago: Efectivo (`cash`), Transferencia (`transfer`), Crédito/Fiado (`debt`).
- **Atomicidad Transaccional:** La confirmación de venta crea el registro `Sale`, los detalles `SaleItem` y descuenta inmediatamente el stock de la variante (`Inventory`) en una sola transacción SQL.

#### Capa 6: Resolución (Gestión de Deudas y Fiados)
- Si una venta se marca como `debt`, se enlaza obligatoriamente a un `Customer`.
- Se incrementa el saldo pendiente (`totalDebt`) del cliente.
- Permite registrar abonos parciales o totales (`Payment`), actualizando el balance y preservando una bitácora inmutable de pagos para evitar discrepancias.

#### Capa 7: Escaparate Digital (Catálogo Público & WhatsApp)
- Catálogo web optimizado para smartphones accesible mediante la URL pública `/[slug]`.
- Filtra de manera automática los productos que no tienen stock disponible (`stock > 0`).
- Genera un enlace interactivo de WhatsApp con un mensaje pre-formateado que incluye la variante seleccionada (talla, color, precio), reduciendo la fricción para concretar el pedido en el chat directo del comerciante.

---

## 4. Arquitectura de Software y Patrones de Diseño

El sistema está construido como un **Monolito Modular** aplicando principios de **Clean Architecture** y **Feature-Based Architecture**.

### 4.1 Estrategia Multi-Tenancy (Aislamiento Lógico)

KODA implementa un modelo multi-inquilino de base de datos compartida con esquema compartido, asegurando la privacidad de datos mediante tres barreras:
1. **Índice Compuesto en Base de Datos:** Las tablas críticas (`products`, `categories`, `customers`, `sales`, `payments`) cuentan con índices compuestos basados en `tenantId` (`@@index([tenantId])`, `@@index([tenantId, categoryId])`, `@@index([tenantId, createdAt])`).
2. **Proxy de Contexto e Inspección de Cabeceras (`src/proxy.ts`):** Todo request interceptado en rutas `/api/:tenantId/*` o `/api/dashboard/*` pasa por el proxy, el cual verifica el token JWT y extrae los datos de identidad inyectándolos en cabeceras HTTP internas:
   - `x-tenant-id`: Identificador único del inquilino verificado.
   - `x-user-id`: Identificador del usuario que emite la petición.
   - `x-user-role`: Rol del usuario (`superAdmin`, `admin`, `employee`).
3. **Inyección Obligatoria en Repositorios:** La capa de repositorio de backend siempre exige el `tenantId` en las cláusulas `where` de Prisma, imposibilitando fugas de información entre comercios.

### 4.2 Flujo de Datos por Capas de la Aplicación

```
┌────────────────────────────────────────────────────────┐
│                   CLIENTE / NAVEGADOR                   │
│   (React Server/Client Components, Zustand Stores)     │
└────────────────────────────────────────────────────────┘
                           │  HTTP Request
                           ▼
┌────────────────────────────────────────────────────────┐
│                   PROXY DE SEGURIDAD                    │
│     (src/proxy.ts - RBAC, JWT, Headers Injection)       │
└────────────────────────────────────────────────────────┘
                           │  Headers [x-tenant-id, ...]
                           ▼
┌────────────────────────────────────────────────────────┐
│                   NEXT.JS API ROUTES                    │
│   (app/(public)/api/[tenantId]/... - Endpoint Entry)    │
└────────────────────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│                      CONTROLLER                        │
│    (Validación con Zod, Mapeo HTTP 200/400/403/500)    │
└────────────────────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│                       SERVICE                          │
│   (Reglas de Negocio, Criptografía, Descuentos, Stock) │
└────────────────────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│                      REPOSITORY                        │
│     (Prisma Client ORM con cláusulas WHERE tenantId)   │
└────────────────────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│                POSTGRESQL (NEON SERVERLESS)            │
└────────────────────────────────────────────────────────┘
```

### 4.3 Reglas de Frontera Arquitectónica y Carga SSR (ADR — Storefront)

Para evitar el waterfall de peticiones en cliente (bloqueo de `Header`, `Footer` y contenido inicial mientras se resuelve el perfil y el catálogo) **sin acoplar los componentes cliente al backend**, se adopta formalmente la siguiente arquitectura de capas:

1. **Los controladores son la entrada de las operaciones HTTP.**
2. **Los servicios son la entrada de los casos de uso.**
3. **Los repositorios son la única capa que conoce la persistencia** (construyen internamente las cláusulas `where` de Prisma y reciben parámetros de negocio).
4. **Los Server Components pueden invocar servicios directamente** (evitando un *fetch* HTTP desde el servidor a su propia API).
5. **Los Client Components nunca deben importar servicios ni repositorios** (reciben snapshots serializables por props y usan los hooks para interacciones posteriores).

#### División de responsabilidades en `src/app/(store)/[slug]/*`
- **Layout (`layout.tsx`):** Resuelve **únicamente** el contexto compartido de la tienda (`storefrontService.getStorefrontProfile(slug)`). **Nunca** debe cargar el catálogo completo, banners ni detalles de producto.
- **Página principal (`page.tsx`):** Carga únicamente el catálogo correspondiente a `searchParams` y, solo cuando no hay filtros/contexto de navegación activos, carga en paralelo la colección nueva y los slides del hero.
- **Página About (`about/page.tsx`):** Reutiliza el perfil ya resuelto por el Layout a través de `StorefrontProvider`.
- **Detalle de producto (`product/[id]/page.tsx`):** Carga únicamente el detalle de la variante (`storefrontService.getStorefrontVariantDetail(slug, id)`).

#### Caché, revalidación y aislamiento por `slug`
- **Renderizado dinámico explícito:** `src/app/(store)/[slug]/layout.tsx` exporta `export const dynamic = 'force-dynamic'`, garantizando stock, precios y estado de suscripción actualizados e impidiendo reutilizar páginas estáticas entre comercios.
- **Deduplicación solo por request:** `storefront.service.ts` usa `React.cache()` en `getCachedProfileBySlug(cleanSlug)` y `getCachedVariantDetail(slug, variantId)`, que se aísla estrictamente al ciclo de vida de cada petición (sin `unstable_cache` ni caché global compartida entre slugs).
- **Aislamiento en cliente (Zustand):** `useStorefrontStore.hydrateTenant` limpia catálogo, facetas y colección nueva cada vez que cambia `activeSlug`, y `bagsBySlug` mantiene la bolsa particionada por `slug`.

---

## 5. Estructura del Código Fuente y Organización del Directorio

El proyecto distribuye sus responsabilidades de forma explícita bajo la carpeta `src/`:

```text
koda/
├── public/                       # Archivos estáticos y logos públicos
├── src/
│   ├── app/                      # App Router de Next.js (Rutas, páginas y APIs)
│   │   ├── (admin)/              # Zona autenticada y paneles de administración
│   │   │   ├── dashboard/
│   │   │   │   ├── admin/        # Dashboard para SuperAdmin (Métricas, Suscripciones, Planes)
│   │   │   │   ├── business/     # Dashboard del Dueño de Tienda (Productos, Ventas, Clientes, Equipo)
│   │   │   │   └── employee/     # Terminal del Vendedor (POS, Ventas, Clientes, Perfil)
│   │   │   └── layout.tsx        # Layout común administrativo
│   │   ├── (public)/             # Vistas de acceso libre y endpoints REST
│   │   │   ├── api/              # Controladores RESTful (Globales y Multi-tenant)
│   │   │   │   ├── auth/         # Endpoints de login, registro, recuperación de clave
│   │   │   │   ├── catalog/      # Catálogo global y público
│   │   │   │   ├── dashboard/    # Endpoints BFF para agregaciones de dashboard
│   │   │   │   ├── legal/        # Endpoints para consulta de términos y condiciones
│   │   │   │   ├── plans/        # Gestión de planes de membresía SaaS
│   │   │   │   ├── subscriptions/# Gestión de suscripciones y estados de pago
│   │   │   │   ├── tenants/      # Administración de comercios (MRR, churn, slug, etc.)
│   │   │   │   └── [tenantId]/   # Endpoints privados con aislamiento de inquilino:
│   │   │   │       ├── catalog/  # Categorías, productos y variantes por negocio
│   │   │   │       ├── customers/# Clientes, deudas e historial de pagos
│   │   │   │       ├── employees/# Gestión de personal del negocio
│   │   │   │       ├── sales/    # Registro y consulta de ventas
│   │   │   │       └── settings/ # Configuración comercial y AboutUs
│   │   │   ├── auth/             # Vistas de Login y Registro público
│   │   │   ├── help/             # Centro de ayuda y documentación de usuario
│   │   │   └── legal/            # Páginas estáticas legales (Términos, Privacidad, Cookies)
│   │   ├── (store)/[slug]/       # Catálogo público digital del comercio
│   │   │   ├── about/            # Página "Sobre Nosotros" del comercio
│   │   │   ├── product/[id]/     # Ficha de detalle de producto con selector de tallas
│   │   │   ├── search/           # Búsqueda rápida de productos dentro de la tienda
│   │   │   └── page.tsx          # Vista principal del escaparate digital
│   │   ├── layout.tsx            # Root layout HTML / Fuentes / Metadatos
│   │   ├── page.tsx              # Landing page principal del producto KODA
│   │   ├── manifest.ts           # Configuración PWA / Web App Manifest
│   │   ├── robots.ts             # Directivas para motores de búsqueda
│   │   └── sitemap.ts            # Mapa de sitio autogenerado
│   ├── backend/                  # Capa de lógica de negocio y arquitectura limpia
│   │   ├── aggregation/          # Servicios agregadores (BFF / Dashboards / Reportes)
│   │   │   └── dashboard/        # Métricas consolidadas de inventario, finanzas y ventas
│   │   ├── core/                 # Módulos del núcleo transaccional por dominio
│   │   │   ├── catalog/          # Categorías, Productos, Variantes (Controllers, Repos, Services)
│   │   │   ├── customers/        # Clientes, Saldos de Deuda y Abonos
│   │   │   ├── employees/        # Gestión de cuentas de vendedores y credenciales
│   │   │   ├── inventory/        # Movimientos y existencias físicas de variantes
│   │   │   ├── sales/            # Procesamiento de transacciones POS y líneas de venta
│   │   │   └── utils/            # Manejadores de errores y esquemas de validación Zod
│   │   └── crossCutting/         # Servicios transversales de infraestructura de negocio
│   │       ├── auth/             # Lógica de login, tokens y registro de cuentas
│   │       ├── plans/            # Lógica comercial de planes del SaaS
│   │       ├── policies/         # Gestión de políticas legales y términos
│   │       ├── settings/         # Ajustes de inquilinos y personalización de marca
│   │       ├── subscriptions/    # Ciclo de vida y auditoría de suscripciones
│   │       └── tenants/          # Operaciones con inquilinos y módulo AboutUs
│   ├── features/                 # Organización frontend basada en características
│   │   ├── auth/                 # Componentes, formularios (paso 1 y 2) y hooks de autenticación
│   │   ├── dashboard/            # Componentes de paneles divididos por rol:
│   │   │   ├── admin/            # Vistas del SuperAdmin
│   │   │   ├── business/         # Vistas del Dueño (POS, Inventario, Clientes, Métricas)
│   │   │   └── employee/         # Vistas del Vendedor (POS, Historial, Perfil)
│   │   ├── help/                 # Componentes del centro de ayuda
│   │   ├── landing/              # Componentes de la página de aterrizaje y conversión
│   │   ├── legal/                # Componentes para visualización de normativas legales
│   │   ├── store/                # Componentes del catálogo público (Grid, Filtros, Ficha, WhatsApp)
│   │   └── super-admin/          # Componentes de administración global del ecosistema
│   ├── infrastructure/           # Conexión con servicios externos y persistencia
│   │   └── db/
│   │       ├── client.ts         # Singleton de conexión a Prisma con adapter PostgreSQL
│   │       ├── seed.ts           # Script de sembrado de planes, superAdmin y datos demo
│   │       ├── schema/
│   │       │   └── schema.prisma # Esquema relacional maestro de Prisma
│   │       └── migrations/       # Historial de migraciones SQL aplicadas
│   ├── lib/                      # Configuraciones auxiliares de librerías
│   │   ├── auth.ts               # Opciones de configuración de NextAuth (Providers, Callbacks)
│   │   └── formatters.ts         # Formateo de moneda (COP), fechas y números
│   ├── shared/                   # Componentes, hooks y utilidades transversales
│   │   ├── components/           # Button, Container, Error, Loader, Logo, Toaster, etc.
│   │   ├── hooks/                # Hook reactivo de notificaciones `useToast`
│   │   └── utils/                # Utilidad para unión condicional de clases CSS `cn.ts`
│   ├── store/                    # Manejo de estado global con Zustand
│   │   ├── useCartStore.ts       # Carrito de compras local para el catálogo público
│   │   └── useProductsStore.ts   # Caché reactivo de productos para vistas rápidas
│   ├── styles/                   # Hojas de estilo globales
│   │   └── globals.css           # Configuración base de Tailwind CSS y variables temáticas
│   ├── types/                    # Extensiones de tipos TypeScript
│   │   └── next-auth.d.ts        # Extensión de la sesión y JWT de NextAuth (tenantId, role)
│   └── proxy.ts                  # Middleware/Proxy de inspección y seguridad perimetral
├── .env                          # Variables de entorno locales
├── eslint.config.mjs             # Configuración de ESLint 9
├── next.config.ts                # Configuración de Next.js (React Compiler, Remote Images)
├── package.json                  # Dependencias y scripts de ejecución
├── postcss.config.mjs            # Pipeline PostCSS
├── prisma.config.ts              # Configuración Prisma CLI
└── tsconfig.json                 # Configuración del compilador TypeScript
```

---

## 6. Modelo de Datos y Diccionario de Base de Datos (Prisma)

El esquema de base de datos se modela en `src/infrastructure/db/schema/schema.prisma` y utiliza CUIDs autogenerados para claves primarias en entidades clave.

### 6.1 Diagrama Entidad - Relación (Mermaid)

```mermaid
erDiagram
    Plan ||--o{ Subscription : "ofrece"
    Tenant ||--o| Subscription : "contrata"
    Tenant ||--o{ User : "emplea"
    Tenant ||--o{ Category : "clasifica"
    Tenant ||--o{ Product : "posee"
    Tenant ||--o{ Customer : "atiende"
    Tenant ||--o{ Payment : "recauda"
    Tenant ||--o{ Sale : "registra"
    Tenant ||--o{ AboutUs : "personaliza"
    
    Subscription ||--o{ Transaction : "genera"
    User ||--o{ Sale : "procesa"
    User ||--o{ Code : "solicita"
    
    Category ||--o{ Product : "agrupa"
    Product ||--o{ Variant : "especifica"
    Variant ||--o{ Inventory : "controla"
    Variant ||--o{ Image : "ilustra"
    Variant ||--o{ SaleItem : "contiene"
    
    Customer ||--o{ Payment : "abona"
    Customer ||--o{ Sale : "adquiere_credito"
    Sale ||--o{ SaleItem : "detalla"
```

### 6.2 Diccionario Detallado de Entidades

#### 1. Entidades del Ecosistema SaaS Global

- **`Plan` (`plans`):** Modelos de suscripción disponibles para los comercios.
  - `planId`: String (PK, CUID).
  - `name`: VarChar(50) — Nombre comercial (ej. *Emprendedor*, *Empresarial*).
  - `description`: VarChar(100) — Resumen de capacidades.
  - `price`: Decimal(10, 2) — Tarifa periódica en COP.
  - `interval`: VarChar(20) — Periodicidad (*monthly*, *yearly*).
  - `feature`: String[] — Lista de beneficios incluidos.

- **`Tenant` (`tenants`):** La entidad raíz de cada negocio registrado.
  - `tenantId`: String (PK, CUID).
  - `businessName`: VarChar(100) — Nombre legal o comercial del local.
  - `description`: Text (Opcional).
  - `type`: VarChar(50) — Tipo de comercio (por defecto "ropa").
  - `whatsApp`: Char(10) — Línea telefónica de contacto comercial.
  - `slug`: VarChar(50) (Único) — Identificador de URL pública del catálogo (`koda.app/[slug]`).
  - `status`: Enum `SubscriptionStatus` (`noVerify`, `active`, `mora`, `suspended`).

- **`Subscription` (`subscriptions`):** Contrato que vincula al Tenant con un Plan.
  - `subscriptionId`: String (PK, CUID).
  - `tenantId`: String (FK única a Tenant).
  - `planId`: String (FK a Plan).
  - `startDate`: DateTime — Inicio de vigencia.
  - `endDate`: DateTime — Fecha de corte del servicio.
  - `status`: Enum `SubscriptionStatus` (`active`, `pastDue`, `canceled`).

- **`Transaction` (`saas_transactions`):** Historial de pagos de mensualidad de los inquilinos hacia KODA.
  - `transactionId`: String (PK, CUID).
  - `subscriptionId`: String (FK a Subscription).
  - `amount`: Decimal(10, 2) — Monto liquidado.
  - `paymentDate`: DateTime — Fecha de pago.
  - `paymentMethod`: Enum `PaymentMethod` (`cash`, `transfer`, `online`, `debt`).
  - `reference`: VarChar(255) — Número o comprobante de transferencia bancaria / Nequi.

- **`Policy` (`policies`):** Gestión dinámica de textos legales (Términos, Privacidad, Cookies).
  - `policyId`: Int (PK autoincremental).
  - `title`: VarChar(100).
  - `content`: JSON — Cuerpo estructurado de las cláusulas legales.

#### 2. Entidades de Usuarios y Credenciales

- **`User` (`users`):** Cuentas de acceso al sistema (SuperAdmin, Dueño de Tienda o Vendedor).
  - `userId`: String (PK, CUID).
  - `tenantId`: String (FK a Tenant, nullable para SuperAdmin).
  - `role`: Enum `Role` (`superAdmin`, `admin`, `employee`).
  - `name`: VarChar(100).
  - `email`: VarChar(50) (Único).
  - `password`: VarChar(255) — Hash criptográfico con salt bcryptjs.
  - `avatar`: VarChar(255) (Opcional).
  - `isVerified`: Boolean — Estado de confirmación de email.
  - *Índice:* `@@index([tenantId, email])`.

- **`Code` (`codes`):** Tokens temporales para verificación de correo o recuperación de contraseña.
  - `codeId`: Int (PK autoincremental).
  - `code`: VarChar(255) — Token generado.
  - `type`: Enum `CodeType` (`verify`, `reset`).
  - `deadLine`: DateTime — Tiempo límite de validez.
  - `userId`: String (FK a User).

#### 3. Entidades del Catálogo e Inventario (Capas 1, 2 y 3)

- **`Category` (`categories`):** Capa 1 de clasificación.
  - `categoryId`: String (PK, CUID).
  - `tenantId`: String (FK a Tenant).
  - `name`: VarChar(50) — Nombre de la categoría.
  - `description`: VarChar(255) (Opcional).
  - `icon`: VarChar(50) (Opcional).
  - *Índice:* `@@index([tenantId])`.

- **`Product` (`products`):** Capa 2 de identidad base.
  - `productId`: String (PK, CUID).
  - `tenantId`: String (FK a Tenant).
  - `categoryId`: String (FK a Category).
  - `name`: VarChar(100) — Nombre comercial de la prenda.
  - `description`: Text.
  - `gender`: Enum `Gender` (`hombre`, `mujer`, `mixto`).
  - `isPublic`: Boolean (por defecto `true`).
  - *Índice:* `@@index([tenantId, categoryId])`.

- **`Variant` (`variants`):** Capa 3 de especificación física.
  - `variantId`: String (PK, CUID).
  - `productId`: String (FK a Product).
  - `name`: VarChar(50).
  - `sku`: VarChar(50) (Único en el sistema).
  - `color`: VarChar(20).
  - `size`: VarChar(20) — Talla (ej. *S, M, L, XL, 32, 38*).
  - `price`: Decimal(10, 2) — Precio de venta al público.
  - `cost`: Decimal(10, 2) — Costo de compra o manufactura (privado para Admin).
  - `popularity`: Int — Contador de visualizaciones/ventas.
  - `isActive`: Boolean (por defecto `true`).
  - *Índice:* `@@index([productId, sku])`.

- **`Inventory` (`inventories`):** Control de existencias físicas por variante.
  - `inventoryId`: Int (PK autoincremental).
  - `variantId`: String (FK a Variant).
  - `stock`: Int (por defecto 0).
  - *Índice:* `@@index([variantId])`.

- **`Image` (`images`):** Recursos gráficos asociados a las variantes en Cloudinary.
  - `imageId`: Int (PK autoincremental).
  - `variantId`: String (FK a Variant).
  - `content`: VarChar(255) — URL pública o secure public ID de Cloudinary.
  - `isPrimary`: Boolean — Marca la foto principal de exhibición en el catálogo.

#### 4. Entidades Transaccionales y Créditos (Capas 5 y 6)

- **`Customer` (`customers`):** Registro de clientes locales para seguimiento de créditos.
  - `customerId`: String (PK, CUID).
  - `tenantId`: String (FK a Tenant).
  - `name`: VarChar(100) — Nombre completo del cliente.
  - `phone`: VarChar(20) — Teléfono de contacto.
  - `totalDebt`: Decimal(10, 2) (por defecto 0) — Saldo acumulado pendiente por pagar.
  - *Índice:* `@@index([tenantId])`.

- **`Payment` (`payments`):** Abonos a la deuda de clientes.
  - `paymentId`: String (PK, CUID).
  - `tenantId`: String (FK a Tenant).
  - `customerId`: String (FK a Customer).
  - `amount`: Decimal(10, 2) — Dinero entregado por el cliente.
  - `paymentMethod`: Enum `PaymentMethod` (`cash`, `transfer`).
  - `note`: VarChar(255) (Opcional, ej: *"Abono de quincena"*).
  - *Índices:* `@@index([tenantId, customerId])`, `@@index([tenantId, createdAt])`.

- **`Sale` (`sales`):** Encabezado de la transacción comercial efectuada en el POS.
  - `saleId`: String (PK, CUID).
  - `tenantId`: String (FK a Tenant).
  - `userId`: String (FK a User — Vendedor que procesó la venta).
  - `customerId`: String (FK opcional a Customer; obligatorio si el método es `debt`).
  - `total`: Decimal(10, 2) — Valor total facturado de la venta.
  - `paymentMethod`: Enum `PaymentMethod` (`cash`, `transfer`, `debt`).
  - *Índices:* `@@index([tenantId, userId])`, `@@index([tenantId, createdAt])`.

- **`SaleItem` (`sale_items`):** Detalle de productos vendidos en cada transacción.
  - `itemId`: String (PK, CUID).
  - `saleId`: String (FK a Sale).
  - `variantId`: String (FK a Variant).
  - `quantity`: Int — Cantidad de unidades vendidas.
  - `priceAtSale`: Decimal(10, 2) — Precio unitario congelado al instante de la venta.
  - *Índices:* `@@index([saleId])`, `@@index([variantId])`.

- **`AboutUs` (`about_us`):** Personalización de marca para el escaparate público del comercio.
  - `aboutId`: String (PK, CUID).
  - `tenantId`: String (FK a Tenant).
  - `logo`: VarChar(255) (URL del logotipo en Cloudinary).
  - `socialLinks`: JSON (Redes sociales: Instagram, Facebook, TikTok).
  - *Índice:* `@@index([tenantId])`.

---

## 7. Catálogo de Rutas y Endpoints de la API

Los endpoints están ubicados bajo `src/app/(public)/api/` y se dividen en dos categorías: **Rutas Globales de Plataforma** y **Rutas con Aislamiento de Inquilino**.

### 7.1 Endpoints Globales y de Plataforma

| Método | Ruta | Descripción | Nivel de Acceso |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/[...nextauth]` | Handlers de sesión y token JWT de NextAuth. | Público |
| `POST` | `/api/auth/register` | Registro inicial de nuevo inquilino y dueño. | Público |
| `POST` | `/api/auth/forgotPassword/request` | Solicitud de código de restablecimiento de contraseña. | Público |
| `POST` | `/api/auth/forgotPassword/verify` | Validación del código temporal recibido. | Público |
| `POST` | `/api/auth/forgotPassword/reset` | Actualización de contraseña tras verificación de código. | Público |
| `GET` | `/api/plans` | Lista de planes SaaS activos disponibles. | Público |
| `POST` | `/api/plans` | Creación de nuevos planes SaaS. | SuperAdmin |
| `GET/PUT` | `/api/plans/[id]` | Consulta y edición de un plan específico. | SuperAdmin |
| `GET` | `/api/subscriptions` | Lista global de suscripciones de comercios. | SuperAdmin |
| `POST` | `/api/subscriptions/assign` | Asignación manual de plan a un comercio. | SuperAdmin |
| `POST` | `/api/subscriptions/payments` | Registro de pago de membresía de un comercio. | SuperAdmin |
| `GET` | `/api/subscriptions/stats` | Métricas generales de ingresos por suscripción. | SuperAdmin |
| `GET` | `/api/tenants` | Listado general de inquilinos registrados. | SuperAdmin |
| `GET` | `/api/tenants/mrr` | Cálculo del Monthly Recurring Revenue global. | SuperAdmin |
| `GET` | `/api/tenants/churn` | Métrica de tasa de cancelación y abandono. | SuperAdmin |
| `GET` | `/api/tenants/counts` | Conteo consolidado de tiendas activas, en mora y suspendidas. | SuperAdmin |
| `GET` | `/api/tenants/search` | Buscador de inquilinos por nombre o slug. | SuperAdmin |
| `GET` | `/api/tenants/slug` | Verificación de disponibilidad de un slug para tienda. | Público |
| `PUT` | `/api/tenants/status` | Modificación forzada del estado de un inquilino. | SuperAdmin |
| `POST` | `/api/tenants/onboarding` | Asistente de configuración inicial del comercio. | Admin |
| `GET` | `/api/legal` | Listado de documentos y políticas legales. | Público |
| `GET` | `/api/legal/[title]` | Contenido de una política legal específica. | Público |
| `GET` | `/api/dashboard/general` | Resumen general para la vista de dashboard. | Autenticado |
| `GET` | `/api/dashboard/finances` | Agregación de ingresos, gastos y márgenes. | Admin / SuperAdmin |
| `GET` | `/api/dashboard/inventory` | Indicadores de existencias críticas y rotación. | Autenticado |
| `GET` | `/api/dashboard/sidebar` | Datos contextuales para el menú lateral. | Autenticado |
| `GET/PUT`| `/api/dashboard/config` | Ajustes de preferencias del panel de usuario. | Autenticado |

### 7.2 Endpoints Multi-Tenant con Aislamiento (`/api/[tenantId]/*`)

Todas estas rutas validan la correspondencia entre el `tenantId` de la URL y el claim `tenantId` firmado en el JWT mediante el proxy de seguridad.

| Método | Ruta | Descripción | Rol Mínimo |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/[tenantId]/catalog/categories` | Obtiene las categorías del comercio. | Employee |
| `POST` | `/api/[tenantId]/catalog/categories` | Crea una nueva categoría. | Admin |
| `PUT/DEL` | `/api/[tenantId]/catalog/categories/[categoryId]` | Actualiza o elimina una categoría existente. | Admin |
| `GET` | `/api/[tenantId]/catalog/products` | Lista de productos con stock y variantes asociadas. | Employee |
| `POST` | `/api/[tenantId]/catalog/products` | Crea un producto base y define su catálogo. | Admin |
| `PUT/DEL` | `/api/[tenantId]/catalog/products/[productId]` | Actualiza o desactiva un producto base. | Admin |
| `GET` | `/api/[tenantId]/catalog/variants` | Consulta el listado de variantes físicas y precios. | Employee |
| `POST` | `/api/[tenantId]/catalog/variants` | Agrega una variante (talla, color, stock, costo). | Admin |
| `PUT/DEL` | `/api/[tenantId]/catalog/variants/[variantId]` | Modifica existencias, precio o desactiva la variante. | Admin |
| `GET` | `/api/[tenantId]/customers` | Lista de clientes con sus deudas vigentes. | Employee |
| `POST` | `/api/[tenantId]/customers` | Registra un nuevo cliente para compras a crédito. | Employee |
| `GET/PUT` | `/api/[tenantId]/customers/[customerId]` | Consulta o edita la información de un cliente. | Employee |
| `GET` | `/api/[tenantId]/customers/[customerId]/history` | Historial completo de ventas fiadas del cliente. | Employee |
| `POST` | `/api/[tenantId]/customers/[customerId]/payments` | Registra un abono a la deuda del cliente. | Employee |
| `GET` | `/api/[tenantId]/employees` | Lista del equipo de trabajo y vendedores del local. | Admin |
| `POST` | `/api/[tenantId]/employees` | Da de alta a un nuevo vendedor con credenciales. | Admin |
| `PUT/DEL` | `/api/[tenantId]/employees/[employeeId]` | Modifica el rol o desactiva a un empleado. | Admin |
| `GET` | `/api/[tenantId]/sales` | Historial de ventas filtrable por fecha y vendedor. | Employee |
| `POST` | `/api/[tenantId]/sales` | **Registra una venta POS:** descuenta stock y genera recibo. | Employee |
| `GET/PUT` | `/api/[tenantId]/settings` | Configuración de tienda, datos de contacto y AboutUs. | Admin |

---

## 8. Seguridad, Autenticación y Matriz de Permisos (RBAC)

### 8.1 Arquitectura del Proxy Perimetral (`src/proxy.ts`)

KODA no expone las rutas de la API de manera directa sin validación previa. El componente `proxy` actúa como una pasarela de seguridad en el runtime del servidor:

```typescript
// Clasificación de rutas en src/proxy.ts
const TENANT_API_REGEX = /^\/api\/[^/]+\/(sales|customers|employees|settings|catalog|variants)/;
const DASHBOARD_API_REGEX = /^\/api\/dashboard/;
const ADMIN_API_REGEX = /^\/api\/(tenants|subscriptions|plans)(\/|$)/;
```

#### Funciones Clave del Proxy:
1. **Security Headers (Hardening):** Inyecta en cada respuesta cabeceras de protección:
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
2. **Control de Acceso a APIs de Tenant:** Si la petición coincide con `TENANT_API_REGEX`, se extrae el JWT con `getToken`. Si el token no existe, responde de inmediato con `401 Unauthorized`. Si es válido, inyecta `x-tenant-id`, `x-user-id` y `x-user-role` en las cabeceras de la petición hacia el handler downstream.
3. **Control de Acceso de Super-Admin:** Si la petición accede a `ADMIN_API_REGEX` y el método no es `GET`, exige rigurosamente que `token.role === 'superAdmin'`, respondiendo con `403 Forbidden` en caso contrario.
4. **Redirección Contextual del Dashboard:** Al navegar a `/dashboard`, el proxy redirige de forma automática al usuario según su rol:
   - `superAdmin` ➔ `/dashboard/admin/metrics`
   - `admin` ➔ `/dashboard/business`
   - `employee` ➔ `/dashboard/employee/sales`

### 8.2 Matriz de Roles y Permisos (RBAC)

| Capacidad / Módulo | SuperAdmin | Dueño / Admin | Empleado | Cliente Público |
| :--- | :---: | :---: | :---: | :---: |
| Crear y gestionar planes SaaS | Sí | No | No | No |
| Ver métricas de MRR y Churn global | Sí | No | No | No |
| Suspender o activar tiendas | Sí | No | No | No |
| Configurar datos del negocio y AboutUs | No | Sí | No | No |
| Administrar personal y vendedores | No | Sí | No | No |
| Ver costos de compra y margen de ganancia | No | Sí | No | No |
| Crear y editar categorías y productos base | No | Sí | No | No |
| Ajustar stock manualmente y definir precios | No | Sí | No | No |
| Realizar ventas rápidas en el POS | No | Sí | Sí | No |
| Registrar abonos a deudas de clientes | No | Sí | Sí | No |
| Consultar catálogo público por WhatsApp | No | Sí | Sí | Sí |
| Agregar productos al carrito local | No | No | No | Sí |

---

## 9. Módulos Frontend y Experiencia de Usuario (UI/UX)

La interfaz de usuario está desarrollada con una filosofía minimalista, de alto contraste visual y orientada al uso en teléfonos celulares o terminales táctiles de mostrador.

### 9.1 Módulos Principales de la Aplicación

#### 1. Landing Page y Vistas Públicas (`src/features/landing`, `src/app/page.tsx`)
- Presentación de la propuesta de valor de KODA.
- Tabla comparativa de planes de suscripción (*Emprendedor* vs *Empresarial*).
- Acceso directo a registro de nuevos comercios y páginas de marco legal (Términos, Privacidad, Cookies).

#### 2. Autenticación Multifase (`src/features/auth`)
- **Login Unificado:** Formulario simple por correo y contraseña que deriva al usuario a su panel correspondiente según su rol.
- **Registro de Tienda en Dos Pasos (`StepOne.tsx`, `StepTwo.tsx`):**
  - *Paso 1:* Datos de la empresa (Nombre del negocio, slug deseado, teléfono de WhatsApp).
  - *Paso 2:* Datos del dueño de la tienda (Nombre completo, correo electrónico y contraseña segura).
- **Recuperación de Contraseña (`useForgotPassword.ts`):** Flujo de solicitud, envío de código por correo electrónico mediante Nodemailer y restablecimiento asistido.

#### 3. Terminal Punto de Venta - POS (`src/features/dashboard/business/components/main/sections/sales/POS`)
- Buscador predictivo en tiempo real optimizado para responder en menos de 300 ms.
- Selección táctil de tallas y colores disponibles con visualización inmediata del stock remanente.
- Teclado numérico / cálculo de cobro en 3 toques:
  1. Agregar producto al ticket.
  2. Seleccionar método de pago (Efectivo / Transferencia / Fiado).
  3. Confirmar venta.
- En caso de fiado, apertura del modal de selección/creación rápida de cliente con cálculo automático del nuevo saldo deudor.

#### 4. Gestión de Clientes y Cobranza (`src/features/dashboard/business/components/main/sections/customers`)
- Fichas individuales de cliente con indicador de deuda total (`CustomerCard.tsx`).
- Cajón deslizable de historial (`CustomerHistoryDrawer.tsx`) con desglose de compras al fiado y fechas exactas.
- Modal de abono (`PaymentModal.tsx`): Permite recibir dinero en efectivo o transferencia, rebajando el total adeudado e imprimiendo o compartiendo el recibo digital por WhatsApp.

#### 5. Catálogo Digital Público (`src/app/(store)/[slug]` y `src/features/store`)
- Accesible mediante la URL pública del comercio (ej. `koda.app/moda-urbana`).
- Grid responsivo de productos con filtrado por categoría y género.
- Ficha de producto interactiva (`Product.tsx`) con selector visual de tallas y carrusel de fotos (`ProductGallery.tsx`).
- Botón de conversión inteligente a WhatsApp: Si el producto está disponible, abre el chat con el mensaje predeterminado:  
  *"¡Hola! Me interesa la prenda [Nombre de Prenda], Talla: [M], Color: [Negro], Precio: [$50.000]. ¿Sigue disponible?"*
- Carrito de compras cliente (`useCartStore.ts`) con persistencia local para compras multivariante.

#### 6. Dashboard del Super-Admin (`src/features/super-admin`)
- Monitoreo en tiempo real del ecosistema SaaS:
  - Total de comercios activos, en mora y suspendidos.
  - Indicadores clave de rendimiento (KPIs): MRR (Ingresos Recurrentes Mensuales), Tasa de Churn y ARPU.
  - Gestión de suscripciones y control manual de extensiones de fecha de corte para comercios locales.

### 9.2 Sistema de Diseño, Componentes UI y Estandarización Visual

A partir del análisis profundo del panel administrativo (`/dashboard/business`), se estandarizó el lenguaje visual entre la aplicación interna y las vistas públicas de la plataforma (Landing Page, Navegación y Modales):

1. **Tokens y Paleta de Colores (`globals.css` @theme):**
   - **Superficie Base:** `--color-background: #FAFAF9` (Tono piedra suave/limpio).
   - **Contraste y Texto Primario:** `--color-foreground` y `--color-primary: #09090B` (Zinc-950).
   - **Acento de Marca:** `--color-accent: #C9963A` (Ámbar cálido / oro viejo) y `--color-accent-hover: #B8862F`, utilizado en halos de foco accesible (`focus-visible:ring-accent`), estados activos y selecciones.
   - **Bordes y Divisores:** Opacidades calculadas sobre negro (`border-primary/10`, `border-primary/15`, `divide-primary/10`).

2. **Tipografía y Jerarquía:**
   - **Fuente Sans:** `var(--font-dm-sans)` (DM Sans) para interfaces, paneles y controles.
   - **Fuente Heading:** `var(--font-playfair)` (Playfair Display) para títulos de alto impacto.
   - **Escala de Navegación:** Títulos y elementos de menú unificados bajo `text-xl font-bold tracking-tight leading-tight` (desktop) con centrado vertical matemático mediante `leading-none`.

3. **Arquitectura del Componente `Button` (`src/shared/components/Button.tsx`):**
   - Construido con `class-variance-authority` (`cva`) para máxima flexibilidad declarativa.
   - **Variantes Semánticas:** `light` (fondo blanco, texto primario, borde sutil), `dark` (fondo negro, texto blanco), `ghost` (transparente), `outline`, `subtle`, `danger`, además de las variantes legacy (`primary`, `secondary`, `contrast`).
   - **Geometría Dinámica (`shape`):** `pill` (`rounded-full`), `rounded` (`rounded-xl`), `card` (`rounded-2xl`), `default` (`rounded-xs`).
   - **Escalas de Tamaño (`size`):** `sm`, `md`, `lg`, `xl` (escala dashboard `text-xl font-bold`) e `icon`.
   - **Props de Utilidad:** `isLoading` (spinner SVG animado automático), `leftIcon`, `rightIcon`, `fullWidth`.
   - **Interacción Universal:** `active:scale-95 transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent`.

4. **Identidad de Marca Dinámica (`Logo.tsx`):**
   - Soporte para variante clara (`type="light"`) y oscura (`type="dark"`).
   - **Inversión interactiva de colores en hover:** Al pasar el cursor, el logotipo claro permuta a fondo oscuro con letra clara, y el logotipo oscuro permuta a fondo claro con letra oscura, manteniendo consistencia táctil y microinteracción `active:scale-95`.

---

## 10. Integraciones Externas e Infraestructura Cloud

```
┌─────────────────────────────────────────────────────────────────┐
│                       ARQUITECTURA CLOUD                        │
└─────────────────────────────────────────────────────────────────┘
                               │
       ┌───────────────────────┼────────────────────────┐
       │                       │                        │
       ▼                       ▼                        ▼
┌──────────────┐       ┌──────────────┐         ┌──────────────┐
│    VERCEL    │       │     NEON     │         │  CLOUDINARY  │
│  Next.js 16  │       │  PostgreSQL  │         │  CDN & Media │
│  Serverless  │       │  Serverless  │         │  Optimized   │
└──────────────┘       └──────────────┘         └──────────────┘
                               │
                               ▼
                       ┌──────────────┐
                       │  NODEMAILER  │
                       │  Gmail SMTP  │
                       └──────────────┘
```

1. **Vercel (Hosting & Edge Network):** Despliegue de la aplicación Next.js. Las rutas de API se ejecutan como Serverless Functions con baja latencia y escalado horizontal automático.
2. **Neon (Postgres Serverless):** Servidor de base de datos relacional con escalabilidad elástica y Connection Pooling, ideal para soportar picos transaccionales durante jornadas comerciales sin sobrecargar conexiones físicas.
3. **Cloudinary (CDN y Optimización de Medios):** Almacenamiento distribuido de las fotografías de catálogo. Transforma automáticamente las imágenes a formatos web modernos (WebP, AVIF) reduciendo el consumo de datos móviles en redes 3G/4G locales.
4. **Nodemailer / SMTP:** Servicio de transporte de correos para emisión transaccional de códigos de seguridad de seis dígitos.

---

## 11. Guía de Instalación, Configuración y Despliegue

### 11.1 Requisitos Previos
- **Node.js:** Versión 20.x o superior.
- **npm:** Versión 10.x o superior.
- **Base de Datos:** Instancia activa de PostgreSQL (v14+ o clúster Neon).

### 11.2 Variables de Entorno Requeridas (`.env`)

Crea un archivo `.env` en la raíz del proyecto tomando como plantilla las siguientes variables:

```env
# Dominio base de la aplicación
NEXT_PUBLIC_APP_URL="https://tu-dominio.vercel.app"

# Cadena de conexión PostgreSQL (Neon Pooling recomendada)
DATABASE_URL="postgresql://usuario:password@ep-ejemplo-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require"

# Secreto criptográfico para NextAuth.js
NEXTAUTH_SECRET="tu-clave-secreta-super-segura-y-larga"
NEXTAUTH_URL="http://localhost:3000"

# Credenciales de Cloudinary (para subida y optimización de prendas)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="tu_cloud_name"
CLOUDINARY_API_KEY="tu_api_key"
CLOUDINARY_API_SECRET="tu_api_secret"

# Servidor SMTP para envío de correos transaccionales
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="tu_correo@gmail.com"
SMTP_PASS="tu_contraseña_de_aplicacion"
```

### 11.3 Comandos de Instalación y Ejecución

```bash
# 1. Instalar dependencias del proyecto
npm install

# 2. Generar el cliente de Prisma para el esquema configurado
npx prisma generate --schema=src/infrastructure/db/schema/schema.prisma

# 3. Aplicar migraciones pendientes a la base de datos
npx prisma migrate deploy --schema=src/infrastructure/db/schema/schema.prisma

# 4. Poblar la base de datos con planes y cuenta SuperAdmin inicial (Opcional)
npx ts-node src/infrastructure/db/seed.ts

# 5. Iniciar el servidor de desarrollo
npm run dev

# 6. Compilar para producción
npm run build

# 7. Iniciar el servidor compilado de producción
npm start
```

### 11.4 Datos por Defecto Generados por el Seed (`seed.ts`)
Al ejecutar el script de sembrado se generan automáticamente:
- **Planes SaaS:**
  - *Plan Emprendedor:* `$50.000 COP / mes` (Ideal para negocios pequeños).
  - *Plan Empresarial:* `$120.000 COP / mes` (Control total y soporte prioritario).
- **Usuario SuperAdmin Inicial:**
  - Correo: `cordobaojhonjairo21@gmail.com`
  - Contraseña por defecto: `KodaSuperAdmin2026!`
  - Rol: `superAdmin` con verificación completa.

---

## 12. Reglas de Negocio y Glosario Operativo

### 12.1 Reglas de Negocio Fundamentales

1. **Atomicidad de Venta e Inventario:** Una transacción de venta nunca debe completarse sin haber descontado de forma exitosa las unidades de inventario de la variante correspondiente (`variant.stock - quantity >= 0`). Si falla alguna de las dos acciones, toda la operación debe revertirse (rollback).
2. **Aislamiento Estricto de Inquilino:** Ningún usuario o vendedor de la tienda A puede consultar, actualizar o borrar datos pertenecientes a la tienda B. La consulta siempre lleva implícito el filtro `where: { tenantId }`.
3. **Inmutabilidad del Historial de Pagos:** Los pagos y abonos registrados por los clientes nunca se eliminan físicamente; únicamente se permite la creación de registros de corrección para salvaguardar la auditoría contable.
4. **Validación de Crédito Obligatoria:** Para procesar una venta con método `debt` (fiado), el sistema exige vincular de manera estricta un cliente (`customerId`). No se permiten ventas a crédito anónimas.
5. **Visibilidad Dinámica en el Catálogo Público:** Un producto o variante cuya existencia sea igual a cero (`stock === 0`) se oculta automáticamente del catálogo público o se desactiva su selector para evitar generar expectativas de compra incumplibles.
6. **Ciclo de Vida de la Suscripción:**
   - 3 días de vencimiento ➔ Notificación visual en el dashboard sin bloqueo operativo.
   - 5 días de vencimiento ➔ Modo "Solo Lectura" (no permite registrar ventas ni abonos).
   - Más de 15 días de vencimiento ➔ Suspensión de la cuenta con conservación de datos por 6 meses.

### 12.2 Glosario Operativo

- **Tenant (Inquilino):** Cada una de las tiendas de ropa o comercios independientes que contrata el servicio de KODA.
- **Slug:** Identificador alfanumérico único en la URL que apunta al escaparate digital del comercio (ej. `koda.app/almacen-paris`).
- **POS (Point of Sale):** Terminal o punto de venta donde el vendedor busca prendas, cobra y descuenta stock en tiempo real.
- **Variante:** La unidad mínima comercializable de una prenda definida por la combinación única de Talla y Color.
- **SKU (Stock Keeping Unit):** Código alfanumérico identificador único asignado a cada variante física.
- **Fiado (Crédito Local):** Venta efectuada a un cliente de confianza en la cual el cobro del importe se difiere en el tiempo mediante abonos sucesivos.
- **Abono (`Payment`):** Pago parcial o total efectuado por un cliente deudor que reduce su saldo pendiente acumulado (`totalDebt`).
- **MRR (Monthly Recurring Revenue):** Ingreso recurrente mensual generado por la totalidad de las suscripciones activas del ecosistema KODA.

---

## 13. Historial de Cambios y Correcciones Técnicas (Changelog)

### 13.1 Actualizaciones y Parches de Diseño (Noviembre 2026)

#### 1. Homologación Visual de la Landing Page con el Dashboard (`/dashboard/business`)
- **Diagnóstico:** La barra superior pública (`Header`) presentaba discrepancias visuales frente a la interfaz de administración: botones con esquinas duras, textos pequeños (`text-xs`), desfases de line-height y una cápsula tosca en fondo negro sin proporciones acordes al logotipo.
- **Implementación:**
  - Se rediseñó la cápsula de navegación con altura proporcional al logotipo (`h-14 md:h-15`), esquinas en píldora (`rounded-full`), fondo oscuro `bg-primary` y sombra difusa `shadow-md`.
  - Se sincronizó la escala tipográfica a `text-xl font-bold tracking-tight`, igual a los ítems del menú del dashboard.
  - Se implementó centrado vertical estricto mediante `leading-none py-0 inline-flex items-center justify-center`.
  - El menú desplegable (`Menu.tsx`) adoptó la interacción idéntica a la barra lateral del dashboard: enlaces en píldora con ancho al contenido (`w-fit rounded-full px-6 py-3.5`), hover gris suave (`hover:bg-primary/10 hover:text-primary`) y retiro del punto decorativo residual.

#### 2. Reingeniería y Flexibilización del Componente `Button` (`src/shared/components/Button.tsx`)
- **Problema Anterior:** `Button.tsx` aplicaba clases fijas (`rounded-xs font-medium uppercase tracking-wider`) que obligaban a sobreescribir hasta 15 clases manuales en cada botón mediante `className`.
- **Mejoras Implementadas:**
  - Soporte de variantes semánticas: `light`, `dark`, `ghost`, `outline`, `subtle`, `danger` (preservando variantes legacy `primary`, `secondary`, `contrast`).
  - Control de forma mediante prop `shape`: `pill` (`rounded-full`), `rounded` (`rounded-xl`), `card` (`rounded-2xl`), `default` (`rounded-xs`).
  - Soporte de tamaño `size="xl"` con tipografía `text-base sm:text-lg md:text-xl font-bold tracking-tight`.
  - Props funcionales añadidas: `isLoading` con spinner SVG integrado, `leftIcon`, `rightIcon` y `fullWidth`.
  - Microinteracciones universales: `active:scale-95 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-accent`.

#### 3. Inversión Interactiva en Logotipo (`src/shared/components/Logo.tsx`)
- Se implementó inversión de contraste al interactuar con el mouse:
  - Variante clara (`type="light"`): fondo claro con letra negra ➔ permuta en hover a fondo negro con letra blanca.
  - Variante oscura (`type="dark"`): fondo negro con letra blanca ➔ permuta en hover a fondo claro con letra negra y borde sutil `border-primary/10`.

#### 4. Corrección de Animación GSAP de Entrada (`Header.tsx` y `Hero.tsx`)
- **Problema:** Un desfase en la animación asignaba `scale: 0` a los botones internos del menú mientras el contenedor ya había escalado al 100%, renderizando una cápsula vacía durante ~1.5 segundos.
- **Solución:**
  - Se eliminó el `scale: 0` desincronizado de los botones, unificando la entrada del Header mediante un deslizamiento vertical continuo `y: -18` con `autoAlpha: 0` y curva `power2.out`.
  - Se calibró el `delay` del timeline de `Hero.tsx` de `2.2s` a `0.6s`, logrando que la landing page cargue de manera inmediata y fluida.

#### 5. Corrección H-01: Desincronización de Enlaces en Footer (`Footer/ui/Nav.tsx`)
- **Problema:** Los enlaces del pie de página apuntaban a anclas inexistentes (`#inicio` y `#pricing`).
- **Solución:** Se corrigieron los identificadores a `#hero` y `#plans`, quedando 100% alineados con los IDs reales de las secciones en `src/features/landing/components/Main/Main.tsx`.

#### 6. Corrección H-02: Dinamismo en Intervalos de Planes de Suscripción (`PlanCard.tsx` y `formatters.ts`)
- **Problema:** La tarjeta de planes mostraba estáticamente `<span>/mes</span>`, ignorando el campo `interval` proveniente de la base de datos (PostgreSQL/Prisma `Plan.interval`) y del backend.
- **Solución:**
  - Se definió el contrato de tipos `PlanInterval` en `src/lib/formatters.ts`.
  - Se implementó la función normalizadora `formatPlanInterval(interval?: string | null)` para formatear limpiamente cualquier frecuencia (`mes`, `mensual`, `monthly` ➔ `/mes`; `anual`, `año`, `yearly` ➔ `/año`; `semanal` ➔ `/semana`).
  - Se actualizó `PlanCard.tsx` para consumir dinámicamente `formatPlanInterval(plan.interval)`.

#### 7. Corrección F-01: Inconsistencia de Rutas de Inicio de Sesión (`auth.ts`, `proxy.ts`, `(admin)/layout.tsx`)
- **Hallazgo:** La ruta real de autenticación en el App Router es `/auth/login` (`src/app/(public)/auth/login/page.tsx`), pero NextAuth (`src/lib/auth.ts`), el proxy de protección (`src/proxy.ts`) y el layout administrativo (`src/app/(admin)/layout.tsx`) redirigían a `/login` (ruta inexistente).
- **Impacto:** Un usuario sin sesión que intentaba acceder a `/dashboard` o disparaba un flujo de `signIn` de NextAuth terminaba en una ruta 404.
- **Solución:** Se unificó la ruta de inicio de sesión en `/auth/login` en los tres puntos (`pages.signIn`, `NextResponse.redirect` del proxy con `callbackUrl` y `redirect("/auth/login")` en el layout).

#### 8. Corrección F-02: Manejo de Errores de Infraestructura en Autenticación (`auth.ts` y `useLogin.ts`)
- **Hallazgo:** En `authorize()` de `src/lib/auth.ts`, cualquier excepción de Prisma o infraestructura propagaba `error.message` hacia NextAuth (`throw new Error(error.message || ...)`), mezclando fallos técnicos con errores de credenciales y exponiendo potencialmente mensajes internos. En el cliente (`src/features/auth/hooks/useLogin.ts`), cualquier `result.error` se mostraba siempre como *"Credenciales inválidas"*.
- **Nota de arquitectura:** NextAuth gestiona su propio contrato en `/api/auth/*` (no usa `apiResponse.ts`), por lo que se homologó el mismo principio de seguridad mediante códigos de error controlados.
- **Solución:**
  - En `src/lib/auth.ts`: las credenciales inválidas siguen devolviendo `null` (`CredentialsSignin`); los errores de Prisma/base de datos se registran en servidor con `requestId` (`[AUTH_DB_ERROR]`) y lanzan `AUTH_SERVICE_UNAVAILABLE`; otros fallos inesperados se registran (`[AUTH_INTERNAL_ERROR]`) y lanzan `AUTH_INTERNAL_ERROR` sin exponer `error.message`.
  - En `src/features/auth/hooks/useLogin.ts`: se mapean `CredentialsSignin`, `AUTH_SERVICE_UNAVAILABLE` y `AUTH_INTERNAL_ERROR` a mensajes claros y diferenciados para el usuario.

#### 9. Corrección F-03: Validación Estricta del Resultado de `signIn` en Login (`useLogin.ts`)
- **Hallazgo:** La verificación `if (result?.error)` en `src/features/auth/hooks/useLogin.ts` asumía que cualquier respuesta sin `error` (incluyendo `result === undefined` o `result.ok !== true`) representaba una autenticación exitosa, disparando `LOGIN_SUCCESS` y la navegación a `/dashboard`.
- **Solución:** Se endureció la validación a `if (!result || result.error || !result.ok)` con retorno anticipado, asegurando que solo se navegue tras una respuesta válida y confirmada (`result.ok === true` sin `result.error`), manteniendo el mapeo de errores de `F-02`.

#### 10. Corrección F-04: Mensajes Diferenciados en el Estado de Error del Login (`useLogin.ts`)
- **Hallazgo:** El formulario mostraba prácticamente el mismo mensaje ante cualquier fallo, haciendo que una caída de base de datos o servicio se percibiera como contraseña incorrecta.
- **Solución:** Se consolidó la diferenciación explícita en `src/features/auth/hooks/useLogin.ts` para tres escenarios:
  - **Credenciales inválidas (`CredentialsSignin`):** mensaje genérico que protege contra enumeración de usuarios.
  - **Servicio temporalmente no disponible (`AUTH_SERVICE_UNAVAILABLE` / `Configuration` / fallo de red en `catch`):** indica reintentar sin culpar al usuario.
  - **Error inesperado (`AUTH_INTERNAL_ERROR` o `result` inválido):** mensaje controlado sin exponer detalles técnicos.

#### 11. Unificación de Autenticación en NextAuth + `authService` (`auth.ts`, `auth.service.ts`, `auth.repository.ts`, `auth.controller.ts`)
- **Hallazgo:** Existían dos caminos de autenticación paralelos (`src/lib/auth.ts` consultando directamente a Prisma/bcrypt y `authController.login` -> `authService.authenticateUser` sin consumidor real). Además, `authService.authenticateUser` exponía mensajes distintos para correo inexistente vs contraseña incorrecta.
- **Solución:**
  - Se mantuvo NextAuth como mecanismo oficial de sesión, JWT y cookies en `src/lib/auth.ts`.
  - Se eliminó el método muerto `authController.login`.
  - Se agregó `getUserWithTenantByEmail` en `auth.repository.ts` y se actualizó `authService.authenticateUser` para devolver `null` ante credenciales inválidas (sin enumeración de usuarios).
  - `authorize()` en `src/lib/auth.ts` ahora delega la validación de credenciales en `authService.authenticateUser`, manteniendo el manejo de errores de infraestructura (`F-02`).

#### 12. Endurecimiento de Dashboard, Roles, Aislamiento Tenant y Fuerza Bruta (`proxy.ts`, layouts de dashboard, `routeGuard.ts`, `rateLimiter.ts`, `auth.ts`)
- **Protección de Dashboard y Autorización por Rol:**
  - `src/proxy.ts` ahora valida el rol del token en todas las subrutas (`/dashboard/admin/*` solo `superAdmin`, `/dashboard/business/*` solo `admin`, `/dashboard/employee/*` solo `employee`), redirigiendo a la vista correspondiente al rol si hay discrepancia.
  - Se añadieron verificaciones de sesión y rol en servidor en `business/layout.tsx`, `employee/layout.tsx` y el nuevo `admin/layout.tsx`.
- **Separación Tenant:**
  - `src/proxy.ts` valida que el `:tenantId` de la URL en `/api/:tenantId/*` coincida con `token.tenantId` (salvo `superAdmin`), devolviendo `403` ante cruces de inquilino.
  - `routeGuard.ts` unifica `requireTenantContext(ctx, expectedTenantId?)` con códigos `UNAUTHORIZED`/`FORBIDDEN`, eliminando la utilidad duplicada `tenantContext.ts`; aplicado en `customers/route.ts` y `employees/route.ts` (incluyendo `requireRoles` en `GET /employees`).
- **Protección contra Fuerza Bruta:**
  - Se creó `src/backend/utils/rateLimiter.ts` (límite de 5 intentos fallidos en 15 minutos) integrado en `authorize()` (`src/lib/auth.ts` -> `AUTH_RATE_LIMITED` mapeado en `useLogin.ts`) y en `verifyCode` (`auth.controller.ts` -> `429`).
- **Secreto de Sesión y Estado del Comercio en Login:**
  - Se eliminó el fallback inseguro `"fallback_secret_key"` en producción dentro de `src/lib/auth.ts`.
  - `authService.authenticateUser` ahora bloquea el acceso (`TENANT_SUSPENDED`) cuando el comercio está en estado `suspended`, validándolo únicamente después de verificar la contraseña para evitar enumeración.

#### 13. Corrección F-06 y Rediseño UI del Login (`AuthWrapper.tsx`, `LoginForm.tsx`, `useLogin.ts`, `auth.schemas.ts`)
- **Validación con Zod y estándar de contraseña:** Se creó `src/features/auth/schemas/auth.schemas.ts` (`loginSchema`, `passwordSchema` de mínimo 8 caracteres con letras y números) y se delegó al hook `useLogin.ts` la validación por campo (`onBlur`) y al enviar, normalizando el correo (`trim().toLowerCase()`) en concordancia con `auth.repository.ts` y `auth.service.ts`.
- **Accesibilidad, Semántica y Preferencias:**
  - `LoginForm.tsx` incorpora `autoComplete="current-password"`, `inputMode="email"`, `aria-invalid`, `aria-describedby` enlazado a errores por campo (`email-error`, `password-error`) y al error global (`login-form-error`), y botón toggle con `aria-label` dinámico y `aria-pressed`.
  - `AuthWrapper.tsx` adopta la estética limpia de la landing (`rounded-3xl md:rounded-4xl`, tipografía de `home`), elimina el retraso de `2.2s` y respeta `prefers-reduced-motion: reduce` sin dejar elementos ocultos.

#### 14. Recuperación de Carga SSR por Ruta y Desacoplamiento del Repositorio en Storefront (`(store)/[slug]/*`, `storefront.repository.ts`, `storefront.service.ts`)
- **Desacoplamiento Prisma (P2):** `buildCatalogWhereClause` pasó a ser interno en `storefront.repository.ts`. Los métodos de listado, conteo y agregación de facetas ahora reciben parámetros de negocio (`tenantId`, `filters`, `sort`, `skip`, `take`).
- **SSR selectivo y sin bloqueo inicial (P1):**
  - `layout.tsx` exporta `dynamic = 'force-dynamic'` y carga únicamente el perfil del comercio (`getStorefrontProfile`), pasándolo como `initialTenant` a `StoreLayoutChrome`.
  - `page.tsx` carga en servidor el catálogo filtrado y, solo en la vista base (sin filtros), la colección nueva y los slides del hero, pasándolos a `StoreCatalog` -> `Main` -> `Catalog`.
  - `product/[id]/page.tsx` pasa `initialData` (o `null` si `NotFoundError`) a `StoreProduct` -> `Main` -> `Product`.
  - `useStoreTenant` ahora distingue `undefined` (sin resultado de servidor) de `null` (tienda no disponible), evitando fetches redundantes y fugas de caché entre slugs.
  - Se documentaron las 5 reglas de frontera arquitectónica y la estrategia de caché/aislamiento por `slug` en la **Sección 4.3**.


