# Plan de tareas UI/UX — ARI Expo

> **Estado:** EN EJECUCIÓN — enfoque conservador aprobado. Se mantiene la identidad visual actual (paleta azul/slate, tarjetas blancas, Material Icons y tipografía del sistema). No se introduce una nueva marca visual.
> **Alcance:** `ari-expo` (mobile Android/iOS + web desktop).
> **Referencias:** auditoría UI/UX basada en las skills `frontend-design` e `interface-design`.
> **Regla de oro:** cambios de presentación, accesibilidad, navegación visual y componentes. **No modificar lógica de negocio ni contratos con el backend.**


## 0. Progreso de ejecución

| Fase | Estado | Notas |
| --- | --- | --- |
| 0. Fundaciones | ✅ Completada (F0.11 pausada) | `theme/tokens.json`, Tailwind, tema de navegación, helpers de tema/responsive y componentes base |
| 1. Correcciones críticas P0 | ✅ Completada | Selects con búsqueda/cancelar real, auth oscuro y cómodo, acciones reales, dark mode de alertas/menús/modales, estados de error/refresh |
| 2. Mobile + sistema + a11y | ✅ Completada | Responsive, formularios agrupados, reports/record/team detail/settings refactorizados, headers consistentes, accesibilidad y copy |
| 3. Desktop | ✅ Completada | Sidebar, tabla de personas, layouts y modales listos; QA real en navegador a 1024/1280/1440/1920 px |
| 4. Firma conservadora y pulido | 🟡 Casi completa | F4.1 cancelada, tokens actuales, tira del año de servicio, limpieza de plantillas y sistema documentado; solo pendiente háptica ampliada (F4.4) |

**Verificación ejecutada:** `npx tsc --noEmit` sin errores · `npm run lint` sin errores (solo warnings preexistentes de hooks) · `npx expo export --platform web` OK · **QA E2E real** con backend Nest + PostgreSQL en Docker + Chromium: 21/21 pasos OK, viewports 390/800/1024/1280/1440/1920, claro/oscuro, sin errores de consola.

Leyenda: ⬜ Pendiente · 🟡 En curso · ✅ Completada · ⏸ Pausada / requiere decisión · ➖ Cancelada por enfoque conservador

---

## 1. Guardrails

### Zona protegida (no tocar salvo autorización explícita)
- `services/**`, `types/**`, `constants/config.ts`, `constants/person.ts`.
- `utils/date.utils.ts` y cualquier cálculo de año de servicio, período inicial, fecha límite o progreso.
- `components/ctx.tsx`, `hooks/useHasPermission.ts`, `hooks/useStorageState.ts`.
- Payloads, validaciones y permisos en:
  - `app/people/new.tsx`, `app/people/[id].tsx`, `app/auth/sign-up.tsx`.
  - `app/teams/new.tsx`, `app/teams/edit/[id].tsx`, `components/teams/teamForm.tsx`.
  - `app/people/[id]/reports/new.tsx` (crear/actualizar informe, `handleCreate`, `handleUpdate`, `loadExistingReport`).
  - `app/people/[id]/reports/record.tsx` (`canEditReport`, cálculos de horas/progreso, constantes de módulo).
  - `app/settings/regular-pioneers-activity.tsx` (umbral >599 h, cálculos y HTML del PDF).
  - `app/settings/monthly-summary.tsx` (fetch y selección de período).
  - `app/settings/congregations/index.tsx` (paginación, búsqueda, CRUD).
  - `app/(tabs)/index.tsx`, `people.tsx`, `teams.tsx`, `settings.tsx` (fetches, servicios y permisos).
- Si una mejora parece requerir un cambio de regla de negocio o de contrato: **detenerse y consultar**, no asumir.

### Reglas de ejecución
1. Props nuevas siempre opcionales y retrocompatibles; si cambia una API interna de componente, migrar todos los usos en la misma tarea.
2. No introducir dependencias nuevas sin aprobación (el único candidato es fuentes en F4.1).
3. Mantener funcionamiento Android, iOS y web; validar al menos una vez en cada plataforma.
4. Cada tarea incluye sus criterios de aceptación (CA); no marcar como hecha sin verificarlos.
5. Respetar el orden de dependencias: Fase 0 → Fase 1 → Fase 2 → Fase 3 → Fase 4. Las tareas P0 de Fase 1 pueden ejecutarse mientras se estabilizan componentes de Fase 0, pero no antes de los tokens (F0.1).

### Prioridades y esfuerzo
- **P0:** bloquea comodidad, confianza o claridad; riesgo bajo; hacer primero.
- **P1:** responsive, sistema de diseño, accesibilidad, formularios y desktop.
- **P2:** firma visual, tipografía, motion, pulido y limpieza.
- **Esfuerzo:** S (≤2 h), M (2–6 h), L (>6 h).

### Definition of Done global
- Funciona en mobile 320–430 px, tablet 768 px y desktop 1280–1920 px.
- Modo claro y oscuro coherentes (sin fondos blancos hardcodeados ni iconos sin contraste).
- Controles interactivos ≥44×44 px efectivos; foco visible y hover en web.
- Sin botones muertos, acciones duplicadas ni estados de error silenciosos en pantallas tocadas.
- Textos legibles (mínimo 12 px para metadatos, contraste AA donde aplique).
- `npm run lint` sin errores nuevos; verificación manual del flujo afectado.

---

## 2. Resumen de fases

| Fase | Foco | Prioridad | Tareas |
| --- | --- | --- | --- |
| 0 | Fundaciones: tokens, helpers, componentes base | P0–P1 | F0.1–F0.12 |
| 1 | Quick wins críticos: dead controls, selects, auth, dark mode, estados | P0 | F1.1–F1.14 |
| 2 | Mobile + sistema de componentes + formularios + a11y | P1 | F2.1–F2.18 |
| 3 | Desktop: sidebar, tablas, layouts de 2 columnas, teclado | P1 | F3.1–F3.8 |
| 4 | Firma visual, tipografía, paleta de dominio, motion, limpieza | P2 | F4.1–F4.7 |

---

## 3. Fase 0 — Fundaciones

### F0.1 — Tokens únicos de diseño · P0 · M · ✅
**Archivos:** `theme/tokens.json` (nuevo), `tailwind.config.js`, `constants/theme.ts`
- Crear una única fuente de verdad para: superficies (0/1/2), bordes (1/2/3), texto (1–4), acción primaria, colores semánticos (éxito/aviso/peligro/inactivo), radio, spacing y tipografía.
- Consumir el JSON desde `tailwind.config.js` y desde `constants/theme.ts`; mapear `Colors` para React Navigation y `ThemedView`/`ThemedText` sin romper exports actuales.
- Mantener las clases actuales como alias de migración (no romper pantallas aún no migradas).
- Definir una sola estrategia de profundidad (bordes sutiles + cambio de superficie + sombra suave solo si hace falta).
- **CA:** un cambio de token se refleja en Tailwind, React Navigation y estilos JS. Sin hex duplicados nuevos en pantallas.

### F0.2 — Helpers de tema · P0 · S · ✅
**Archivos:** `hooks/use-theme-colors.ts` (nuevo)
- Hook que devuelve colores semánticos resueltos según esquema claro/oscuro, para `color` de iconos y estilos JS.
- **CA:** elimina la necesidad de `color="#64748b" className="dark:..."` (que no funciona en iconos).

### F0.3 — Breakpoints centralizados · P1 · S · ✅
**Archivos:** `hooks/use-responsive.ts` (nuevo)
- Breakpoints únicos: `sm 640`, `md 768`, `lg 1024`, `xl 1280`; devuelve `isMobile/isTablet/isDesktop/columns/gutter`.
- **CA:** ninguna pantalla nueva vuelve a hardcodear `width < 360/560/640`; las existentes se migran en Fase 2.

### F0.4 — Icono temático · P1 · S · ✅
**Archivos:** `components/ui/icon.tsx` (nuevo)
- Wrapper de `MaterialIcons` con `color` desde F0.2, escala de tamaños y `accessibilityLabel` opcional.
- **CA:** iconos legibles en claro/oscuro; iconos decorativos marcados como ocultos para lectores cuando aplique.

### F0.5 — Botón base · P1 · M · ✅
**Archivos:** `components/ui/button.tsx` (nuevo)
- Variantes `primary/secondary/ghost/destructive`, tamaños con altura mínima táctil 44, estado `loading`, `disabled`, botón solo-icono con `accessibilityLabel` obligatorio.
- Equivalente web de `hover`/`focus-visible`/`active`; sin sombras de color con `shadowOpacity` alta.
- **CA:** reemplaza botones duplicados y homogeneiza radios, alturas y feedback al pulsar.

### F0.6 — Card/Surface reutilizable · P1 · S · ✅
**Archivos:** `components/ui/card.tsx` (nuevo), `components/themed-card.tsx`
- Unificar las copias de `styles.floatingCard` (`index.tsx`, `monthly-summary.tsx`, `regular-pioneers-activity.tsx`).
- `ThemedCard`: migrar o marcar como obsoleto una vez reemplazado; no dejar dos cards con estilos distintos.
- **CA:** una sola definición de borde/sombra/radio para tarjetas.

### F0.7 — Badges semánticos y de privilegios · P1 · S · ✅
**Archivos:** `components/ui/badge.tsx` (nuevo)
- Badges por tono semántico (`success/warning/danger/info/neutral`) y mapa visual compartido para privilegios (Precursor Regular/Especial, Anciano, Siervo Ministerial, Misionero) y estado activo/inactivo.
- Solo presentación: las condiciones (`person.is_elder`, etc.) siguen en cada pantalla sin cambios.
- **CA:** el mismo atributo tiene el mismo color en `personCard`, `record`, `personForm` y `teams/[id]`.

### F0.8 — Sheet/Dialog responsive · P1 · M · ✅
**Archivos:** `components/ui/bottom-sheet.tsx` (nuevo)
- Mobile: bottom sheet con handle, `maxHeight`, scroll interno, cierre por backdrop, botón de cierre ≥44.
- Desktop/web: diálogo centrado o popover, no hoja pegada al borde inferior; `Escape` para cerrar; foco inicial y retorno de foco donde sea viable en web.
- **CA:** `SelectField`, `DateField`, `SelectionModal` y modales de congregaciones pueden migrar sin duplicar animaciones ni layout.

### F0.9 — Shell y headers · P1 · M · ✅
**Archivos:** `components/ui/screen.tsx` (nuevo)
- `ScreenContainer` con anchos por tipo: dashboard `max-w-7xl`, formulario/detalle `max-w-2xl/3xl`, ajustes `max-w-2xl`; `PageHeader` alineado al mismo contenedor; manejo de safe areas sin `+14` mágico.
- **CA:** headers y contenido comparten eje en todos los anchos; deja de haber pantallas sin `max-w`.

### F0.10 — Estados compartidos · P1 · S · ✅
**Archivos:** `components/ui/state-view.tsx` (nuevo), `components/ui/no-data.tsx`, `components/ui/loading.tsx`, `components/ui/skeleton.tsx`
- `LoadingState`, `EmptyState`, `ErrorState` (con `onRetry`) y variantes de skeleton por bloque.
- Mantener exports `NoData` y `Loading` para no romper usos actuales.
- **CA:** todas las pantallas pueden mostrar vacío/error/carga con el mismo lenguaje visual.

### F0.11 — Orientación y tablets · P0 · S · ⏸
**Archivo:** `app.json`
- *No ejecutada:* se mantiene `"orientation": "portrait"` hasta confirmación de producto. El layout responsive ya funciona en tablet/desktop web sin cambiar la orientación nativa.
- **CA:** decisión documentada; tablet/landscape usable cuando se apruebe.

### F0.12 — Base CSS web · P1 · S · ✅
**Archivo:** `global.css`
- Scrollbar con variables/tokens y soporte oscuro; tipografía provisional del sistema hasta F4.1; estilos de foco coherentes.
- **CA:** modo oscuro no muestra scrollbar clara; sin `Inter` declarada sin cargar.

---

## 4. Fase 1 — P0: correcciones críticas

### Auth y formularios base

#### F1.1 — `SelectField` usable y correcto · P0 · M · ✅
**Archivos:** `components/ui/selectField/index.tsx`, `components/ui/selectField/types.ts`
- Nueva prop opcional `searchable` con input de búsqueda y estado vacío.
- Altura máxima y scroll real para listas largas (hasta 1000 congregaciones).
- Modo múltiple: mantener selección temporal local; **Confirmar** aplica `onChange`, **Cancelar/backdrop** descarta. (Cambio de interacción UI; no altera reglas de negocio.)
- Cierres ≥44 px, opciones con altura cómoda, `accessibilityRole`, `selected`/`checked`; usar F0.8 para presentación responsive.
- **CA:** elegir congregación entre 1000 con búsqueda; cancelar en roles no deja roles seleccionados; single-select sigue cerrando al elegir.

#### F1.2 — `DateField` cómodo · P0 · M · ✅
**Archivos:** `components/ui/dateField/index.tsx`
- Auto-scroll inicial a día/mes/año seleccionados (o fecha actual si no hay valor).
- Columnas con ítems ≥44 px, cierre ≥44, `accessibilityLabel`; botón "Hoy" que solo selecciona la fecha actual (sin cambiar la regla de fecha por defecto).
- Presentación responsive vía F0.8; mantener el formato `YYYY-MM-DD` y `onChange` intactos.
- **CA:** abrir con valor existente muestra ese día/mes/año; no hay que buscar manualmente 100 años.

#### F1.3 — `InputField` completo · P0 · M · ✅
**Archivos:** `components/ui/inputField/index.tsx`, `components/ui/inputField/types.ts`
- Props opcionales nuevas: `keyboardType`, `autoCapitalize`, `autoComplete`, `textContentType`, `returnKeyType`, `onSubmitEditing`, `error`, `helperText`, `maxLength` (solo paso a `TextInput`).
- Tipo `"phone"` mapeado a teclado telefónico; `autoCapitalize` según campo (nombres `words`, email/password `none`).
- Mostrar `error`/`helperText` debajo del campo con color semántico y `accessibilityState`; no inventar validaciones.
- Mantener toggle de contraseña con label accesible ≥44; estilos `disabled` claros.
- **CA:** formularios existentes compilan sin cambios; nombres capitalizan, email/teléfono abren teclado correcto; errores pueden mostrarse inline cuando el llamador los tenga.

#### F1.4 — Login: congregación y comodidad · P0 · M · ✅
**Archivo:** `app/auth/sign-in.tsx`
- Pasar `searchable` al selector de congregación; orden/valores exactos sin cambios.
- Botón de envío con estado `loading` del componente; evitar doble envío mientras carga; mantener `ShowAlert` y `signIn` iguales.
- `returnKeyType`/`onSubmitEditing` entre campos, `autoComplete`; teclado y scroll cómodos en pantallas pequeñas.
- Revisar contraste del hero/decoración; quitar gradiente si no se renderiza en nativo (sustituir por superficie/token o `expo-linear-gradient` solo con aprobación).
- **CA:** login completo con teclado visible y congregación encontrada por búsqueda; lógica de sesión intacta.

#### F1.5 — Registro de usuario: tema y flujo · P0 · M · ✅
**Archivo:** `app/auth/sign-up.tsx`
- Migrar a tokens y modo oscuro (`bg-background-page`/`text-text-main` legacy → tokens semánticos).
- Selectores de congregación/roles con búsqueda y cancelar correcto (F1.1).
- Mostrar checklist visual de requisitos de contraseña derivada de `validatePassword` **sin modificar la función ni `handleSignUp`** (solo presentación).
- **Decisión aprobada:** reemplazar el footer "Inicia Sesión" que ejecuta `signOut` por "Volver a ajustes" usando `router.back()`; no se toca la lógica de sesión.
- Errores de campos con `error` de F1.3 cuando aplique, manteniendo alertas actuales si se prefiere.
- **CA:** pantalla usable en oscuro; admin puede registrar usuario sin cerrar su sesión; validaciones existentes siguen disparando igual.

### Navegación y pantallas principales

#### F1.6 — Tabs: idioma e iconos · P0 · S · ✅
**Archivo:** `app/(tabs)/_layout.tsx`
- Cambiar título "Home" a "Inicio".
- Iconos con color de tema (o wrapper F0.4) y labels accesibles; no cambiar rutas ni orden.
- **CA:** tabs legibles en claro/oscuro; textos consistentes en español.

#### F1.7 — Inicio: quitar ruido y corregir estados · P0 · M · ✅
**Archivo:** `app/(tabs)/index.tsx`
- Eliminar o deshabilitar con claridad botones sin acción: campana y "Ver todo" si no existen las vistas (no inventar navegación).
- Quitar el chip hardcodeado `+12%` (dato falso); no reemplazarlo por otro cálculo hasta definir negocio.
- Corregir copy con tildes ("ningún", "después", "¡Qué bien!") y contraste del hero (`sky-500` + blanco no pasa AA; usar tono más oscuro/tokens).
- Añadir estado de error con "Reintentar" cuando falle `getReportCongregationHome` y `RefreshControl`; mantener skeleton, datos y cálculos de progreso intactos.
- **CA:** no hay botones muertos; el hero cumple contraste; si la API falla se ve error y se puede reintentar.

#### F1.8 — Personas: acciones y búsqueda · P0 · M · ✅
**Archivo:** `app/(tabs)/people.tsx`
- Quitar iconos muertos (`tune`, campana si no existe notificación) y añadir botón "X" para limpiar búsqueda.
- Dejar una sola acción primaria por contexto: CTA en header solo desktop, FAB solo mobile; ocultar FAB en desktop (no duplicar).
- Error state + retry y `RefreshControl`; mantener filtros, orden y fetch.
- **CA:** un solo "Añadir persona" visible según viewport; búsqueda se limpia con un toque; error/retry funciona.

#### F1.9 — Grupos: acciones y búsqueda · P0 · M · ✅
**Archivo:** `app/(tabs)/teams.tsx`
- Quitar botón filtro e icono `tune` sin acción; añadir limpiar búsqueda.
- Añadir CTA "Nuevo grupo" en header desktop; FAB solo mobile (misma pauta que Personas).
- Error state + retry + `RefreshControl`; no tocar `teamService` ni cálculo de totales.
- **CA:** desktop tiene acción visible sin FAB flotante; mobile conserva FAB; estados de error/refresh.

#### F1.10 — Ajustes: acciones reales y logout seguro · P0 · M · ✅
**Archivo:** `app/(tabs)/settings.tsx`
- "Análisis por año de servicio": ocultar hasta existir o mostrarlo deshabilitado con badge "Próximamente" (sin `ShowAlert` de engaño).
- Un solo punto de cierre de sesión (header o tarjeta inferior) con confirmación usando los botones de `ShowAlert`; mantener `signOut`.
- `handleSyncPeopleStatus`: mostrar error con `ShowAlert` en catch (hoy solo `console.error`) y estado de carga claro en el ítem; no cambiar payload.
- Revisar divisores/estilos con tokens; no tocar roles ni permisos.
- **CA:** no hay acciones falsas; logout pide confirmación; sync exitoso abre modal y fallo muestra error.

#### F1.11 — AlertDialog en oscuro y accesible · P0 · M · ✅
**Archivos:** `components/ui/AlertDialog.tsx`, `components/providers/AlertProvider.tsx`
- Migrar colores hardcodeados a tokens (fondo, textos, bordes, acciones destructivas/cancelar) y soporte oscuro real.
- Botones con altura táctil ≥44; orden/estilos según `style` actuales; animación con easing de salida suave (sin spring excesivo).
- En web: cerrar con Escape y foco inicial en el diálogo/botón; no cambiar la API `ShowAlert`/provider.
- **CA:** diálogo legible en ambos temas; botones cómodos; confirmaciones existentes funcionan igual.

#### F1.12 — PersonCard: menú y badges · P0 · M · ✅
**Archivos:** `components/people/personCard.tsx`
- Eliminar `backgroundColor: "white"` inline en el menú y usar tokens/dark reales.
- Menú contextual: mantener dentro del viewport (abrir hacia arriba si no cabe), ancho consistente, opciones ≥44; en mobile evaluar F0.8 conservando las mismas acciones.
- Botón `more-vert` ≥44; badges con `flex-wrap` y componente F0.7; no romper con 2+ roles.
- Labels accesibles en menú, botón y estado del punto rojo; texto de estado coherente ("Activo"/"Inactivo").
- **No cambiar** rutas de los `Link`, condición de permiso `PERSON_DELETE` ni flujo de confirmación de borrado.
- **CA:** menú visible en oscuro, no se sale de pantalla, acciones intactas; badges no se cortan.

#### F1.13 — Modal de sincronización · P0 · S · ✅
**Archivo:** `components/SyncResultModal.tsx`
- Tokens para todos los colores, botón cerrar ≥44 y con label, reemplazar emoji ⚠️ por icono del set, listas con scroll usable.
- **CA:** legible en claro/oscuro y accesible; sin cambios en contenido ni props.

#### F1.14 — Congregaciones: modales y acciones · P0 · M · ✅
**Archivo:** `app/settings/congregations/index.tsx`
- Migrar tarjetas y modales de edición/creación a tokens (hoy `bg-white`, `border-slate-100`, inputs manuales).
- Botones de editar/eliminar ≥44 con labels accesibles; FAB con safe area y sin `position: fixed` conflictivo; usar F0.8 en web cuando aplique.
- Estado de error con retry para la carga; mantener paginación, búsqueda con debounce, validaciones y CRUD exactamente iguales.
- **CA:** modales correctos en oscuro; acciones táctiles y etiquetadas; flujos de crear/editar/eliminar sin regresiones.

---

## 5. Fase 2 — P1: mobile, sistema de componentes y accesibilidad

#### F2.1 — Navegación y tema raíz · P1 · M · ✅
**Archivos:** `app/_layout.tsx`, `app/(tabs)/_layout.tsx`
- `ThemeProvider` de React Navigation alimentado por F0.1; `StatusBar` coherente; opciones de `Stack` homogéneas (duración/easing sin cambios de auth).
- Mobile: tab bar con safe area inferior, altura cómoda, iconos/labels con contraste; ocultar/adaptar en desktop según F3.1.
- No tocar redirecciones de sesión ni `navigationState`.
- **CA:** navegación se ve consistente en ambos temas y plataformas; rutas y guards intactos.

#### F2.2 — Layouts de secciones · P1 · S · ✅
**Archivos:** `app/people/_layout.tsx`, `app/teams/_layout.tsx`, `app/settings/_layout.tsx`, `app/settings/congregations/_layout.tsx`
- Unificar criterio de headers (custom `PageHeader` o header nativo, pero uno solo), transiciones suaves y `headerShown` coherente con F0.9.
- Mantener `presentation` modal/card existente salvo justificación visual.
- **CA:** mismas rutas y presentaciones; sin headers duplicados ni saltos.

#### F2.3 — Inicio responsive · P1 · L · ✅
**Archivo:** `app/(tabs)/index.tsx`
- Usar `ScreenContainer` (F0.9) y `useResponsive`; desktop 2 columnas (resumen/acciones + actividad), mobile apilado. Apilar stat cards por debajo de `sm` (no `<360`).
- Reemplazar tarjetas duplicadas por `Card`/`Badge`; extraer hero a componente compartido con `monthly-summary.tsx`.
- Skeleton responsive al layout real; perfil con nombre/fecha y congregación visible; no tocar fetches, logs ni porcentaje.
- **CA:** 360 px sin tarjetas apretadas; desktop aprovecha ancho sin líneas larguísimas; paridad claro/oscuro.

#### F2.4 — Personas responsive · P1 · L · ✅
**Archivos:** `app/(tabs)/people.tsx`, `components/people/filterBar.tsx`
- Header sticky con `ScreenContainer`; en mobile compactar (título + contador + búsqueda + filtros en chips) y en desktop búsqueda/filtros en una fila.
- `FilterBar`: chips ≥44, `accessibilityState={{selected}}`, feedback de scroll horizontal; etiquetas pueden acortarse visualmente sin cambiar keys ni filtrado.
- FAB con safe area y separado de la tab bar; `contentContainerStyle` con padding acorde.
- **CA:** filtros y búsqueda se sienten cómodos en 360 px y desktop; lógica de filtros intacta.

#### F2.5 — Grupos y TeamCard · P1 · M · ✅
**Archivos:** `app/(tabs)/teams.tsx`, `components/teams/teamCard.tsx`
- Aplicar `ScreenContainer`, grid 1/2/3 columnas con `useResponsive` (revisar comportamiento real de `numColumns` y claves).
- `TeamCard`: estados hover/focus en web, targets y labels accesibles, unificar paleta decorativa (sin arcoíris arbitrario) manteniendo el icono/colores por `team.id` solo si se tokeniza; no cambiar datos mostrados.
- **CA:** grid alineado en todos los anchos; tarjeta navegable por teclado en web.

#### F2.6 — Ajustes responsive · P1 · M · ✅
**Archivo:** `app/(tabs)/settings.tsx`
- Header y contenido alineados en el mismo contenedor (eliminar `max-w-md` desalineado); en desktop layout de 2 columnas o columna centrada de `max-w-2xl` con secciones claras.
- Ítems de lista con altura táctil, hover/focus y separadores tokens; iconos con F0.4; no tocar permisos de secciones.
- **CA:** título y tarjetas comparten eje; navegación por teclado visible en web.

#### F2.7 — PersonForm mobile-first · P1 · L · ✅
**Archivo:** `components/people/personForm.tsx`
- Agrupar privilegios por grupos de exclusión ya existentes: (Anciano/Siervo Ministerial), (Precursor Regular/Especial/Misionero), (Otras Ovejas/Ungido) + Activo. Puede ser segmented/chips o checkboxes agrupados; **mantener `handleChange` y los mismos campos/valores**.
- Desktop: layout 2 columnas con formulario `max-w-3xl`; mobile: una columna, secciones colapsables si es necesario.
- Header/back consistente (F0.9), footer seguro con teclado (KAV correcto por plataforma), botón deshabilitado con explicación visible de campos faltantes (solo reflejo de `isFormValid`).
- Inputs con `autoCapitalize="words"` en nombres, `type="phone"` en teléfono, errores/ayudas y labels accesibles; `isViewing` claramente no editable.
- **No cambiar** validaciones de `app/people/new.tsx`/`[id].tsx` ni envío.
- **CA:** mismo payload al guardar; menos scroll y más claridad; teclado no tapa guardar; usable en desktop.

#### F2.8 — TeamForm · P1 · M · ✅
**Archivo:** `components/teams/teamForm.tsx`
- Ancho de formulario `max-w-xl` (hoy inputs de hasta 7xl), eliminar `colorScheme` sin uso, placeholder de dominio ("Ej. Grupo 1" / "Grupo de servicio") en lugar de "Equipo de Diseño".
- Footer con safe area y teclado; error accesible con `accessibilityLiveRegion`; header consistente; estados de carga.
- Mantener validación (`name.trim`) y `onSubmit` tal cual.
- **CA:** formulario cómodo en mobile y desktop; misma lógica de creación/edición.

#### F2.9 — Nuevo informe · P1 · L · ✅
**Archivo:** `app/people/[id]/reports/new.tsx`
- Separar estado de carga inicial del de envío: no reemplazar todo el formulario por `<Loading />` al guardar; deshabilitar botón con spinner local. Mantener payload y handlers idénticos.
- Header con `ScreenContainer`, layout `max-w-2xl` (desktop 2 columnas: período/publicador + actividad), filas táctiles con inputs de horas más anchos y teclado numérico.
- Unificar controles booleanos (Switch o checkbox consistente) sin cambiar valores; etiquetas y estados accesibles; footer fuera del scroll correctamente con KAV por plataforma.
- Historial: reutilizar `Badge`/`Card`, no mostrar "h" si no aplica (mantener condición actual), mejorar jerarquía; "Ver Todo" con target ≥44.
- Skeleton de carga; modal de selección mediante F0.8/F1.1/F1.2; copy coherente.
- **CA:** guardar no borra la pantalla; mismo request; cómodo en 360 px y desktop; sin validaciones nuevas no aprobadas.

#### F2.10 — Historial de informes · P1 · L · ✅
**Archivo:** `app/people/[id]/reports/record.tsx`
- `ScreenContainer`/`max-w-3xl`; header consistente; renombrar acción "Editar" a "Editar persona" (misma ruta) o moverla junto al perfil.
- Eliminar acción duplicada: mantener "Ingresar informe" del mes pendiente; FAB solo si aporta en mobile y sin solaparse; ocultar en desktop.
- Reemplazar badges locales por F0.7; "Pendiente" de 8 px → 12 px legible; selector de año con botones ≥44 y label accesible; stats con números tabulares y "Ideal" explicado con texto breve.
- Mensaje/estado de error y reintento si `fetchData` falla (sin tocar `canEditReport`, promedios, progreso ni `INITIAL_SERVICE_YEAR`).
- **CA:** mismo cálculo de horas/edición; sin acciones duplicadas; legible en mobile/desktop.

#### F2.11 — Detalle de grupo · P1 · M · ✅
**Archivo:** `app/teams/[id].tsx`
- Quitar `stickyHeaderIndices` del header grande (dejar solo header de navegación/back); usar `ScreenContainer`; cards de stats con `Card`.
- Menú contextual con F0.8/tokens, targets ≥44 y labels accesibles; confirmación de borrado con `AlertDialog` consistente (misma acción/servicio).
- Grid responsive y estados de carga/error coherentes; `PersonCard` conserva su navegación actual.
- **CA:** scroll cómodo en mobile (header no consume pantalla); mismas acciones y rutas.

#### F2.12 — Resumen mensual · P1 · M · ✅
**Archivo:** `app/settings/monthly-summary.tsx`
- Usar `ScreenContainer`/`Card`/hero compartido; selector de mes compacto en desktop y chips con scroll en mobile; touch ≥44.
- Error state + retry; mantener `fetchSummary`, `getPercentage`, períodos y datos.
- **CA:** selección de mes/año cómoda y sin cambios de datos.

#### F2.13 — Actividad de precursores · P1 · L · ✅
**Archivo:** `app/settings/regular-pioneers-activity.tsx`
- `ScreenContainer`; en mobile transformar la tabla en filas/cards legibles (Nombre, Meses, Promedio, Total) con números tabulares; en desktop conservar tabla alineada.
- Targets ≥44 en selector de año y export PDF; labels accesibles; iconos con F0.4; botón PDF con confirmación visual de descarga en curso.
- Mantener umbral >599, ranking, orden, `fetchActivity`, `generatePdf` y hay que **no tocar** el HTML/PDF ni la lógica de exportación.
- **CA:** tabla usable en 360 px; mismo PDF y datos; sin desbordes.

#### F2.14 — Congregaciones: layout y semántica · P1 · M · ✅
**Archivo:** `app/settings/congregations/index.tsx`
- `ScreenContainer`/`Card`; búsqueda con botón limpiar ≥44 y `autoCapitalize` adecuado; modal con F0.8 y errores inline/estado de carga.
- FAB con safe area; ocultar en desktop y ofrecer CTA en header; no tocar paginación/búsqueda/CRUD.
- **CA:** mismo listado y acciones; cómodo en mobile/desktop y oscuro.

#### F2.15 — Componentes de selección y checkbox · P1 · M · ✅
**Archivos:** `components/ui/checkboxField/index.tsx`, `components/ui/selectField/index.tsx`, `components/ui/dateField/index.tsx`
- `CheckboxField`: target ≥44, `accessibilityRole="checkbox"`, `accessibilityState`, estado deshabilitado visible y tokens; puede usarse en PersonForm o quedar como primitiva.
- Terminar migración de Select/Date a F0.8 con `hover/focus` web y estados de error.
- **CA:** todos los controles responden a teclado/lector de pantalla y cumplen hit area.

#### F2.16 — Estados y skeletons · P1 · M · ✅
**Archivos:** `components/ui/loading.tsx`, `components/ui/no-data.tsx`, `components/ui/skeleton.tsx`, `components/ui/home-page-skeleton.tsx`, `components/ui/state-view.tsx`
- Skeletons con variante mobile/desktop; `prefers-reduced-motion`/reduce motion en shimmer; `NoData` reutiliza `EmptyState` con icono y CTA consistente.
- **CA:** sin parpadeos ni animaciones molestas; estados consistentes en todas las pantallas.

#### F2.17 — Accesibilidad transversal · P1 · L · ✅
**Archivos:** todos los de pantallas/componentes tocados
- Auditar interactivos: `accessibilityRole`, labels en botones solo-icono, labels de Switch, estados de chips/menús/modales, orden de foco web y cierre con Escape.
- Añadir `accessibilityLiveRegion`/anuncio para éxito/error donde aplique (sin cambiar `ShowAlert`).
- **CA:** checklist por pantalla cumplida; ningún control depende solo del color.

#### F2.18 — Copy y terminología · P1 · S · ✅
**Archivos:** `app/**/*.tsx`, `components/**/*.tsx` (solo textos)
- Unificar "informe" vs "reporte" (recomendado: "informe", como el dominio), tildes y mayúsculas; "Home" ya corregido en F1.6; "Grupo" vs "Equipo".
- Mantener las claves/tipos y strings que viajan a servicios.
- **CA:** revisión de textos visibles sin términos en inglés ni faltas.

---

## 6. Fase 3 — P1: comodidad en desktop

#### F3.1 — Navegación desktop (sidebar) · P1 · L · ✅
**Archivos:** `app/(tabs)/_layout.tsx`, `components/ui/app-shell.tsx` (si se extrae de F0.9)
- En `lg+` reemplazar tab bar inferior por sidebar/side rail con los mismos 4 destinos y estado activo; mantener tabs en mobile/tablet.
- **No cambiar** nombres de rutas ni lógica de navegación; solo layout/visibilidad.
- **CA:** desktop se siente app de escritorio, no móvil estirado; cambio de viewport no rompe estado.

#### F3.2 — Tabla de personas en desktop · P1 · L · ✅
**Archivos:** `components/people/peopleTable.tsx` (nuevo), `app/(tabs)/people.tsx`
- Vista tabla en `lg+` con columnas: Nombre, Grupo (si el dato ya está disponible en `Person`), Estado, Último informe, acciones; reutilizar los mismos handlers/rutas actuales y el orden alfabético existente.
- No añadir columnas que requieran nuevas consultas ni ordenamientos nuevos sin aprobación; si un dato no está en el modelo actual, omitirlo.
- Scroll horizontal controlado si hace falta; fila con hover/focus.
- **CA:** mismas acciones que `PersonCard`; si un dato no existe, no se inventa; mobile conserva tarjetas.

#### F3.3 — Layouts de 2 columnas y anchos · P1 · L · ✅
**Archivos:** `app/(tabs)/index.tsx`, `app/people/[id]/reports/new.tsx`, `components/people/personForm.tsx`, `app/people/[id]/reports/record.tsx`, `app/settings/monthly-summary.tsx`
- Aplicar `ScreenContainer` y grids de 2 columnas donde aporte (dashboard, formulario de informe, detalle), con acciones primarias visibles sin scroll excesivo.
- **CA:** desktop sin campos de 1200 px ni espacios vacíos laterales; mobile intacto.

#### F3.4 — Sheets/diálogos en desktop · P1 · M · ✅
**Archivos:** componentes que usen F0.8 (`selectField`, `dateField`, `reports/new` SelectionModal, `congregations`, `personCard` si aplica)
- Asegurar presentación centrada/popover en web, ancho máximo, foco inicial, Escape y clic fuera; no hay hojas full-width pegadas al pie.
- **CA:** modales centrados y navegables por teclado en desktop; equivalentes mobile cómodos.

#### F3.5 — Estados web hover/focus/active · P1 · M · ✅
**Archivos:** `components/ui/button.tsx`, `components/ui/card.tsx`, `components/people/personCard.tsx`, `components/teams/teamCard.tsx`, `components/people/filterBar.tsx`, `app/(tabs)/settings.tsx`
- Añadir estados hover/focus-visible/active consistentes y `cursor-pointer`; ningún elemento clickeable sin feedback.
- **CA:** recorrido con Tab muestra foco visible en todo control; hover consistente.

#### F3.6 — Tablas y listas densas desktop · P1 · M · ✅
**Archivos:** `app/settings/regular-pioneers-activity.tsx`, `app/settings/congregations/index.tsx`, `app/teams/[id].tsx`
- Densidad y alineación de columnas/números tabulares; acciones agrupadas; evitar tarjetas enormes en desktop.
- **CA:** lectura rápida de datos; sin cambios en valores ni PDF.

#### F3.7 — Teclado y formularios web · P1 · M · ✅
**Archivos:** `components/ui/inputField/index.tsx`, pantallas de auth y formularios
- Enter para avanzar/enviar donde corresponda (`onSubmitEditing`), foco visible, autocompletado web; evitar zoom/scroll raro en mobile.
- **CA:** se puede completar login, persona y grupo solo con teclado en web.

#### F3.8 — Revisión visual desktop completa · P1 · M · ✅
**Archivos:** todas las rutas
- Recorrido a 1024/1440/1920 px en claro/oscuro: anchos, alineación de headers, sticky, FAB ocultos, scroll y contraste.
- **CA:** checklist de capturas por ruta; sin desbordes ni contenido estirado.

---

## 7. Fase 4 — P2: firma visual y pulido

#### F4.1 — Tipografía actual del sistema · P2 · S · ➖
**Archivos:** `tailwind.config.js`, `global.css`
- **Cancelada:** no se instalan ni cargan fuentes nuevas. Se mantiene la tipografía sans del sistema y se define solo escala de tamaños/pesos y `tabular-nums` para cifras, sin cambiar la voz visual actual.
- **CA:** sin dependencias de fuentes; jerarquía clara con pesos y tamaños existentes.

#### F4.2 — Tokens semánticos con la paleta actual · P2 · M · ✅
**Archivos:** `theme/tokens.json`, `tailwind.config.js`, `constants/theme.ts`
- **Enfoque conservador:** no se cambia la paleta. Se consolidan los colores actuales (`primary #2563eb`, superficies blancas, slate claro/oscuro) en tokens semánticos únicos y se corrigen contrastes (hero con azul primario en lugar de `sky-500` para texto blanco AA).
- **CA:** ningún color nuevo de marca; claro/oscuro consistentes; un solo origen de tokens para Tailwind, React Navigation y estilos JS.

#### F4.3 — Tira del año de servicio con la identidad actual · P2 · L · ✅
**Archivos:** `components/ui/service-year-strip.tsx` (nuevo), `app/(tabs)/index.tsx`, `app/people/[id]/reports/record.tsx`
- Componente visual de 12 meses Sep→Ago con estados registrado/pendiente/vencido/bloqueado usando los colores y la tipografía actuales (sin estética de papel ni serif), derivado de los datos y utilidades existentes **sin crear ni cambiar reglas de cálculo** (si falta un dato, se muestra estado neutro).
- Mantener accesibilidad: no depender solo del color, label por mes.
- **CA:** refleja exactamente los datos actuales sin nuevas consultas; legible en mobile/desktop.

#### F4.4 — Motion y háptica · P2 · M · 🟡
**Archivos:** `components/ui/button.tsx`, `components/ui/bottom-sheet.tsx`, `components/ui/AlertDialog.tsx`, `components/ui/selectField/index.tsx`, `components/ui/dateField/index.tsx`, `components/haptic-tab.tsx`, pantallas con submit
- Unificar duraciones (150–220 ms) y easing de desaceleración; quitar springs; respetar reduce motion; háptica en guardar/error/éxito además de tabs (usar `expo-haptics` ya instalado).
- **CA:** transiciones consistentes y discretas; sin vibraciones innecesarias.

#### F4.5 — Limpieza de componentes plantilla · P2 · S · ✅
**Archivos:** `components/themed-card.tsx`, `components/ui/collapsible.tsx`, `components/parallax-scroll-view.tsx`, `components/hello-wave.tsx`, `components/external-link.tsx`, `components/ui/icon-symbol*.tsx`
- Verificar con búsqueda global que no se usan y eliminarlos (o dejarlos solo si se usan). No borrar nada usado por rutas/componentes activos.
- **CA:** sin referencias rotas; build/lint igual.

#### F4.6 — Pulido de microcopy y estados · P2 · S · ✅
**Archivos:** todos los de F2.18 y estados vacíos
- Mensajes de éxito/error consistentes y útiles; confirmaciones con lenguaje claro; placeholders de ejemplo reales del dominio; consistencia "publicador/informe/grupo".
- **CA:** revisión final de textos en todo el flujo.

#### F4.7 — Documentar sistema · P2 · S · ✅
**Archivo:** `.interface-design/system.md` (nuevo, opcional)
- Guardar dirección, tokens, estrategia de profundidad, spacing, patrones de componentes y decisiones de las skills para futuras iteraciones.
- **CA:** documento alineado con el código vigente.

---

## 8. Orden de ejecución sugerido (hitos)

1. **Hito A — Estabilizar base (P0):** F0.1, F0.2, F0.3, F0.5, F0.6 (mínimo), F1.1–F1.14.
2. **Hito B — Mobile cómodo (P1):** F0.4, F0.7–F0.10, F2.1–F2.18.
3. **Hito C — Desktop cómodo (P1):** F3.1–F3.8.
4. **Hito D — Identidad y pulido (P2):** F4.1–F4.7.

## 9. Matriz de verificación

| Área | Casos mínimos |
| --- | --- |
| Viewports | 320×568, 390×844, 768×1024, 1024×768, 1440×900, 1920×1080 |
| Temas | claro y oscuro en todas las rutas |
| Auth | login (búsqueda congregación, error), registro usuario autorizado (sin cerrar sesión), logout con confirmación |
| Personas | listar/buscar/filtrar, abrir menú, crear/editar/ver, borrar con confirmación |
| Grupos | listar/buscar, crear/editar, detalle, eliminar |
| Informes | crear, editar (rango permitido), historial por año, descargar tarjeta |
| Ajustes | resumen mensual, actividad precursores + PDF, sincronización, congregaciones |
| Teclado/a11y | recorrido con Tab en web, labels en screen reader, foco visible, Escape en modales |
| Datos | mismos payloads/respuestas que antes de la intervención; sin cambios en cálculos |

## 10. Decisiones tomadas y pendientes

- **Enfoque visual aprobado:** conservador; se mantienen paleta y tipografía actuales (F4.1 cancelada, F4.2 acotada a tokens actuales).
- **F1.5 resuelto:** quitar el footer que ejecuta `signOut` y dejar "Volver a ajustes" con `router.back()`.
- **F1.7 resuelto:** retirar campana/"Ver todo" y quitar `+12%` hasta que exista definición funcional.
- **F1.10 resuelto:** mostrar "Análisis por año de servicio" deshabilitado con badge "Próximamente".
- **F3.2 resuelto:** la tabla desktop usa solo campos existentes de `Person` (sin nuevas consultas).
- **F0.11 pendiente:** orientación/landscape en tablets; se mantiene `portrait` por ahora.
- **F4.3 aprobado:** tira del año de servicio con colores/tipografía actuales y sin nuevas reglas de negocio.

---

## 11. Bitácora de cierre de esta ejecución

- **Fundaciones:** creados `theme/tokens.json`, `hooks/use-theme-colors.ts`, `hooks/use-responsive.ts`, `components/ui/{icon,button,card,badge,bottom-sheet,screen,state-view,service-year-strip,app-sidebar}.tsx`. `constants/theme.ts` y `tailwind.config.js` consumen los tokens actuales.
- **Correcciones P0:** `SelectField` con búsqueda, altura máxima y multiselección con confirmar/cancelar real; `DateField` con auto-scroll y "Hoy"; `InputField` con teclado, autocompletado y error/ayuda; auth migrado a tokens y footer de registro sin `signOut`; acciones muertas retiradas; `+12%` eliminado; `AlertDialog`, menús y modales con tokens y soporte oscuro; estados de error/retry/refresh en Inicio, Personas, Grupos y Congregaciones.
- **Mobile y sistema:** refactor de Inicio, Personas, Grupos, Ajustes, PersonForm (grupos de privilegios sin tocar `handleChange`), TeamForm, informe nuevo, historial, detalle de grupo, resumen mensual, actividad de precursores y congregaciones; se conservaron servicios, payloads, validaciones, cálculos y permisos.
- **Desktop:** sidebar en `≥1024` vía `Slot`, tabla de Personas con campos existentes, headers alineados al ancho de cada página, bottom sheets convertidos en diálogo centrado en desktop.
- **Pulido:** eliminados componentes de plantilla sin uso (`themed-*`, `collapsible`, `parallax-scroll-view`, `hello-wave`, `external-link`, `icon-symbol*`); reducido el movimiento y respetado `reduce-motion` en skeletons; documentado el sistema en `.interface-design/system.md`.
- **Pendiente / decisión:** F0.11 orientación en tablets; F4.4 háptica en guardar/éxito/error; F3.8 QA visual manual en 1024/1440/1920 y QA funcional con API real.

### QA real en navegador (backend + Docker + Chromium)
- Base PostgreSQL temporal en Docker (puerto 5433, para no chocar con `eventflow` en 5432), migraciones y seeds de roles, congregación, personas e informes.
- Backend Nest levantado en `localhost:3000`; Expo web en `localhost:8081`.
- 21/21 pasos E2E correctos: login real con búsqueda de congregación, Inicio con datos reales, sidebar, tabla/grid de Personas, búsqueda/filtros, formularios de persona, Grupos y detalle, Ajustes, Resumen mensual, Precursores, Congregaciones, creación real de informe, modo oscuro, mobile 390 (Inicio/Personas/Grupos/Ajustes/bottom sheet) y tablet 800.
- Viewports adicionales sin overflow horizontal: 1024 (Personas en tarjetas), 1280/1440/1920 (tabla), 390 mobile; modo oscuro verificado en Ajustes e Inicio.
- Defectos detectados y corregidos durante QA: botón anidado en `PersonCard` (error de hidratación HTML), desbordes de texto en filas de Ajustes en mobile, etiquetas truncadas en acciones rápidas mobile, etiquetas de meses truncadas en la tira móvil y solapamiento de columnas de la tabla de Personas a 1024 px.
- Observación de lógica existente no tocada (guardrail): el Resumen mensual inicia con `selectedMonth = initialPeriod.month - 1`, por lo que muestra el mes anterior al período calculado; queda documentado para decisión de producto.
