# Design

## Context

Cambio exclusivamente de interfaz sobre la rama `feat/interfaz`. Punto de partida verificado:

- Zona pública: `features/inicio/` es la única pantalla fuera de `PanelLayout` (ruta `''` en `app.routes.ts`) y hoy repite cabecera y pie a mano.
- Zona del personal: `PanelLayout` envuelve Panel, Animales, ficha, alta, edición y Alimentación. Los `input()` de ruta (`estado`, `texto`, `dieta`, `id`, `modo`) dependen de `withComponentInputBinding()`.
- API disponible y ya consumida: `GET /api/especies` (`EspecieResponse`: `NombreComun`, `NombreCientifico`, `Grupo`, `TipoDieta`, `EstadoConservacion`, `NumeroAnimales`, `NumeroDietas`), `GET /api/panel/resumen` (5 totales), `GET /api/alertas`, `GET /api/animales`, `GET /api/dietas`. No hay endpoint de series temporales ni de validación de dietas.
- Fuente visual aprobada: `docs/diseno/LEEME.md`, `inicio-publico.dc.html` y `panel-personal.dc.html`. Son maquetas con `{{ }}`, `sc-for`, `sc-if` y `onClick`; se traducen a Angular 21 standalone con signals, `@if`/`@for`, `input()`/`output()`, y `animate.enter`/`animate.leave`.

**Specs delta**: no se crean. El cambio no modifica requisitos funcionales ni contratos: la capacidad `animales` vigente sigue siendo la autoridad y las reglas visuales/restricciones viven en este `design.md` y en `tasks.md`. Añadir una spec de «estilos» duplicaría criterios que OpenSpec no valida en runtime.

## Goals / Non-Goals

**Goals**

- Traducir fielmente la dirección de `docs/diseno/`: colores, tipografías, tamaños, espaciados, radios y estructura de los bloques.
- Separar el chrome público del de personal sin tocar `app.routes.ts`.
- Dejar un sistema de tokens único y accesible en `styles.css`.
- Conservar rutas, `input()` de ruta, ids de formulario, enlaces con query string y la prohibición de borrar.

**Non-Goals**

- Alertas como sección, validación de dietas, buscador Ctrl K funcional, IA simulada nueva, login.
- Cambios de backend, endpoints, migraciones o contratos.
- Modo oscuro, fotografía real (la ilustración es SVG en línea) y venta de entradas.

## Dirección visual extraída de las maquetas

### 1. Zona pública (solo Inicio)

**Estructura** (de arriba abajo): cabecera a sangre sobre el hero → hero con SVG de atardecer → bloque de información práctica flotante → planificador `#plan` → especies `#habitantes` → llamada final → pie con «Zona del personal».

**Colores exactos**

| Token | Hex | Uso |
| --- | --- | --- |
| `--color-pub-fondo` | `#faf6ec` | lienzo de la página |
| `--color-pub-tinta` | `#0e2a1f` | texto, cabecera, botones sólidos |
| `--color-pub-cielo` | `#fcd98e` | fondo del hero |
| `--color-pub-cielo-suave` | `#fde7b5` | halo del sol e iconos de horario |
| `--color-pub-sol` | `#f9c564` | disco medio del sol |
| `--color-pub-coral` | `#ef6f4f` | sol, tarjeta coral, icono de «cómo llegar» |
| `--color-pub-coral-suave` | `#f59a82` | halo de la tarjeta coral |
| `--color-pub-ambar` | `#f5b83d` | tarjeta ámbar y CTA final |
| `--color-pub-menta` | `#5fd3a0` | tarjeta verde menta |
| `--color-pub-menta-suave` | `#9be6c4` | halo de la tarjeta menta |
| `--color-pub-verde-1` | `#3a9468` | colina lejana |
| `--color-pub-verde-2` | `#1f6b45` | colina media |
| `--color-pub-verde-3` | `#0e2a1f` | colina cercana, acacia y aves |
| `--color-pub-texto` | `#4a6154` | texto secundario |
| `--color-pub-tinta-calida` | `#14261c` | texto sobre ámbar y en el planificador |
| `--color-pub-coral-texto` | `#9e3320` | «de cerca.» en cursiva |
| `--color-pub-plan-amigos` | `#f08a6e` | tarjeta de «Con amigos» |
| `--color-pub-plan-colegios` | `#6fd6a8` | tarjeta de «Colegios» |
| `--color-pub-neutro` | `#e8eeea` | color de reserva por grupo |
| `--color-pub-linea` | `#eee7d3` | separadores del bloque práctico |
| `--color-pub-linea-pie` | `#e6dfca` | borde superior del pie |

> Corrección de la tarea 5.3: `--color-pub-coral-texto` es `#9e3320` (no `#c2412d`) para cumplir 4,5:1 sobre `pub-cielo` (5,24:1) y sobre el sol si llegara a solaparse.

**Tipografía y tamaños** (escritorio 1280; móvil con `clamp`)

- Marca: Bricolage Grotesque 800, 26 px, `-0.03em`.
- Nav: Plus Jakarta Sans 600, 15 px; pastilla CTA 13/24 px, radio 999.
- Eyebrow: 13 px, 700, mayúsculas, `0.08em`; pastilla oscura con texto `#fcd98e`.
- H1: Bricolage 800, 88 px, interlineado 0.98, `-0.045em`; palabras clave en Instrument Serif cursiva 400.
- Entradilla: 20 px, 500, interlineado 1.55, ancho máximo 500 px.
- Botones: 17 px, 700, 18/32 px (sólido) y 16/30 px (contorno 2 px), radio 999.
- Información práctica: iconos en caja 46 px radio 14; etiqueta 12 px 700 `#0e6b47` mayúsculas; valor 18 px 700; rejilla de 3 columnas con separadores de 1 px, tarjeta blanca radio 20 y sombra `0 18px 40px rgba(14,42,31,.14)`, montada `-64px` sobre el hero.
- Secciones: eyebrow 13 px; H2 Bricolage 800 52 px, `-0.035em`; márgenes laterales 64 px y 80-88 px entre bloques.
- Planificador: pestañas 16 px 700, 13/26 px, radio 999, borde 2 px `#0e2a1f`; panel radio 28, dos columnas; número Instrument 80 px; título Bricolage 34 px; texto 17 px; lista «Incluye» 17 px con check de 28 px; fondo según pestaña (ámbar `#f5b83d`, coral `#f08a6e`, menta `#6fd6a8`), transición 350 ms.
- Especies: rejilla de 3 columnas, gap 22; tarjeta blanca radio 24; bloque de color 210 px con círculo de halo y letra inicial Instrument 190 px; título Bricolage 24 px; nombre científico 15 px/1.55 en Instrument cursiva `#4a6154`; «Conocer más» 14 px 700 `#0e6b47`; hover `translateY(-8px)` y hueco de flecha 8→12 px.
- CTA final: bloque `#0e2a1f`, radio 28, padding 56; título Bricolage 44 px con cursiva `#f5b83d`; botón ámbar `#f5b83d` texto `#14261c`.
- Pie: 14 px `#4a6154`, borde superior `#e6dfca`, «Zona del personal» 14 px 700 `#0e2a1f`.

**Interacciones**

- Cabecera y hero: enlaces con `opacity .6` en hover; CTA y botones con `translateY(-3px)`; tarjetas con elevación de 8 px.
- Datos prácticos desde `DATOS_VISITA` (`core/datos-visita.ts`): `horario: '[HORARIO]'`, `direccion: '[DIRECCION]'`, `precio: '[PRECIO]'`. Único punto de edición; no se inventan valores.
- Planificador: `signal<IdPlan>('familia')`; tres pestañas (`En familia`, `Con amigos`, `Colegios`) con `role="tablist"`/`role="tab"`, `aria-selected`, `aria-controls` y `role="tabpanel"`; flechas izquierda/derecha y Home/End; al cambiar, actualizan título, texto, lista y color de tarjeta con transición de fondo.
- Especies: datos reales de `GET /api/especies`; 6 primeras (o todas si hay menos). Color por `Grupo` (Mamífero `#f5b83d`, Ave `#ef6f4f`, Reptil `#5fd3a0`, Anfibio `#9be6c4`, Pez `#fcd98e`, desconocido `#e8eeea`). «Conocer más» es un `button` que despliega en la propia tarjeta nombre científico, grupo, conservación y nº de animales (`aria-expanded`, `aria-controls`, `animate.enter`); no navega porque no existe ruta pública de especie y `app.routes.ts` no se toca.
- Entradas: todos los botones de entradas (`Reservar entradas`, cabecera, CTA final) son anclas a `#plan` con scroll suave. No hay carrito, precio real ni pasarela.
- Pie: enlace discreto a `/panel` («Zona del personal»).

### 2. Zona del personal (tema claro)

**Layout**: fondo `#f2f5f3`; sidebar fijo de 224 px en `lg` con `#0e2a1f` (única nota de marca), items 14 px, radio 8, activo `#1f5a43`/blanco/600, inactivo `#b9d0c1`/500, hover `#17402f`; «Ver web pública» discreto al pie con `#8fa79a` (el `#5d6f66` de la maqueta no alcanza AA sobre el sidebar). En móvil: cabecera blanca con borde inferior y nav inferior blanca con activo `#0e6b47`; contenido 24/32 px.

**Colores**

| Token | Hex | Uso |
| --- | --- | --- |
| `--color-per-fondo` | `#f2f5f3` | lienzo |
| `--color-per-tarjeta` | `#ffffff` | tarjetas |
| `--color-per-borde` | `#dde5e0` | borde de tarjeta/tabla |
| `--color-per-linea` | `#e8eeea` | separadores de fila |
| `--color-per-tinta` | `#16231d` | texto principal |
| `--color-per-suave` | `#46574e` | texto secundario |
| `--color-per-tenue` | `#55675e` | etiquetas y metadatos |
| `--color-per-menu` | `#0e2a1f` | sidebar |
| `--color-per-menu-activo` | `#1f5a43` | item activo |
| `--color-per-menu-texto` | `#b9d0c1` | items inactivos |
| `--color-per-menu-hover` | `#17402f` | hover del item |
| `--color-per-menu-tenue` | `#8fa79a` | «Ver web pública» y nota de datos (≥ 5.9:1 sobre el sidebar) |
| `--color-per-acento` | `#0e6b47` | acento primario y botón principal |
| `--color-per-superficie` | `#e8eeea` | avatar/inicial y fondo de segmentos |
| `--color-per-fila-hover` | `#f1f6f3` | hover de fila de tabla |
| `--color-per-control` | `#7f9288` | borde de control |
| `--color-estado-activo` | `#0b6b45` | texto Activo |
| `--color-estado-activo-suave` | `#e1f3ea` | fondo Activo |
| `--color-estado-activo-punto` | `#1f9d68` | punto Activo |
| `--color-estado-tratamiento` | `#b23a22` | texto En tratamiento |
| `--color-estado-tratamiento-suave` | `#fbe6e0` | fondo En tratamiento |
| `--color-estado-tratamiento-punto` | `#d9532f` | punto En tratamiento |
| `--color-estado-cuarentena` | `#8a5a06` | texto Cuarentena |
| `--color-estado-cuarentena-suave` | `#fcefd2` | fondo Cuarentena |
| `--color-estado-cuarentena-punto` | `#d99a1c` | punto Cuarentena |
| `--color-estado-observacion` | `#0b6377` | texto En observación |
| `--color-estado-observacion-suave` | `#def2f6` | fondo En observación |
| `--color-estado-observacion-punto` | `#1893b0` | punto En observación |

> Deriva corregida en la tarea 5.3: `--color-per-tenue` es `#55675e` y `--color-per-control` es `#7f9288`; los valores previos (`#5d6f66` y `#c9d5ce`) no alcanzaban el contraste exigido en sus usos reales.

Radios: 8 px controles e items, 12 px tarjetas/paneles, 6 px pastillas, 999 px contadores. Sin sombras salvo hover de KPI (`0 8px 20px rgba(14,42,31,.08)`).

**Tipografía y tamaños**: IBM Plex Sans 400/500/600/700. Marca 22 px 700; nav 14 px; eyebrow 13 px `#55675e`; H1 32 px 600 `-0.02em`; título de sección 17 px 600; KPI etiqueta 13 px con punto de 8 px, valor 40 px 600, sparkline de 30 px; tabla: cabecera 12 px `#55675e`, fila 15 px (nombre) y 14 px (especie), pastilla 12 px 600 4/10 px radio 6; botones 14 px; aviso flotante 14 px 600 sobre `#0e2a1f`, radio 10 px.

**Contenido por pantalla**

- **Panel**: 4 KPI desde `resumen` (Animales, En tratamiento, Alertas abiertas, Dietas propuestas) con sparkline decorativa `aria-hidden` (no hay serie temporal en la API; el dato accesible es el número). Clicks: Animales → `/animales`; En tratamiento → `/animales?estado=EnTratamiento`; Alertas abiertas → ancla `#alertas-panel` (la sección ya existe en la misma página); Dietas propuestas → `/alimentacion?estado=Propuesta`. Se conserva la lista de alertas abiertas con su enlace a ficha. La tarjeta «Requieren atención» de la maqueta no se implementa: exigiría peticiones nuevas por estado y no aporta al objetivo visual.
- **Animales**: filtro segmentado `Todos | Activo | En tratamiento | Cuarentena | En observación` con `aria-pressed`, enlazado al `estadoFiltro` existente; se mantienen buscador, contador, paginación y los estados carga/vacío/error. Tabla blanca con cabecera de 12 px y filas que resaltan en hover `#f1f6f3`; en móvil, tarjetas.
- **Ficha**: se mantiene la ruta `/animales/:id` y se restila (no ficha lateral). Cabecera con inicial en caja 48 px, nombre 18 px, especie 13 px, pastilla de estado y botones «Editar datos» (`/animales/:id/editar`) y «Ver alimentación» (`/alimentacion`). Datos en rejilla de 2 columnas sobre `#f2f5f3`; alertas, historial y tabla de alimentación con el tema nuevo; tratamientos en columna lateral. No se añade «Nueva consulta» (no hay pantalla de alta de consulta en este cambio).
- **Alimentación**: pestañas como `tablist` real (corrige el `aria-pressed` sin `tabpanel`), tarjetas de dieta con color por estado (`Propuesta` ámbar, `Validada` verde, `Descartada` neutra) y el `@if (expandida())` intacto; tabla de alimentos restilada. Sin botones de validar (no existe endpoint).
- **Alta / edición**: mismo formulario y mismos ids (`animal-nombre`, `animal-especie`, `animal-sexo`, `animal-fecha`, `animal-peso`, `animal-recinto`, `animal-estado`, `animal-foto`), mismos `aria-describedby`/`errorId`/`enfocarPrimerInvalido()`, `EnTratamiento` derivado y de solo lectura. Solo cambian clases y contenedores.

### 3. Tipografía (sin CDN)

Se instalan exactamente cuatro paquetes y se retiran Fraunces y Public Sans:

```css
@import '@fontsource-variable/bricolage-grotesque';
@import '@fontsource-variable/plus-jakarta-sans';
@import '@fontsource/instrument-serif/400.css';
@import '@fontsource/instrument-serif/400-italic.css';
@import '@fontsource/ibm-plex-sans/400.css';
@import '@fontsource/ibm-plex-sans/500.css';
@import '@fontsource/ibm-plex-sans/600.css';
@import '@fontsource/ibm-plex-sans/700.css';
```

En `@theme`: `--font-display: 'Bricolage Grotesque Variable'`, `--font-sans: 'Plus Jakarta Sans Variable'`, `--font-serif-cursiva: 'Instrument Serif'`, `--font-personal: 'IBM Plex Sans'`. El `body` público usa `--font-sans`; `PanelLayout` aplica `font-personal` en su raíz y sus titulares usan `font-personal` (no `font-display`).

### 4. Movimiento

- Hover: elevación (`translateY(-3px/-8px)`) y sombra suave; color de enlaces/filas; hueco de «Conocer más».
- Cambio de planificador: transición de `background-color` 350 ms; aparición del contenido con `animate.enter="aparecer"`.
- Avisos: `animate.enter`/`animate.leave` con clases en `styles.css`; nunca `@angular/animations`.
- Todo dentro del bloque global `@media (prefers-reduced-motion: reduce)` ya existente; además `motion-reduce:transition-none` donde el movimiento sea decorativo.

## Decisions

**D1. Solo frontend; la API se consume, no se modifica.** El endpoint de especies ya existe y `Inicio` ya lo usaba, así que las tarjetas de especies son datos reales. No se añaden endpoints ni campos. `Inicio` deja de llamar a `/api/panel/resumen` (dato interno) y deriva «N especies, M animales» de `GET /api/especies`; si falla, muestra copy sin cifras.

**D2. Separación de chrome sin tocar rutas.** `Inicio` sigue declarada en `app.routes.ts` fuera de `PanelLayout`; no se crea un layout público con `router-outlet` porque obligaría a editar rutas. Se extraen `shared/layout/publico-cabecera` y `publico-pie` como componentes de presentación usados por `Inicio`, y se restila `PanelLayout`. Alternativa descartada: mover Inicio dentro de un layout, que rompería la ruta y el hero a sangre.

**D3. Tokens semánticos con prefijo en `styles.css`.** `pub-*` para la zona pública, `per-*` para la del personal y `estado-*` para los cuatro estados. Se evita reutilizar `bosque`/`arcilla` en la zona nueva para que un cambio de marca no arrastre la otra zona. Se mantienen `bosque`, `arena`, `ambar` y `arcilla` mientras queden usos en componentes compartidos; se añaden `--color-arcilla-400` y `--color-ambar-700` para que las clases existentes vuelvan a generarse.

**D4. Ficha restilada, no lateral.** Se conserva `/animales/:id` con toda su información (historial, alertas, alimentación, tratamientos) y el aviso de éxito. La ficha lateral de la maqueta obligaría a una segunda carga de detalle dentro de Animales, duplicaría el estado y añadiría peticiones; no aporta y arriesga `httpResource`. Decisión permitida explícitamente por el encargo.

**D5. Filtro segmentado sobre el signal existente.** Los chips escriben en `estadoFiltro` (el mismo que usa `httpResource` y que nace de `input('estado')`), así que `/animales?estado=EnTratamiento` sigue preseleccionando «En tratamiento». El buscador y la paginación no cambian. Alternativa descartada: un `select`, que no permite el aspecto segmentado de la maqueta.

**D6. KPI con sparkline decorativa.** `/api/panel/resumen` da totales, no series. El trazo de 7 puntos es fijo, `aria-hidden`, y el número/label es la información accesible. Se documenta para que no se lea como tendencia real. Alternativa descartada: inventar una serie o pedir datos históricos (backend fuera de alcance).

**D7. Especies con detalle desplegable, no enlace.** No hay ruta pública de especie y no se toca `app.routes.ts`; «Conocer más» despliega nombre científico, grupo, conservación y nº de animales con `aria-expanded`. Alternativa descartada: enlace a `#` (muerto) o a `/animales` (zona privada desde la pública).

**D8. Un solo archivo de datos de visita.** `core/datos-visita.ts` exporta un objeto `as const` con `horario`, `direccion` y `precio`. Los tres bloques leen de ahí; cambiar el dato es una línea. Los marcadores se muestran literalmente entre corchetes, como en la maqueta, para que sea evidente que son provisionales.

**D9. Sin venta ni acciones inexistentes.** Todos los CTA de entradas apuntan a `#plan`; se omite el botón «Ver entradas» dentro del propio planificador (su único destino permitido sería la sección que lo contiene). No se muestran precios reales ni formularios de compra.

**D10. Formularios intocables en comportamiento.** Solo se cambian clases y la envoltura visual. Se conservan ids, `aria-required`, `aria-invalid`, `aria-describedby`, `errorId()`, `enfocarPrimerInvalido()`, `aria-busy` y la etiqueta derivada de `EnTratamiento`. Ningún control de borrado.

**D11. Accesibilidad como criterio de aceptación.** Texto normal ≥ 4.5:1; foco visible con `outline` de 2 px y offset 2 (se elimina el `focus:outline-none` de `.campo`); `tablist`/`tabpanel` en planificador y Alimentación; `aria-expanded` en especies; objetivos táctiles ≥ 44 px en acciones de icono; placeholders con `text-per-tenue` (≈5,5:1 sobre `#f2f5f3`) y textos «(opcional)» con `text-per-suave`; `text-ambar-600` en 12 px se sustituye por `text-ambar-700` (≈5.2:1 sobre blanco). Se elimina `stone-*` y `red-*` de `core/formato.ts` y de las plantillas.

**D12. Presupuestos de build.** No se escriben estilos de componente: todo va a `styles.css`, por lo que `anyComponentStyle` (4 kB warning / 8 kB error) no se toca. Se propone subir `initial.maximumWarning` de `500kB` a `600kB` y `maximumError` de `1MB` a `1.2MB` solo si la medición de la tarea 1.4 lo exige por los cuatro paquetes de fuentes y la mayor superficie de utilidades; valores concretos: warning `600kB`, error `1.2MB`. Si no se supera, se dejan como están.

**D13. Reparto de agentes.** Todo el trabajo de código es `[frontend]`. `[seguridad]` audita contraste, foco, `aria` y ausencia de borrado sin editar. `[revisor]` valida contra este diseño y archiva. `[backend]` no interviene.

**D14. Alcance cerrado.** Se implementa lo que describe la dirección aprobada; las piezas de las maquetas que requieren rutas, endpoints o comportamiento no existentes (Alertas, validación de dietas, Ctrl K, «Nueva consulta», «Requieren atención») no se implementan y quedan documentadas como referencia.

## Cumplimiento de restricciones

| Restricción | Cómo se cumple | Verificación |
| --- | --- | --- |
| Solo frontend | No se edita `backend/` | `git diff --stat` sin rutas de backend |
| No tocar `app.routes.ts` | `Inicio` sigue fuera de `PanelLayout`; sin rutas nuevas | Archivo sin cambios |
| `input()` de ruta intactos | `estado`, `texto`, `dieta`, `id`, `modo` no se renombran ni se recalculan | Revisión de `features/*.ts` |
| Enlaces con query string | Se conservan `/animales?estado=EnTratamiento`, `/alimentacion?estado=Propuesta` y `/alimentacion?dieta=<id>` | Prueba manual de navegación |
| Ids de formulario | Se mantienen los 8 ids y `errorId` | Prueba de teclado y lector |
| `EnTratamiento` derivado | Sigue sin ser `<option>` editable | Prueba de edición de animal en tratamiento |
| Sin borrado | No se añade ningún botón ni ruta DELETE | Búsqueda de `delete`/`borrar` |
| Contraste AA | Tokens verificados; foco y placeholders corregidos | Tarea `[seguridad]` |
| Tokens en `@theme` | `styles.css` es el único sitio de tokens y estilos | Presupuesto de componente vacío |
| Sin `@angular/animations` | `animate.enter`/`leave` + CSS | `package.json` sin el paquete |

## Contradicciones detectadas (no resueltas por el arquitecto)

1. `panel-personal.dc.html` incluye una sección **Alertas** y un enlace de navegación a ella; no existe ruta `/alertas` y crearla exige tocar `app.routes.ts`, prohibido. Queda fuera de alcance.
2. La maqueta incluye **«Validar dieta»** y **«Nueva consulta»**; no hay endpoint de validación de dietas y no hay pantalla de alta de consulta en este cambio. No se implementan.
3. La maqueta incluye un **buscador Ctrl K** funcional y una lista **«Requieren atención»**; el primero está declarado fuera de alcance y la segunda exige peticiones nuevas por estado. No se implementan.
4. La maqueta usa **«Dietas activas: 6»**, pero `ResumenPanelResponse` solo expone `DietasEnPropuesta`. Se usa el dato real con la etiqueta «Dietas propuestas».
5. La maqueta describe las especies con textos inventados («Felino social que vive en grupos familiares») que **no existen en `EspecieResponse`**; se muestran solo los campos reales (nombre científico, grupo, conservación y conteos).
6. La maqueta enlaza las tarjetas de especies a `#` y los CTA de entradas a `#plan`; se mantienen los CTA, pero «Conocer más» se resuelve con despliegue en tarjeta porque no hay ruta pública de especie.
7. Las maquetas cargan las fuentes desde **Google Fonts CDN**; el proyecto exige `@fontsource` sin CDN. Se traduce a los cuatro paquetes indicados.
8. El enlace **«Ver web pública»** de la maqueta usa `#5d6f66` sobre `#0e2a1f` (≈2,9:1, incumple AA). La regla de contraste obliga a corregirlo; se propone `#8fa79a` (≈5,9:1). Se señala como divergencia consciente de la maqueta.

## Impacto en seguridad

- No se añaden secretos, claves ni configuración sensible; no se leen `.env`.
- No se añaden endpoints ni escrituras; la API sigue siendo la única fuente de datos y la zona pública deja de consultar el resumen interno.
- No se introduce ningún borrado ni acción destructiva; la regla «nunca borrar animales» se mantiene y se audita.
- Los enlaces externos no existen; no se abre superficie de XSS. Las tarjetas de especies muestran texto de la API con interpolación de Angular (escape automático).
- Los ids de formulario y `aria-*` se conservan para no degradar la accesibilidad ni la validación existente.

## Risks / Trade-offs

- **Duplicación de estilo público/personal** → se separa por tokens y fuentes; el coste es más CSS en `styles.css`, no más componentes.
- **Tokens nuevos y viejos conviviendo** → se mantienen los antiguos mientras tengan usos; se retiran `stone-*`/`red-*` y se documenta el mapa en `core/formato.ts`.
- **Fuentes añadidas** → cuatro paquetes y sus ficheros; se importan solo los pesos usados (IBM Plex 400-700) y se retiran Fraunces/Public Sans. Si el bundle inicial avisa, D12 fija los valores.
- **Ficha sin panel lateral** → se pierde la vista rápida de la maqueta, pero se conserva toda la información y se evita duplicar carga y estado.
- **Sparkline decorativa** → riesgo de leerse como tendencia; se marca `aria-hidden` y el diseño la trata como acento, no como dato.
- **Sin tests automatizados** → verificación manual guiada, `npm run build` obligatorio y auditoría de accesibilidad.

## Migration Plan

Sin migración de datos ni cambios de esquema. El cambio se revierte con los commits de la rama `feat/interfaz`. Las fuentes se instalan y se retiran en el mismo commit de tokens; si una fuente falla, el fallback del sistema mantiene la legibilidad. No hay ventana de mantenimiento.

## Open Questions

- Ninguna bloqueante. Los datos reales de horario, dirección y precio llegarán sustituyendo los marcadores de `core/datos-visita.ts`; hasta entonces se muestran entre corchetes de forma deliberada.
