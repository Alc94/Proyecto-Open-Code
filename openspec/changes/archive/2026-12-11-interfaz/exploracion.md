> **Nota (2026-12-08):** la direccion visual aprobada es la de `docs/diseno/`; la opcion "Senderos" y el resto de recomendaciones de este documento quedan descartadas.

# Exploracion del cambio `interfaz`

> **Esto NO es la propuesta.** Es la salida de la fase 1 (explorar) del flujo OpenSpec:
> inventario del estado visual actual, deuda detectada, opciones de direccion visual y
> preguntas abiertas. `proposal.md`, `design.md`, `specs/` y `tasks.md` los redacta el
> arquitecto despues de revisar este documento.

Rama: `feat/interfaz` (sin commits todavia; identica a `v2`).
Alcance confirmado: solo frontend, sin cambios de funcionalidad ni de backend.

---

## A) Estado visual actual

**Sistema de diseno implicito.** Ya existe un sistema coherente definido en
`frontend/src/styles.css` con Tailwind 4 y `@theme`:

- Tipografia: `@fontsource-variable/fraunces` (display, serif) + `@fontsource-variable/public-sans`
  (texto). Instaladas como dependencias, sin CDN.
- Paleta: `bruma #eef1e8` y `tinta #17231d`; escalas `bosque` (50-950), `arena` (50-300),
  `ambar` (100-900) y `arcilla` (50-900).
- Componentes CSS: `.titulo-pagina`, `.subtitulo-pagina`, `.boton-primario`,
  `.boton-secundario`, `.campo`, `.seccion-titulo`, `.dato-etiqueta`, `.dato-valor`.
- Base: fondo bruma, foco global `:focus-visible` 2px bosque-600, `prefers-reduced-motion`
  global, `.pagina` con fade+subida de 380 ms.
- Sin sombras en toda la app, sin modo oscuro (`dark:` no aparece en ningun archivo) y sin
  fotografia: la unica imagen es `fotoUrl` en la ficha del animal.

**Estructura.**

- `app.html` = `<router-outlet/>`; `app.routes.ts` con carga diferida por pantalla.
- Capa interna: `shared/layout/panel-layout` (aside 260px fijo en `lg`, cabecera y barra
  inferior en movil, enlaces Inicio/Panel/Animales/Alimentacion, enlace "Saltar al
  contenido").
- Inicio publico no usa el layout: repite cabecera y pie en `features/inicio/inicio.html`.

**Pantallas.**

| Pantalla | Archivos | Rasgos visuales |
| --- | --- | --- |
| Inicio (publica) | `features/inicio/inicio.{html,ts}` | Hero bosque-950 con dos radial-gradients, eyebrow en mayusculas, cifras del zoo con esqueleto, 4 tarjetas de labor, catalogo de especies en tarjetas blancas, bloque visita + aside, banda de personal, pie. 349 lineas. |
| Panel | `features/panel/panel.{html,ts}` | Fecha en castellano, 5 cifras en una retícula con separadores de 1px, lista de alertas con barra de gravedad, dos tarjetas de enlace con flecha que se desplaza en hover. |
| Animales | `features/animales/animales.{html,ts}` | Filtros en barra arena, tabla en escritorio (`thead` bosque-900), tarjetas apiladas en movil, paginacion, contador de resultados. |
| Ficha | `features/animal-detalle/animal-detalle.{html,ts}` | Cabecera a dos columnas con "retrato" (foto o inicial gigante sobre gradiente), `dl` de datos, alertas con barra lateral, historial como linea de tiempo, tabla de alimentacion, aside de tratamientos y especie. |
| Alimentacion | `features/alimentacion/alimentacion.{html,ts}` + `dieta-tarjeta.{html,ts}` | Pestanas propias (no hay componente de pestanas), filtros, tarjetas de dieta desplegables con tabla de lineas y pie de totales, catalogo de alimentos en tabla. |
| Alta / Edicion | `features/animal-alta`, `features/animal-edicion`, `features/animal-formulario` | Migas de pan, `fieldset` con leyenda, formulario reactivo compartido en una sola plantilla de 358 lineas. |

**Formularios.** Campos: nombre, especie (solo alta), sexo, fecha de nacimiento, peso,
recinto, estado (o etiqueta derivada si hay tratamiento) y fotoUrl opcional. Validacion con
`Validators` + validadores propios (`textoRequerido`, `fechaNoFutura`, `urlAbsoluta`,
`estadoPermitido`), errores de servidor por campo y conflicto general. Accesibilidad muy
completa: `label[for]` con ids estables, `aria-required`, `aria-invalid`,
`aria-describedby` que concatena ayuda + error, `role="alert"` en el aviso general,
`aria-busy` en el envio, spinner en el boton y foco al primer campo invalido.

**Accesibilidad (estado).**

- Bien: enlace de salto, `aria-current="page"` en las dos navegaciones, `aria-label` en
  navs, tablas con `<caption class="sr-only">` y `scope="col"`, `role="status"` en
  esqueletos y avisos, jerarquia de encabezados correcta, `prefers-reduced-motion` global.
- Contraste (aproximado, calculado sobre los hex del tema):
  - correcto: blanco sobre bosque-800 ≈ 10,9:1; bosque-600 sobre blanco ≈ 5,8:1;
    bosque-700 ≈ 7,5:1; ambar-400 sobre bosque-950 ≈ 8,1:1; ambar-900 sobre ambar-100
    ≈ 8,2:1; arcilla-700 sobre arena-50 ≈ 6,9:1; tinta sobre arena-100 ≈ 14,1:1.
  - insuficiente: `placeholder:text-bosque-400` ≈ 2,7:1 sobre blanco y 2,4:1 sobre bruma;
    `text-bosque-500` (texto "(opcional)") ≈ 4,1:1; `text-ambar-600` en textos de 12 px
    ≈ 3,7:1; `text-ambar-400` como placeholder de iconos no aplica.
- Foco: `.campo` aplica `focus:outline-none` y deja solo `ring-bosque-500/20`; en la capa
  `components` gana al outline global, asi que la entrada de teclado en formularios tiene
  un indicador de muy bajo contraste.
- Objetivos tactiles: algunos iconos-accion son de 28-32 px (por debajo de 44 px).

---

## B) Piezas reutilizables y deuda

**Reutilizable (bueno, conservar).**

- `shared/components/icono/icono.ts`: 22 iconos SVG en linea, sin dependencia externa,
  `input()` signals, `aria-hidden` siempre.
- `shared/components/estado-etiqueta`: pastilla con punto y `ring-inset`; variantes en
  `core/formato.ts` (`clasesEtiqueta`, `clasesConservacion`, `barraGravedad`).
- `shared/components/esqueleto`, `estado-vacio` (con `ng-content` para acciones) y
  `error-carga` (con `output` de reintento): trio de estados homogeneo en las 3 pantallas
  con datos.
- `core/aviso.ts`: aviso de exito en memoria consumido una sola vez por la ficha.
- `core/formato.ts` centraliza etiquetas y clases: punto unico para tocar semantica de
  color.
- Utilidades: `DecimalPipe`/`DatePipe` con locale `es-ES`; no hay pipes ni directivas
  propias.

**Deuda visual y tecnica.**

1. **Tokens inexistentes en uso.** `border-arcilla-400` (formulario, `[class.border-arcilla-400]`)
   y `text-ambar-700` (tabla de alimentacion de la ficha) no estan definidos en `@theme`:
   Tailwind 4 no genera esas clases. Verificado en `dist/frontend/browser/styles-*.css`:
   0 apariciones de ambas. Consecuencia: el campo invalido nunca cambia de borde y el "No"
   de la columna *Dieta* pierde su color.
2. **Deriva de paleta.** `bg-stone-100/text-stone-700/ring-stone-200` (Cuarentena,
   Descartada, conservacion desconocida) y `bg-red-100/700/800` (Critica, "En peligro
   critico") son colores de Tailwind fuera del tema; rompen la identidad y no se pueden
   ajustar en un solo sitio.
3. **Sin fotografia.** El dominio pide "tarjetas con fotografia de animal", pero el listado
   no usa `fotoUrl` y el hero de Inicio es solo gradiente. `public/` contiene unicamente
   dos favicons.
4. **Sin jerarquia de radios ni profundidad.** Conviven `rounded-md`, `-lg`, `-xl`,
   `rounded-full` sin regla (md=bordes de control, lg=contenedor, xl=tarjeta aparece y
   desaparece); no hay ninguna sombra, todo se apoya en bordes de 1px sobre arena.
5. **Duplicacion de chrome.** Marca + navegacion + pie estan escritos a mano en
   `inicio.html` y en `panel-layout.html` (y la marca otra vez en la cabecera movil). Dos
   "Saltar al contenido" distintos.
6. **No hay primitivas de interaccion.** Sin componente de pestanas (Alimentacion improvisa
   botones con `aria-pressed`), sin tabla compartida (3 tablas con clases copiadas), sin
   dialogo/modal, sin toast flotante (el aviso es una banda dentro de la ficha).
7. **Movimiento escaso y generico.** Solo el fade de `.pagina`, `animate-pulse` del
   esqueleto, `animate-spin` del boton y `translate-x-0.5` en dos flechas. No hay
   `motion-safe:`/`motion-reduce:` a nivel de utilidad (si el bloque global de CSS).
8. **Cifras sin contexto visual.** El panel muestra 5 numeros en una retícula plana; no hay
   ninguna representacion proporcional (barras, anillos) que haga legible "cuantas alertas
   graves sobre el total".
9. **`styles.css` como unico sitio de estilos.** No hay estilos por componente
   (`app.css` esta vacio); el presupuesto `anyComponentStyle` es 4 kB, margen amplio.
10. **Accesibilidad pendiente:** foco debil en `.campo`, placeholders y textos ambar de
    12 px por debajo de AA, `aria-pressed` usado como pestana sin `tabpanel`, botones de
    icono de 28 px.

---

## C) Direcciones visuales propuestas

Tres opciones, no variaciones de la misma: cambian el protagonista visual (color, foto,
tipografia). Contrastes aproximados sobre los hex indicados.

### Opcion 1 - "Senderos" (senaletica de zoo) **[RECOMENDADA]**

El zoo real se lee por senaletica: paneles de habitat, codigos de color por zona, flechas
pintadas en el suelo, numeros de parada. La app toma ese lenguaje y no el de un panel SaaS.

- Paleta (se mantiene la base, se amplia):
  - `bosque-950 #0e2119` chrome y cabeceras; `bruma #eef1e8` lienzo; `arena-50 #fbf9f2`
    superficie de tarjeta (texto tinta #17231d, 14:1).
  - `ambar-400 #e0ac3c` senal/llamada a la accion sobre fondo oscuro (8,1:1).
  - `arcilla-700 #8e3f2d` alerta y error sobre arena (6,9:1).
  - Nuevo `agua #1f6f78` para especie/conservacion sobre claro (5,8:1 sobre blanco) y
    `agua-300 #7fbcc2` para las mismas piezas sobre oscuro (8:1 sobre bosque-950).
  - Nuevo `musgo #5f7326` para alimentacion/nutricion (5,3:1 sobre blanco).
  - Se eliminan `stone-*` y `red-*`: Cuarentena pasa a `arena-200` + tinta, Critica a
    `arcilla-900`.
- Tipografia: se mantienen Fraunces (display, tracking apretado, un solo peso 600) y
  Public Sans (texto). Novedad: uso de Fraunces **cursiva grande** solo para el nombre
  cientifico y para el saludo del panel, como firma de la casa.
- Patrones de interaccion:
  - "Cinta de sendero": subrayado de 2 px ambar que crece de izquierda a derecha en enlaces
    y pestanas (transicion de `scaleX`, 160 ms, `motion-safe`).
  - Tarjetas con desplazamiento de 2 px y sombra teñida de verde
    (`0 10px 30px -12px rgba(21,50,38,.35)`), no gris.
  - Pestanas con indicador deslizante real (`translate-x` entre botones, no solo color).
  - Numeracion **solo** donde hay secuencia de verdad: la "ronda de hoy" del panel
    (1 alertas, 2 tratamientos, 3 dietas por validar) como paradas enlazadas por una linea
    discontinua.
  - Cifras del panel con barra proporcional bajo cada numero (ancho = valor / total), sin
    libreria de graficos.
  - Entrada: una sola secuencia orquestada al montar la pagina (cabecera, luego contenido)
    con `--animate-*` en `@theme` y retrasos escalonados; ninguna animacion ligada al
    scroll.
- Aplicacion por pantalla:
  - Inicio: hero con una foto de habitat a sangre + degradado bosque, cifras como "paneles
    de sendero", especies con color por grupo (mamifero/ave/reptil...) y foto.
  - Panel: cabecera tipo parte de ronda con fecha grande, retícula de cifras con barras,
    alertas con barra lateral de gravedad mas gruesa y numero de parada.
  - Animales: tabla con fila que se resalta con barra ambar a la izquierda; en movil,
    tarjeta con miniatura de foto y chip de especie.
  - Ficha: retrato grande con marco de color por estado, datos en "placa" y linea de tiempo
    con nodos de color por gravedad.
  - Alimentacion: pestanas deslizantes, tarjetas de dieta con cabecera de color segun
    estado (propuesta/validada/descartada) y tabla de lineas con totales destacados.
  - Formularios: secciones numeradas si son pasos reales (no lo son: mejor sin numeros),
    ayudas y errores con icono, boton de guardar a ancho completo en movil.

### Opcion 2 - "Vida" (fotografia primero, fondo oscuro)

- Paleta: `bosque-950` como lienzo permanente (no solo chrome), tarjetas `bosque-900/70`,
  texto `bruma` (14,7:1) y `bosque-200` (9,8:1 sobre bosque-900), acento `ambar-400`
  (8,1:1) y `arcilla-400` para alertas. Contraste alto pero **todo el peso cae en las
  fotos**: sin buenas imagenes la app se ve vacia.
- Tipografia: Fraunces en versalitas para titulos, Public Sans para el resto.
- Interaccion: foto a sangre en Inicio con revelado al cargar; tarjetas con retrato y
  hover que hace zoom de 1,03 y muestra estado; ficha con retrato fijo a la derecha.
- Riesgo: formularios largos sobre fondo oscuro son mas duros de leer; depende de fotos
  reales (hoy `fotoUrl` es opcional y puede ser nula); hay que disenar el sustituto de la
  foto con cuidado.

### Opcion 3 - "Cuaderno de campo" (documentacion naturalista)

- Paleta: `arena-100 #f4efe2` como papel, `tinta` (14,1:1), sellos en `arcilla`, fichas
  con esquinas recortadas y pestanas de indice.
- Tipografia: Fraunces en cuerpo y display, con anotaciones en cursiva; cifras tabulares.
- Interaccion: tarjetas levemente giradas que se enderezan en hover, sellos de estado que
  "estamplan" al cambiar, acordeon de expediente.
- Riesgo: es el lenguaje mas bonito de los tres y el menos escaneable; se acerca al topico
  "broadsheet" (lineas finas, cero radio) que conviene evitar; y "interactiva y colorida"
  queda peor servido.

**Recomendacion:** Opcion 1. Mantiene la identidad ya construida (cero riesgo de
regresion, cero dependencias nuevas), resuelve justo lo que falta -color por modulo,
fotografia, profundidad, movimiento con intencion- y su sistema de senaletica justifica la
numeracion y las barras, que en otro lenguaje serian adorno. De la Opcion 2 se toma solo la
fotografia del hero y del retrato de la ficha.

---

## D) Preguntas abiertas (con recomendacion)

1. **Identidad:** mantener bosque/arena/ambar/arcilla y Fraunces + Public Sans, o
   sustituirlos? **Recomiendo mantener y ampliar** con `agua` y `musgo`; cambiar la
   identidad obliga a repintar 9 plantillas y no aporta al objetivo.
2. **Fotografia:** de donde salen las imagenes? **Recomiendo** un conjunto reducido de
   fotos locales en `frontend/public/fotos/` referenciadas desde una tabla en el frontend
   (sin tocar backend ni semilla), con el "retrato por inicial" actual como sustituto.
3. **Hero de Inicio:** foto o ilustracion SVG? **Recomiendo** foto con degradado; el SVG
   se reserva para texturas de fondo.
4. **Modo oscuro:** entra en este cambio? **Recomiendo que no**; se dejan los tokens
   preparados con `@custom-variant` para otro cambio, porque exige revisar contrastes de
   todas las pantallas.
5. **Alcance del movimiento:** **Recomiendo** una secuencia de entrada por pagina y
   transiciones que responden a acciones; nada de parallax ni animaciones de scroll.
6. **Componentes nuevos compartidos:** marca, navegacion, tabla, pestanas y aviso flotante.
   **Recomiendo** extraerlos, sin cambiar comportamiento, rutas ni ids de formulario.
7. **Pantallas del dominio no implementadas** (Veterinaria, Alertas, Asistente, login):
   **Recomiendo dejarlas fuera de alcance**; este cambio solo rediseña las 6 existentes.
8. **Dependencias nuevas:** **Recomiendo no anadir ninguna** (ni iconos, ni animaciones, ni
   graficos): iconos SVG en linea y CSS cubren todo y respetan el limite de presupuesto.

---

## E) Restricciones detectadas

- **Dependencias:** no se instala nada sin aprobacion. Hoy solo hay Angular 21, Tailwind
  4.3.5 + PostCSS y las dos fuentes de fontsource. `@angular/animations` esta deprecado
  desde 20.2: usar `animate.enter`/`animate.leave` (soportados por el compilador, clases
  CSS) en lugar de anadirlo.
- **Riesgos de romper rutas:** los identificadores de ruta se usan con
  `withComponentInputBinding()`; `animales`, `alimentacion` y `animal-formulario` reciben
  `estado`, `texto`, `dieta`, `id`, `modo` como `input()`. Rediseno = plantilla y estilos;
  no tocar `app.routes.ts`, ni los `input()`, ni las query strings que enlazan Panel y
  Ficha (`/animales?estado=EnTratamiento`, `/alimentacion?dieta=<id>`).
- **Riesgos de romper formularios:** los ids (`animal-nombre`, ...) alimentan
  `aria-describedby`, `errorId` y `enfocarPrimerInvalido()`; cualquier reestructuracion
  debe conservarlos. `EnTratamiento` es derivado y no debe volver a ser un `<option>`
  editable. Nada de boton de borrado (regla del proyecto y requisito ya especificado).
- **Riesgos de romper comportamiento:** `httpResource` decide peticiones por senales; no
  mover logica a plantillas ni duplicar llamadas al cambiar de estructura (por ejemplo al
  extraer la tabla). `DietaTarjeta` carga el detalle solo al expandir: mantener el
  `@if (expandida())`.
- **Presupuesto de build:** `anyComponentStyle` 4 kB (warning) / 8 kB (error) y bundle
  inicial 500 kB / 1 MB. Conviene que los estilos vivan en `styles.css` (tokens y
  componentes) y no en `styles` de componente.
- **Idioma:** textos visibles en espanol con tildes; clases y nombres de dominio sin
  tildes. La interfaz debe seguir avisando de que los datos son ficticios.
- **Reglas de OpenSpec:** cada tarea de `tasks.md` con prefijo `[frontend]` (o
  `[seguridad]` si audita contraste y foco), maximo 2 h, y ultima tarea la revision del
  revisor. `proposal.md` debe indicar que queda fuera del alcance.

---

## F) Archivos leidos (solo lectura)

Configuracion y raiz:

- `AGENTS.md`, `openspec/config.yaml`, `openspec/specs/animales/spec.md`
- `frontend/package.json`, `frontend/angular.json`
- `frontend/src/index.html`, `frontend/src/main.ts`, `frontend/src/styles.css`

App y nucleo:

- `frontend/src/app/app.ts`, `app.html`, `app.css`, `app.routes.ts`, `app.config.ts`
- `frontend/src/app/core/api/zoo-api.ts`, `core/api/animales-api.ts`
- `frontend/src/app/core/models/zoo.model.ts`
- `frontend/src/app/core/formato.ts`, `core/aviso.ts`, `core/errores.ts`, `core/fechas.ts`

Layout y componentes compartidos:

- `frontend/src/app/shared/layout/panel-layout/panel-layout.{ts,html}`
- `frontend/src/app/shared/components/icono/icono.ts`
- `frontend/src/app/shared/components/esqueleto/esqueleto.ts`
- `frontend/src/app/shared/components/estado-etiqueta/estado-etiqueta.ts`
- `frontend/src/app/shared/components/estado-vacio/estado-vacio.ts`
- `frontend/src/app/shared/components/error-carga/error-carga.ts`

Pantallas:

- `features/inicio/inicio.{ts,html}`
- `features/panel/panel.{ts,html}`
- `features/animales/animales.{ts,html}`
- `features/animal-detalle/animal-detalle.{ts,html}`
- `features/alimentacion/alimentacion.{ts,html}`, `features/alimentacion/dieta-tarjeta.{ts,html}`
- `features/animal-alta/animal-alta.{ts,html}`
- `features/animal-edicion/animal-edicion.{ts,html}`
- `features/animal-formulario/animal-formulario.{ts,html}`

Comprobaciones puntuales (solo lectura): `frontend/dist/frontend/browser/styles-*.css`
(busqueda de tokens generados), `git log` / `git diff v2...feat/interfaz`.

Documentacion consultada con Context7: Tailwind CSS 4 (`@theme` con `--color-*`,
`--font-*`, `--animate-*` y `@keyframes` anidados; `@custom-variant`; variantes
`motion-safe`/`motion-reduce`) y Angular 21 (`animate.enter`/`animate.leave`; paquete
`@angular/animations` deprecado desde 20.2).
