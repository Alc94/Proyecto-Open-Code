# Proposal

## Why

La aplicación funciona, pero no transmite la experiencia de un zoológico ni ofrece una zona pública de captación. Arrastra deuda visual: tokens inexistentes (`arcilla-400`, `ambar-700`), colores fuera del tema (`stone-*`, `red-*`), foco y placeholders por debajo de AA, chrome duplicado y poca jerarquía. La dirección aprobada está en `docs/diseno/`.

## What Changes

- **Zona pública (solo Inicio)**: cabecera a sangre con ilustración SVG de atardecer, hero «Vive la naturaleza de cerca.», información práctica con marcadores en `core/datos-visita.ts`, planificador con tres pestañas y signal, tarjetas de especies desde la API y llamada final a la reserva. Los botones de entradas no venden: solo desplazan al planificador.
- **Zona del personal en tema claro**: menú lateral verde oscuro como única nota de marca, Panel con cifras reales y minigráfico, Animales con filtro segmentado, ficha restilada, Alimentación y formularios.
- **Sistema de diseño**: tokens y fuentes en `styles.css` con `@theme`, cuatro paquetes `@fontsource`, corrección de los tokens inexistentes, eliminación de `stone-*` y `red-*`, contraste AA y foco visible.
- **Movimiento**: elevación al hover, transiciones de color, filtros que actualizan la lista y avisos con `animate.enter`/`leave` y CSS, respetando `prefers-reduced-motion`.

**Fuera del alcance**: sección Alertas, validación de dietas, buscador Ctrl K funcional y lógica de IA simulada; en las maquetas quedan como referencia. No se toca el backend, las rutas, los `input()` de ruta, los ids de formulario ni se añade borrado.

## Capabilities

### New Capabilities

- Ninguna.

### Modified Capabilities

- Ninguna: el cambio es visual y no altera comportamiento funcional. No se crean specs delta; se justifica en `design.md`.

## Impact

- Frontend: `styles.css`, `core/datos-visita.ts`, `core/formato.ts`, `shared/layout/`, `shared/components/` y `features/` de Inicio, Panel, Animales, ficha, Alimentación y formulario.
- Backend: ninguno.
- Seguridad: auditoría de contraste, foco y ausencia de borrado; sin secretos ni endpoints nuevos.
