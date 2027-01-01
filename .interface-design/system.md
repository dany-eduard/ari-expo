# Sistema de interfaz — ARI (enfoque conservador)

## Dirección
- **Identidad visual existente:** azul primario `#2563eb` + superficies blancas + slate (`#0f172a`, `#64748b`, `#94a3b8`).
- **Tipografía:** sans del sistema, sin fuentes externas. Jerarquía por tamaño y peso; cifras con `fontVariant: ["tabular-nums"]`.
- **Iconografía:** Material Icons a través de `components/ui/icon.tsx` (color resuelto por tema).
- **Tono:** ordenado, claro y tranquilo, como una libreta de servicio bien llevada; sin decoración innecesaria.

## Tokens
- Fuente única: `theme/tokens.json` → consumido por `tailwind.config.js` y `constants/theme.ts`.
- Colores semánticos: `primary`, `success`, `warning`, `danger`, `info`; superficies `background-*`, `card-*`, `surface-input-*`, `border-input-*`, `text-main-*`, `text-secondary-*`, `text-muted-*`.
- Modo oscuro: `backgroundDark #0f172a`, `cardDark #1e293b`, `surfaceInputDark #334155`, `borderInputDark #475569`, textos claros `#f1f5f9` / `#94a3b8`.

## Espaciado, radios y profundidad
- Base de espaciado: 4 px.
- Radios: `rounded-xl` (12) en input/controles, `rounded-2xl` (16) en tarjetas y `rounded-full` en avatares/FAB.
- Profundidad única: borde `border-input-*` + sombra suave `cardShadow` (`components/ui/card.tsx`). Sin sombras de color fuertes ni `spring` en transiciones.

## Componentes clave
- `components/ui/screen.tsx`: `ScreenContainer` (anchos consistentes) y `AppHeader` (volver ≥44, header alineado al ancho de la página).
- `components/ui/button.tsx`: variantes primary/secondary/ghost/danger/soft, altura mínima 44, estado loading.
- `components/ui/badge.tsx`: tonos semánticos y `getPersonBadges` (mapa visual único de privilegios).
- `components/ui/bottom-sheet.tsx`: bottom sheet en mobile, diálogo centrado en desktop, cierre con Escape en web.
- `components/ui/service-year-strip.tsx`: tira visual Sep→Ago; recibe estados ya derivados (no calcula reglas de negocio).
- `components/ui/state-view.tsx`: `LoadingState`, `EmptyState`, `ErrorState`.
- `components/people/peopleTable.tsx`: vista de tabla en desktop usando solo campos existentes de `Person`.
- `components/ui/app-sidebar.tsx`: navegación lateral para desktop (`≥1024`).

## Responsive
- `hooks/use-responsive.ts`: `sm 640`, `md 768`, `lg 1024`, `xl 1280`.
- Mobile/tablet: tabs inferiores. Desktop (`lg+`): sidebar + contenido en `max-w-7xl` (dashboard) o `max-w-2xl/3xl` (formularios/detalles).

## Reglas
- No introducir colores nuevos de marca ni fuentes personalizadas sin aprobación.
- No modificar lógica de negocio, validaciones, cálculos de fechas y payloads al tocar UI.
- Todo control interactivo: área táctil ≥44×44 px, label accesible y estados hover/focus en web cuando aplique.
