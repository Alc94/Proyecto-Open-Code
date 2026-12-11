# Auditoria de foco y ARIA - cambio `interfaz`

- Fecha: 11/12/2026
- Rama: `feat/interfaz` (solo frontend)
- Tarea OpenSpec: 5.2 `[seguridad]`
- Metodo: revision de codigo y de estilos; lo que exige interaccion real se marca como prueba manual.

## Verificado correcto

| Comprobacion | Evidencia |
|---|---|
| Foco global visible, 2 px con separacion | `styles.css:133-136` |
| `.campo` sin `outline-none`: borde de acento y anillo opaco de 2 px | `styles.css:167-169` |
| Foco sobre fondos oscuros y sobre ambar | `panel-layout.html:12,25,40`, `animal-detalle.html:110`, `inicio.html:303` (`outline-pub-cielo`, 11,28:1) |
| Tablist de Inicio con panel y foco programatico | `inicio.html:128-150`, `inicio.ts:113` (flechas, Home, End y tabindex movil) |
| Tablist de Alimentacion con dos paneles | `alimentacion.html:14-49,131-133` |
| Detalle de especie desplegable | `inicio.html:250-251` (`aria-expanded` + `aria-controls` con id estable; el contenedor queda en el DOM con `[hidden]`) |
| Detalle de dieta desplegable, una peticion por dieta | `dieta-tarjeta.html:43-44` |
| Filtro segmentado como botones pulsables | `animales.html:46` (`aria-pressed`) |
| Enlace activo del menu y migas | `panel-layout.html:24,75`, `animal-alta.html:10`, `animal-edicion.html:21` |
| Errores de formulario asociados y foco al primero invalido | 8 `aria-invalid` (`animal-formulario.html:85,124,178,204,233,262,293,318`), `aria-describedby` a `errorId()`, `afterNextRender` en `animal-formulario.ts:485` |
| Un solo anuncio del error | Los mensajes inline no llevan `role="alert"`; quedan dos alertas legitimas: banner de errores (`animal-formulario.html:39`) y `error-carga.ts:8` |
| `EnTratamiento` derivado y de solo lectura | `animal-formulario.ts` (no es campo editable) |
| Movimiento reducido | `styles.css:138` y `:360`, mas `motion-reduce:*` en botones, tarjetas, chips y CTA |
| Objetivos tactiles de 44 px | `min-h-11` en acciones de cabecera, chips, «Quitar filtro» y «Reintentar» |
| Sin `tabindex` positivo | Solo `tabindex="0"` en paneles y `-1` en paneles y `<main>` |
| Sin borrado | `grep -rn "\.delete|DELETE|borrar|MapDelete" frontend/src` sin resultados; `app/app.routes.ts` sin `delete` |
| Sin secretos | No hay claves ni cadenas de conexion en `frontend/src` |

## Residuales

1. (Bajo) El anillo de foco de `.campo` se dibuja con `ring` de Tailwind: si un ancestro recortara el desbordamiento, se perderia por fuera del borde. En los formularios actuales no ocurre.
2. (Manual) Confirmar con lector de pantalla real que el foco al primer campo invalido lee etiqueta y error una sola vez.

## Veredicto

Sin hallazgos Altos ni Medios. Accesibilidad suficiente para cerrar el cambio.
