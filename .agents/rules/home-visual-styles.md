---
trigger: model_decision
description: Guía de referencia y contexto visual de la ruta Home (Landing Page) de KODA: tipografías, escala, espaciado, colores, estilos de cards, manejo de imágenes, layout y animaciones. Úsala al modificar o extender el diseño manteniendo coherencia visual con la página principal.
---

# Contexto Visual de la Ruta Home (Landing Page) — KODA

Análisis extraído del código actual de la ruta `/` (`src/app/page.tsx`, `src/app/layout.tsx`, `src/styles/globals.css`, `src/features/landing/*` y componentes compartidos usados en ella).

---

## 1. Arquitectura de la Ruta y Flujo de Secciones

- **Entrada (`src/app/page.tsx`)**: Si existe sesión con rol de dashboard, redirige; de lo contrario renderiza `<LandingPage />`.
- **Contenedor raíz (`LandingPage.tsx`)**: `bg-background text-foreground min-h-screen selection:bg-accent/25 selection:text-foreground relative font-sans overflow-x-clip`.
- **Orden visual en `Main.tsx` (`<main className="grow">`) + `Footer`**:
  1. `Hero` (intro animada + contenido principal)
  2. `Gallery` (`#gallery`)
  3. `Header` (barra fija flotante que aparece al pasar el trigger tras `Gallery`)
  4. `Problem` (`#problem`: `ProblemFrame` + `ProblemCardsFrame`)
  5. `Onboarding` (`#onboarding`: `OnboardingFrame` + `OnboardingMethodFrame` + `OnboardingMigrationFrame`)
  6. `SaleFlow` (`#sale-flow`: `SaleFlowFrame` + `SaleFlowSteps`)
  7. `Clarity` (`#clarity`: `ClarityFrame` + `ClarityScreens`)
  8. `Autonomy` (`#autonomy`: `AutonomyFrame` + `AutonomyCardsFrame`)
  9. `Plans` (`#plans`)
  10. `Footer`

---

## 2. Sistema de Colores y Superficies

### Tokens en `src/styles/globals.css` (`@theme`)
| Token | Valor | Uso observado en Home |
| :--- | :--- | :--- |
| `--color-background` | `#FAFAF9` | Fondo principal de toda la página, secciones, header (`bg-background/92`), menú móvil (`bg-background/95`) y tarjeta de plan popular. |
| `--color-background-card` | `#ffffff` | Definido en tema; la landing prioriza `#FAFAF9` o tintes `primary/...`. |
| `--color-foreground` | `#09090B` | Color base de texto en `body`; en párrafos se atenúa con opacidades (`/75`, `/70`, `/65`, `/60`, `/80`). |
| `--color-primary` | `#09090B` | Títulos, botones oscuros, superficies tintadas (`bg-primary/2`, `bg-primary/5`, `bg-primary/7`, `bg-primary/8`, `bg-primary/12`) y bordes (`border-primary/10`, `border-primary/20`). |
| `--color-accent` | `#C9963A` | Ámbar cálido. En Home se usa para `selection:bg-accent/25`, anillos de foco (`focus-visible:ring-accent` / `outline-accent`) y acento de equipo en `ClarityScreens` (`#c9963a`). |
| `--color-secondary` / `--color-foreground-muted` / `--color-accent-hover` / `--color-accent-red` / `--color-success` | `#1c1917` / `#D3D3CF` / `#B8862F` / `#8B3A3A` / `#4A7C6F` | Definidos en `@theme` para variantes clásicas de `Button` y otras vistas del sistema. |

### Colores y gradientes propios de la Landing (hardcoded en componentes)
- **Azul de acento editorial (`#4c83df`)**:
  - Énfasis en texto (`OnboardingMethodFrame`, `AutonomyFrame`).
  - Destacado de plan popular en `PlanCard`: borde `border-2 border-[#4c83df]/45`, badge `bg-[#4c83df]/12 text-[#4c83df]` e iconos `CheckIcon` en `text-[#4c83df]`.
- **CTA del Hero (`HeroContent.tsx`)**: enlace limpio estilo editorial en `text-blue-600 hover:text-blue-800 hover:underline hover:underline-offset-4`.
- **Gradiente firma en texto (`backgroundClip: "text"`, `color: "transparent"`)**:
  - **5 paradas** (`HeroIntroSequence`, `OnboardingFrame`, `ClarityFrame`):
    `linear-gradient(90deg, #df764c 0%, #b780bd 31%, #6f85e3 55%, #4c83df 72%, #142936 100%)`
  - **4 paradas** (`OnboardingMigrationFrame`):
    `linear-gradient(90deg, #df764c 0%, #b780bd 35%, #6f85e3 68%, #4c83df 100%)`
- **Acentos por módulo en `ClarityScreens` (`data/clarityScreens.ts`)**:
  - `summary`: `#df764c`
  - `products`: `#b780bd`
  - `sales`: `#6f85e3`
  - `customers`: `#4c83df`
  - `team`: `#c9963a`
- **Fondos especiales de dispositivos/slides**:
  - `Gallery`: sección con `bg-primary/5`.
  - `GallerySlide` (`device`): `#f5f5f7`.
  - `GallerySlide` (`inventory`): marco interno `#e9e6e2`.
  - `OnboardingMethodFrame` (mockup laptop): marco `border-zinc-900 bg-zinc-900` y base `bg-gradient-to-b from-zinc-300 to-zinc-400`.
  - `Footer`: `bg-primary/2 border-t border-primary/10`.

### Opacidades tipográficas de contraste
- **Titulares**: `text-primary` (`100%`) o `text-foreground` (`100%`). Kicker de `ProblemFrame`: `text-primary/80`.
- **Párrafos descriptivos**: `text-foreground/75` (estándar en toda la landing).
- **Lista de features en `PlanCard`**: `text-foreground/80`; intervalo de cobro: `text-foreground/60`.
- **Footer**: enlaces y dirección en `text-foreground/70`; copyright en `text-foreground/65`.

---

## 3. Tipografía y Escala

### Configuración base
- `html`: `font-size: 16px`, `scroll-behavior: smooth` (`auto` si `prefers-reduced-motion: reduce`).
- `body`: `font-family: var(--font-sans)`, `line-height: 1.65`, `-webkit-font-smoothing: antialiased`, `-moz-osx-font-smoothing: grayscale`.
- `@theme`: `--font-sans: var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif;` y `--font-heading: var(--font-playfair), Georgia, serif;`.
- **Nota técnica actual**: `src/app/layout.tsx` incluye `className="font-vars ..."` en `<html>`, pero `--font-dm-sans`, `--font-playfair` y `.font-vars` no están importados/definidos actualmente en `src/`, por lo que en runtime se renderiza con `ui-sans-serif, system-ui, sans-serif`. `--font-heading` no se emplea en la ruta Home; toda la landing es sans-serif.

### Jerarquía de tamaños en Home
1. **Display monumental (Hero y títulos de capítulo)** — `HeroContent`, `ProblemFrame`, `OnboardingFrame`, `SaleFlowFrame`, `Plans`:
   `text-[clamp(3.2rem,8vw,7.5rem)] font-medium leading-[0.92] tracking-tight text-primary`
2. **Secuencia de intro (`HeroIntroSequence`)**:
   - Marca: `text-[clamp(3.25rem,6.8vw,5.75rem)] font-medium leading-none tracking-tight`
   - Promesa: `text-[clamp(2.15rem,5.8vw,5rem)] font-medium leading-none tracking-tight`
   - Mensaje inventario: `text-[clamp(1.6rem,4.7vw,4.25rem)] font-medium leading-none tracking-tight`
3. **Titular grande editorial (`ClarityFrame`)**:
   `text-6xl font-bold leading-tight tracking-tight sm:text-7xl`
4. **Precio en `PlanCard`**:
   `text-4xl font-semibold tracking-tight text-primary sm:text-5xl`
5. **Encabezados de sección/subsección** (`Gallery`, `OnboardingMigrationFrame`, `SaleFlowSteps`, `ClarityScreens`):
   `text-3xl font-bold leading-tight tracking-tight sm:text-4xl`
6. **Títulos de card / slide / kicker** (`GallerySlide`, `ProblemFrame` kicker, `ProblemCardsFrame` h4, `OnboardingMigrationFrame` h4, `AutonomyCardsFrame` h3, `PlanCard` h3):
   `text-2xl font-semibold leading-[1.08] tracking-[-0.035em] sm:text-3xl` (`tracking-[-0.03em]` en `PlanCard`).
7. **Copy editorial destacado** (`OnboardingMethodFrame` phase-2, `AutonomyFrame` h2):
   `text-xl font-medium leading-snug tracking-tight sm:text-2xl md:text-3xl`
8. **Cuerpo principal / Lead**:
   `text-lg font-normal leading-relaxed text-foreground/75 sm:text-xl md:text-2xl` (con `text-pretty` en descripciones de cards).
9. **Controles, listas y textos secundarios**:
   - Tabs `ProblemCardsFrame`: `text-base font-normal leading-relaxed sm:text-lg md:text-xl`
   - Botones `SaleFlowSteps`: `text-base font-medium leading-tight sm:text-lg`
   - Descripción `PlanCard`: `text-base font-normal leading-relaxed sm:text-lg`; features: `text-base leading-snug`
   - `Header`: marca `text-lg font-medium leading-[0.92] tracking-tight`; enlaces `text-sm font-medium leading-[0.92] tracking-tight`
   - `Footer`: títulos `text-sm font-semibold tracking-tight`; enlaces/textos `text-sm leading-relaxed sm:text-base`
   - Badge `Popular`: `text-xs font-semibold`

---

## 4. Manejo de Espacios, Ritmo y Layout

- **Ritmo de pantalla completa (`svh`)**: prácticamente cada frame/sección usa `min-h-svh` (o `h-svh` en `ProblemFrame`) centrado verticalmente con Flexbox, funcionando como capítulos narrativos independientes.
- **Anchos máximos**:
  - `max-w-6xl` (1152px): `Header`, `HeroContent`, `GalleryCarousel`, `ProblemCardsFrame`, `OnboardingFrame`, grid de `SaleFlowSteps`, `ClarityFrame`, `Plans`.
  - `max-w-7xl` (1280px): `Gallery`, `ProblemFrame`, `OnboardingMethodFrame`, `SaleFlowSteps`, `ClarityScreens`, `AutonomyFrame`, controles de `AutonomyCardsFrame`, `Footer`.
  - `max-w-[84rem]` (1344px): `OnboardingMigrationFrame`.
  - `max-w-4xl`: mockup laptop (`OnboardingMethodFrame`), visual (`AutonomyFrame`), grid 2 cols de `Plans` (`lg:max-w-4xl`).
  - `max-w-xl` / `max-w-2xl` / `max-w-3xl` / `max-w-md`: acotan anchos de lectura en párrafos y cabeceras.
- **Padding horizontal de secciones**:
  - Secciones tipográficas centradas (`Hero`, `OnboardingFrame`, `SaleFlowFrame`): `px-6 sm:px-8 lg:px-20`.
  - Secciones con cards/visuales: `px-4 sm:px-8 lg:px-12` o `px-4 sm:px-6 lg:px-12` (`OnboardingMigrationFrame`: `px-4 sm:px-8 lg:px-10`).
- **Padding vertical y separación**:
  - Estándar en secciones visuales: `py-12` (`Gallery`, `SaleFlowSteps`, `ClarityFrame`, `ClarityScreens`) o `py-16 sm:py-24` (`OnboardingMigrationFrame`, `AutonomyCardsFrame`), subiendo a `py-20 sm:py-28` en `Plans`.
  - Espaciado título → descripción: `mt-3 sm:mt-4` a `mt-5 sm:mt-6`; excepción en `HeroContent` con `mt-20 sm:mt-28` para dar aire al H1 display.
  - Espaciado copy → visual/grid: `mt-8 sm:mt-10` (`ProblemFrame`, `OnboardingMethodFrame`, `AutonomyFrame`), `mt-10 sm:mt-12` (`OnboardingMigrationFrame`), `mt-12 sm:mt-16` (`ClarityFrame`), `mt-14 sm:mt-16` (`Plans`).
- **Anchors**: `#problem`, `#onboarding`, `#sale-flow`, `#clarity`, `#plans` definen `scroll-margin-top: 6rem; scroll-margin-bottom: 6rem;` en `globals.css`.
- **Grids clave**:
  - `OnboardingMigrationFrame`: `grid-cols-1 gap-10 md:grid-cols-3 md:gap-6 lg:gap-8`
  - `SaleFlowSteps`: `lg:grid-cols-[minmax(17rem,0.72fr)_minmax(0,1.28fr)] gap-8 lg:gap-12`
  - `ClarityScreens`: `lg:grid-cols-[minmax(16rem,0.72fr)_minmax(0,1.28fr)] gap-10 lg:gap-16`
  - `AutonomyCardsFrame`: carrusel horizontal con CSS Scroll Snap (`snap-x snap-proximity`), `gap-8 sm:gap-10 lg:gap-12`, sangría izquierda desktop `lg:pl-[35vw] lg:pr-16`, card 0 más ancha (`w-[84vw] sm:w-[34rem] md:w-[40rem]`) que el resto (`w-[80vw] sm:w-[26rem] md:w-[29rem]`).
  - `Plans`: `grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8`.
  - `Footer`: `grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12`.

---

## 5. Estilos en Cards, Contenedores y Sombras

- **Radios de borde**: `rounded-3xl md:rounded-4xl` (`sm:rounded-4xl` en `ProblemCardsFrame`) es el lenguaje de curvatura dominante en toda la landing.
- **Sombras difusas (tinte `#09090B`)**:
  - Estándar en figuras y card destacada: `shadow-[0_18px_50px_rgba(9,9,11,0.08)]` (y `0.1` en `ClarityScreens`).
  - Cards horizontales de `AutonomyCardsFrame`: `shadow-[0_14px_38px_rgba(9,9,11,0.08)]`.
  - Mockup de portátil (`OnboardingMethodFrame`): `shadow-[0_24px_64px_rgba(9,9,11,0.14)]`.
  - Contenedores ligeros (`GallerySlide`, `SaleFlowSteps`, botones activos): `shadow-sm`.

### Variantes de Cards en Home
1. **Card editorial (imagen arriba + texto sin caja debajo)** — `OnboardingMigrationFrame`, `AutonomyCardsFrame`:
   - `<figure>` independiente con `overflow-hidden rounded-3xl md:rounded-4xl bg-primary/5` y sombra difusa, sin borde.
   - Zoom sutil en hover sobre la imagen (`transition-transform duration-500 hover:scale-[1.03]`).
   - Título y descripción debajo (`mt-4 sm:mt-5`) directamente sobre el fondo `bg-background`.
2. **Slide de galería (`GallerySlide`)**:
   - Caja `rounded-3xl md:rounded-4xl border border-primary/10 shadow-sm` (`h-[68svh] min-h-135 max-h-175`).
   - Tres variantes de composición interna:
     - `inventory`: fondo `bg-background`, título centrado arriba, contenedor inferior izquierdo `h-[90%] w-[88%] sm:w-[74%] rounded-tr-3xl sm:rounded-tr-4xl bg-[#e9e6e2]`.
     - `overlay`: imagen full-bleed + degradado superior `h-52 bg-linear-to-b from-background/45 via-background/12 to-transparent` + título centrado arriba.
     - `device`: fondo `#f5f5f7`, título alineado a la izquierda arriba + imagen anclada abajo (`object-bottom`).
3. **Panel interactivo maestro (`SaleFlowSteps`)**:
   - Contenedor `rounded-3xl md:rounded-4xl border border-primary/10 bg-primary/5 p-5 sm:p-8 lg:p-10 shadow-sm` (`md:h-[68svh] md:min-h-135 md:max-h-175`).
   - Columna izquierda: botones pill (`rounded-full bg-primary/7 px-4 py-3 hover:bg-primary/12`) con `PlusIcon`; al activarse se transforman en tarjeta descriptiva (`rounded-3xl bg-primary/7 px-5 py-4 shadow-sm`).
4. **Card de plan (`PlanCard`)**:
   - Padding `p-8 sm:p-10`, `rounded-3xl md:rounded-4xl`, divisor interno `border-t border-primary/10 pt-6`.
   - Plan estándar: `border border-primary/10 bg-primary/5 hover:border-primary/20`, botón `Button` con `variant="outline" shape="pill" size="lg" fullWidth`.
   - Plan popular (`Empresarial`): `border-2 border-[#4c83df]/45 bg-background shadow-[0_18px_50px_rgba(9,9,11,0.08)]`, pill `"Popular"`, botón `variant="dark" shape="pill" size="lg" fullWidth`.
5. **Controles tipo pill y circulares**:
   - `GalleryCarousel`: contenedor `rounded-full bg-primary/7 px-4 py-1.5`; indicador activo `h-5 w-16 bg-primary` vs inactivo `h-5 w-5 bg-primary/45`.
   - `ProblemCardsFrame`: `tablist` en `rounded-full bg-primary/7 p-1`; tab activo `bg-primary text-background shadow-sm` vs `text-foreground/75 hover:bg-primary/8`.
   - `AutonomyCardsFrame`: flechas `size-10 rounded-full bg-primary/8 hover:bg-primary/15 disabled:opacity-35`.

---

## 6. Manejo de Imágenes

- **Implementación técnica**: todas usan `next/image` con `fill` dentro de contenedores `relative overflow-hidden` con altura o proporción explícita, más atributo `sizes` adaptado al breakpoint.
- **Encuadre y proporciones por componente**:
  - `ProblemFrame` (`/problemFrame1.png`): `h-[clamp(13rem,43svh,30rem)] max-w-5xl` con **`object-contain object-center`** (única imagen sin recorte).
  - `ProblemCardsFrame`: `aspect-16/8 min-h-48 sm:min-h-64` con `object-cover object-center`.
  - `OnboardingMethodFrame`: `aspect-[16/10]` dentro de marco de portátil, `object-cover object-center`.
  - `OnboardingMigrationFrame`: `aspect-[4/4.6]` (formato vertical), `object-cover object-center`.
  - `SaleFlowSteps`: `aspect-4/3 min-h-72`, `object-cover object-center`.
  - `ClarityFrame`: `aspect-video` (16:9), `object-cover object-center`.
  - `ClarityScreens`: `aspect-[4/3]`, `object-cover object-center`.
  - `AutonomyFrame`: `aspect-[16/10]`, `object-cover object-center`.
  - `AutonomyCardsFrame`: altura fija por breakpoint (`h-[22rem] sm:h-[26rem] md:h-[29rem]`), `object-cover object-center`.
  - `GallerySlide`: `inventory` usa `priority` y `object-cover object-[50%_52%]` + velo superior `from-white/12 to-transparent`; `overlay` usa `object-cover object-center` + gradiente `from-background/45`; `device` usa `object-cover object-bottom`.
- **Assets locales en `public/`**: `gallery2.jpg`–`gallery6.jpg`, `problem.jpg`, `galleryInventory.png`, `gallerySales.png`, `problemFrame1.png`. (`next.config.ts` habilita `reactCompiler: true` y `remotePatterns` HTTPS).

---

## 7. Navegación, Iconografía y Movimiento

- **Header adaptativo (`Header.tsx` + `Menu.tsx`)**:
  - Oculto inicialmente (`opacity-0 pointer-events-none`); aparece tras superar el trigger debajo de `Gallery`.
  - Barra fija de `52px` (`h-[52px]`), `bg-background/92 backdrop-blur-xl border-primary/10`.
  - En desktop (`lg+`): anclada arriba (`top-0`, `border-b`), grid de 3 columnas (`1fr auto 1fr`) con enlaces centrados en pills y acceso a `/auth/login`.
  - En móvil/tablet (`max-lg`): anclada abajo (`bottom-0`, `border-t`, con `env(safe-area-inset-bottom)`); abre overlay `Menu` a pantalla completa (`bg-background/95 backdrop-blur-xl`) animado con GSAP.
- **Iconografía**: `@phosphor-icons/react` (`UserCircleIcon`, `ListIcon`, `XIcon`, `PlusIcon`, `CaretLeftIcon`, `CaretRightIcon`, `CheckIcon`) en toda la landing (`Error.tsx` compartido usa `AlertTriangle` de `lucide-react`).
- **Animaciones GSAP**:
  - Intro inicial bloqueante (`HeroIntroSequence`, `z-2000`, `lockBodyScroll()`) que encadena marca → promesa con gradiente → mensaje de inventario antes de animar `HeroContent`.
  - Entradas con `ScrollTrigger` (`ease: "power2.out"`), transición de imagen en `SaleFlowSteps` con `clipPath` + `blur(6px)` + `scale` (`power3.out`), y `pin: true` + `scrub: 0.6` en `OnboardingMethodFrame`.
  - Todas las animaciones verifican `prefers-reduced-motion: reduce`.
  - Carrusel `GalleryCarousel` rota cada `6000ms` y se pausa al hacer hover.
