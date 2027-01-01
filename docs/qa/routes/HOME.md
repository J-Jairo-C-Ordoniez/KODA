

# QA-HOME-001 — Ruta principal

| Campo | Valor |
|---|---|
| Ruta | `/` |
| Rama de referencia | `1.0.0` |
| Archivo de entrada | `src/app/page.tsx` |
| Tipo | Ruta pública |
| Estado | Diseño de pruebas revisado |
| Ejecución | Pendiente |

## 1. Objetivo

Verificar que la ruta principal de KODA:

- Muestre correctamente la landing a visitantes.
- Gestione las sesiones autenticadas según el rol.
- Presente las secciones informativas y la navegación.
- Obtenga y presente los planes disponibles.
- Mantenga una experiencia funcional, accesible y adaptable a distintos dispositivos.

## 2. Archivos relacionados

### Entrada y composición

- `src/app/page.tsx`
- `src/app/layout.tsx`
- `src/features/landing/components/LandingPage.tsx`
- `src/features/landing/components/Main/Main.tsx`
- `src/features/landing/components/Footer/Footer.tsx`

### Secciones y navegación

- `src/features/landing/components/Main/sections/Hero.tsx`
- `src/features/landing/components/Main/sections/Gallery.tsx`
- `src/features/landing/components/Main/sections/Problem.tsx`
- `src/features/landing/components/Main/sections/Onboarding.tsx`
- `src/features/landing/components/Main/sections/SaleFlow.tsx`
- `src/features/landing/components/Main/sections/Clarity.tsx`
- `src/features/landing/components/Main/sections/Autonomy.tsx`
- `src/features/landing/components/Main/sections/Plans.tsx`
- `src/features/landing/components/Header/Header.tsx`
- `src/features/landing/components/Header/ui/Menu.tsx`
- `src/features/landing/components/Footer/ui/LinkColumn.tsx`

### Planes y autenticación

- `src/features/landing/hooks/useLandingPlans.ts`
- `src/features/landing/api/landing.api.ts`
- `src/features/landing/components/Main/ui/PlanCard.tsx`
- `src/app/(public)/api/plans/route.ts`
- `src/backend/crossCutting/plans/controllers/plan.controller.ts`
- `src/backend/crossCutting/plans/services/plan.service.ts`
- `src/lib/auth.ts`
- `src/lib/dashboardRoutes.ts`

## 3. Requisitos funcionales

| ID | Requisito | Comportamiento esperado |
|---|---|---|
| RF-H01 | Consulta de sesión | La ruta consulta la sesión antes de decidir qué contenido mostrar. |
| RF-H02 | Redirección por rol | Los usuarios autenticados con rol válido son enviados a su panel correspondiente. |
| RF-H03 | Visitante | Una persona sin sesión puede visualizar la landing. |
| RF-H04 | Rol desconocido o vacío | Si existe una sesión con rol inválido (desconocido o vacío), se invalida/limpia la sesión y se renderiza la landing directamente sin redirección HTTP a `/`. Si ocurre desde una ruta protegida (`/dashboard/*`), se limpia la sesión y se redirige a `/`. |
| RF-H05 | Composición | La landing presenta sus secciones principales y el footer. |
| RF-H06 | Obtención de planes | La sección de planes consulta `/api/plans`. |
| RF-H07 | Manejo de errores | Los errores de conexión, respuesta HTTP o JSON deben comunicarse al usuario. |
| RF-H08 | Presentación de planes | Cada tarjeta presenta nombre, descripción, precio, intervalo y características. |
| RF-H09 | Registro | El botón de selección de un plan dirige al registro. |
| RF-H10 | Navegación | Los enlaces permiten llegar a las secciones correspondientes. |
| RF-H11 | Menú móvil | El menú puede abrirse, cerrarse y navegar correctamente. |
| RF-H12 | Planes vacíos | Si `/api/plans` responde válidamente con `data: []`, no se renderiza la sección `#plans` ni su enlace de navegación en header/menú móvil/footer, sin mostrar alerta. |

## 4. Requisitos no funcionales

| ID | Requisito | Criterio |
|---|---|---|
| RNF-H01 | Seguridad | Las sesiones con roles inválidos no deben recibir un tratamiento equivalente al de visitantes sin sesión sin una decisión explícita. |
| RNF-H02 | Integridad | Los datos recibidos deben respetar el contrato esperado por las tarjetas. |
| RNF-H03 | Usabilidad | Los estados de carga y error deben ser comprensibles. |
| RNF-H04 | Responsive | La landing debe funcionar en móvil, tablet y escritorio. |
| RNF-H05 | Accesibilidad | La navegación debe poder utilizarse mediante teclado y tecnologías de asistencia. |
| RNF-H06 | Movimiento | Las animaciones deben respetar la preferencia de movimiento reducido. |
| RNF-H07 | Rendimiento | La carga inicial y la presentación de contenido deben ser estables. |

## 5. Escenarios de prueba

### EP-H01 — Sesión y redirecciones

| ID | Caso | Resultado esperado |
|---|---|---|
| TC-H01 | Visitante sin sesión | Se muestra la landing. |
| TC-H02 | Usuario con rol `superAdmin` | Redirección a `/dashboard/admin/metrics`. |
| TC-H03 | Usuario con rol `admin` | Redirección a `/dashboard/business`. |
| TC-H04 | Usuario con rol `employee` | Redirección a `/dashboard/employee/sales`. |
| TC-H05 | Sesión con rol desconocido | Se detecta rol inválido, se limpia/revoca la sesión y se renderiza la landing sin redirección HTTP. |
| TC-H06 | Sesión con rol vacío | Se detecta rol vacío como sesión inválida, se limpia/revoca la sesión y se renderiza la landing directamente. |
| TC-H06b | Limpieza efectiva de la sesión | Las cookies `next-auth.session-token` / `__Secure-next-auth.session-token` quedan expiradas (`maxAge: 0`) y `signOut({ redirect: false })` limpia el estado en cliente. |
| TC-H06c | Acceso posterior a `/` como visitante | Una solicitud posterior a `/` ya no reutiliza la sesión inválida y se muestra la landing como visitante. |
| TC-H06d | Sin bucle de redirecciones | Ni `/` ni `/dashboard/*` producen un bucle de redirecciones ante una sesión con rol inválido (desde `/dashboard/*` se limpia la sesión y se redirige a `/`). |
| TC-H07 | Error al consultar la sesión | Se verifica la respuesta del servidor y el tratamiento del error. |

### EP-H02 — Renderizado de la landing

| ID | Caso | Resultado esperado |
|---|---|---|
| TC-H08 | Renderizado general | Se muestra `LandingPage` sin errores. |
| TC-H09 | Orden de secciones | Las secciones aparecen en el orden definido en `Main`. |
| TC-H10 | Footer | Se muestran las columnas de navegación, enlaces legales y ubicación. |
| TC-H11 | Metadatos | Se comprueba el título y descripción de la página. |

### EP-H03 — Obtención y presentación de planes

| ID | Caso | Resultado esperado |
|---|---|---|
| TC-H12 | Inicio de consulta | Se muestra el estado de carga. |
| TC-H13 | Respuesta exitosa | Se presentan las tarjetas recibidas. |
| TC-H14 | Error de conexión | Se informa que no fue posible conectarse. |
| TC-H15 | Respuesta HTTP fallida | Se muestra un mensaje de error adecuado. |
| TC-H16 | JSON inválido | Se muestra un mensaje de error sin romper la sección. |
| TC-H17 | Respuesta exitosa sin planes (`data: []`) | No se renderiza la sección `#plans` ni el enlace `#plans` (header, menú móvil y footer), sin mostrar alerta. |
| TC-H18 | Datos inválidos o incompletos | Se valida el contrato con Zod; se muestra el error de consulta sin romper la landing y manteniendo visible `#plans`. |
| TC-H19 | Plan Empresarial | Se verifica la etiqueta de popularidad cuando corresponde. |
| TC-H20 | Características del plan | Se presentan correctamente todas las características recibidas. |
| TC-H21 | Selección de plan | El botón dirige a `/auth/register`. |

### EP-H04 — Navegación e interfaz

| ID | Caso | Resultado esperado |
|---|---|---|
| TC-H22 | Navegación de escritorio | Los enlaces llevan a sus secciones correspondientes. |
| TC-H23 | Apertura del menú móvil | El menú se abre y bloquea el desplazamiento del documento. |
| TC-H24 | Cierre del menú móvil | Puede cerrarse mediante el botón y la tecla Escape. |
| TC-H25 | Navegación desde el menú móvil | Los enlaces de sección realizan el desplazamiento esperado. |
| TC-H26 | Navegación del footer | Los enlaces de autenticación y legales llevan a sus destinos. |
| TC-H27 | Responsive | Se comprueba la distribución en distintos tamaños de pantalla. |
| TC-H28 | Teclado y foco | Los controles son accesibles y el foco es visible. |
| TC-H29 | Movimiento reducido | Las animaciones respetan `prefers-reduced-motion`. |

### EP-H05 — Rendimiento y estabilidad

| ID | Caso | Resultado esperado |
|---|---|---|
| TC-H30 | Carga inicial | No se presentan errores críticos de renderizado. |
| TC-H31 | Animaciones y scroll | Las animaciones no bloquean la navegación ni generan errores. |
| TC-H32 | Cambios de tamaño | La interfaz se mantiene estable al redimensionar. |
| TC-H33 | Consola del navegador | No aparecen errores inesperados durante el recorrido. |

## 6. Diseño técnico de pruebas

Herramientas previstas:

- **Vitest:** pruebas unitarias para lógica y funciones aisladas.
- **React Testing Library:** pruebas de componentes y estados de interfaz.
- **Playwright:** pruebas E2E de navegación, sesión y comportamiento real del navegador.
- **TypeScript y ESLint:** comprobaciones estáticas.
- **Entorno de pruebas:** datos y servicios aislados de producción.

Distribución sugerida:

| Tipo | Casos principales |
|---|---|
| Unitarias | TC-H02 a TC-H07, lógica del reducer y tratamiento de respuestas de planes. |
| Integración | TC-H12 a TC-H21, interacción entre hook, API y componentes. |
| E2E | TC-H01 a TC-H11 y TC-H22 a TC-H33. |

Los casos pueden dividirse en pruebas más pequeñas cuando se implemente cada suite.

## 7. Registro de ejecución

Estados permitidos:

- `PASS`: resultado esperado obtenido.
- `FAIL`: comportamiento distinto al esperado.
- `BLOCKED`: no fue posible ejecutar por una dependencia o bloqueo.
- `SKIPPED`: prueba aplazada justificadamente.

| ID | Estado | Evidencia | Observaciones |
|---|---|---|---|
| TC-H01 — TC-H33 | PENDIENTE | — | No ejecutados |

## 8. Hallazgos de revisión estática

| ID | Hallazgo | Prioridad | Acción |
|---|---|---|---|
| H-01 | Una sesión con rol vacío puede llegar a mostrar la landing. | Alta | Definir y verificar el comportamiento esperado. |
| H-02 | `getServerSession()` no tiene manejo local explícito de errores. | Media | Diseñar y ejecutar prueba de error de sesión. |
| H-03 | La sección de planes no presenta un estado vacío explícito. | Media | Evaluar incorporación de mensaje para `data: []`. |
| H-04 | El estado de carga utiliza un loader visual sin una indicación de estado accesible explícita. | Baja | Comprobar lector de pantalla y semántica de carga. |
| H-05 | La etiqueta Popular depende de una comparación literal con `Empresarial`. | Baja | Comprobar el comportamiento con distintos nombres y datos. |

## 9. Criterios de finalización

La ruta podrá considerarse validada cuando:

1. Los casos críticos de sesión y redirección estén ejecutados.
2. La obtención de planes funcione con respuestas exitosas y fallidas.
3. La navegación principal y móvil haya sido comprobada.
4. No existan defectos críticos o altos sin resolver.
5. Se hayan realizado comprobaciones responsive y de accesibilidad.
6. Los resultados y evidencias estén registrados.
7. Los defectos encontrados hayan sido corregidos y probados nuevamente.

## 10. Estado actual

**Diseño de pruebas revisado. Ejecución pendiente.**

La revisión estática se realizó sobre la rama `1.0.0`. No se han ejecutado pruebas automatizadas ni pruebas manuales en navegador.

