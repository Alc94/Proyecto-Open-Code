# Design

## Context

Ver `proposal.md` para la motivación. Punto de partida verificado:

- Backend ya expone `POST /api/animales` y `PUT /api/animales/{id}` (`Endpoints/AnimalesEndpoints.cs:108-146`), con validación por atributos y `ProblemDetails` (`Middleware/ApiExceptionHandler.cs`). No hay DELETE de animales ni autenticación de ningún tipo.
- Frontend Angular 21 standalone con signals: solo listado (`features/animales/`) y ficha (`features/animal-detalle/`), ambos de lectura vía `httpResource`. `core/api/zoo-api.ts` solo construye URLs GET. No hay formularios, ni rutas de alta/edición, ni modelos de petición.
- Contratos actuales: `AnimalDetalleResponse` ya incluye `especieId`, `pesoKg`, `fechaNacimiento`, `fotoUrl` y `tratamientosActivos`, suficiente para precargar la edición y decidir el estado derivado.
- `openspec/specs/` está vacío: este cambio crea la capacidad `animales`.

Restricciones: el login/JWT es de otro cambio; POST/PUT siguen abiertos. Nunca DELETE. El proyecto usa nombres de dominio en español sin tildes y textos visibles en español.

## Goals / Non-Goals

**Goals:**

- Alta y edición completas desde la web con un único formulario reutilizable.
- Validación en cliente alineada con la del servidor y presentación de los errores reales de la API por campo.
- Especie inmutable en edición y `EnTratamiento` derivado del tratamiento.
- Navegación a la ficha con aviso de éxito no repetible.
- Formulario accesible y verificable, sin endpoints nuevos ni migraciones.

**Non-Goals:**

- Autenticación, autorización, guards, interceptores o `RequireAuthorization`.
- `PATCH`, borrado, subida de ficheros o edición de otros módulos.
- Control de concurrencia optimista y auditoría de quién cambia cada animal.

## Decisions

**D1. Un componente de formulario reutilizable con dos páginas contenedoras.**
`features/animal-formulario/animal-formulario` recibe `modo: 'alta' | 'edicion'` y un `animalId` opcional, y es el único que lee de la API: precarga la ficha con `httpResource` sobre `api.animal(id)` (solo en edición) y el catálogo de especies (solo en alta); además arma el formulario, gestiona el envío y traduce los errores a cada campo. `features/animal-alta` y `features/animal-edicion` son contenedores finos que no hacen ninguna petición: solo aportan el `modo` (estático en alta) y, en edición, el `animalId` derivado del parámetro `:id` de la ruta (`animales/:id/editar`, `null` si no es un entero positivo), además del título y las migas de pan. Alternativa descartada: dos formularios separados, que duplican validación, mapeo de errores y estilos.

**D2. Reactive Forms tipados, no Signal Forms.**
Angular 21 incluye Signal Forms como *experimental* y su modelo de errores por campo todavía no encaja bien con errores llegados del servidor. `ReactiveFormsModule` es estable, permite `setErrors()` por control, `markAllAsTouched()` y funciona con `strictTemplates`. Alternativa descartada: Signal Forms (experimental) y template-driven (validación y errores por campo más pobres).

**D3. Escritura con `HttpClient` en un servicio dedicado.**
`httpResource` solo hace GET. Se añade `core/api/animales-api.ts` con `crear(datos)` y `actualizar(id, datos)` que devuelven `Observable<AnimalDetalle>`; `ZooApi` gana un método para la URL base y se reutiliza `animal(id)`. Alternativa descartada: `resource()` con promesas, que complica la cancelación y el estado de envío.

**D4. Mapeo de `ProblemDetails` a errores por campo.**
Utilidad nueva en `core/errores.ts`: `erroresPorCampo(error)` lee `error.error.errors` (claves PascalCase), normaliza la inicial a camelCase, une los mensajes de cada clave y los aplica con `control.setErrors({ servidor: mensaje })`; `mensajeConflicto(error)` devuelve `detail`/`title` para 409 y 404. Los errores generales se muestran en un banner `role="alert"`; los de campo, junto al control con `aria-invalid` y `aria-describedby`. Alternativa descartada: mensaje genérico actual de `textoError`, que oculta la causa.

**D5. Fecha de nacimiento como día local.**
`input[type="date"]` maneja `yyyy-MM-dd`. Conversión bidireccional en `core/fechas.ts`: al enviar, `new Date(anio, mes-1, dia, 12, 0, 0).toISOString()` (mediodía local evita saltos de día por zona horaria); al precargar, se leen los componentes locales del ISO. Se añade `max=hoy` en el control y la validación de servidor sigue siendo la autoridad.

**D6. Peso con `input[type="number"]` y `valueAsNumber`.**
Se envía el número crudo (punto decimal), con `step="0.01"`, `min="0.001"` y `max="20000"`. No se usa `DecimalPipe` dentro de inputs: la coma de `es-ES` solo se emplea en lectura. Alternativa descartada: `type="text"` con parseo manual de coma y punto, que añade errores de interpretación.

**D7. Especie inmutable en edición, también en el contrato.**
En la UI la especie se muestra como dato de solo lectura y el selector desaparece. En backend se elimina `EspecieId` de `ActualizarAnimalRequest` y `AnimalService.ActualizarAsync` conserva el valor actual; así el cambio es imposible, no solo desaconsejado. Alternativa descartada: aceptar `EspecieId` y validar igualdad, que obliga a tratar un 400 evitable y permite carreras con datos obsoletos. No hay otros consumidores de la API, por lo que el ajuste no rompe clientes.

**D8. `EnTratamiento` derivado del tratamiento.**
El selector ofrece solo `Activo`, `EnObservacion` y `Cuarentena`. Si el animal tiene `tratamientosActivos > 0`, el formulario muestra `EnTratamiento` como etiqueta de solo lectura (no editable) y el envío conserva ese valor. En backend, `ActualizarAsync` rechaza con 409 (`ReglaNegocioException`) intentar `EnTratamiento` sin tratamiento activo; se mantiene el 409 existente para `Activo` con tratamiento activo. Alternativa descartada: dejar el estado libre, que contradice la regla 2 del dominio.

**D9. Rutas estáticas antes que paramétricas.**
`animales/nuevo` y `animales/:id/editar` se declaran antes de `animales/:id` en `app.routes.ts`; si no, `nuevo` cae en la ficha y se interpreta como id inválido. Alternativa descartada: `/animales/alta`, que evita el choque pero rompe la lectura natural de la URL.

**D10. Aviso de éxito en memoria, consumible una sola vez.**
`core/aviso.ts` expone un signal con `mostrar(texto)` y `consumir()`. El formulario lo rellena antes de navegar y la ficha lo consume al inicializarse, mostrando un banner `role="status"` descartable. Al recargar no se repite porque no vive en la URL ni en `history.state`. Alternativa descartada: `router.navigate(..., { state })`, que sobrevive a la recarga.

**D11. Accesibilidad y estado de envío.**
Etiquetas `for`/`id`, `aria-required`, `aria-invalid`, `aria-describedby` hacia el mensaje de error, foco al primer campo inválido al enviar, `aria-busy` y botón deshabilitado mientras la petición está en curso. Se reutilizan las clases `.campo`, `.boton-primario` y `.dato-etiqueta` de `styles.css` para mantener la identidad visual.

**D12. Reparto de agentes.**
`[backend]`: ajuste de `ActualizarAnimalRequest`, `AnimalService.ActualizarAsync` y su validación, más `dotnet build`. `[frontend]`: modelos, servicio de escritura, utilidades de error/fecha, formulario, páginas, rutas, botones, aviso y accesibilidad, más `npm run build`. `[seguridad]`: auditoría de ausencia de DELETE, de secretos y constancia de la deuda JWT.

### Impacto en seguridad

- Las rutas de escritura siguen **abiertas por decisión explícita**: la protección JWT se pospone a `autenticacion`. El riesgo queda aceptado y documentado; este cambio no añade superficie nueva (los endpoints ya existían).
- No se añaden secretos, claves ni configuración sensible; no se registran cuerpos de petición en logs.
- `[Url]` con `MaxLength(300)` restringe la fotografía a URL absoluta http/https, lo que evita esquemas peligrosos; Angular sanea el `src` de la imagen.
- El formulario nunca ofrece borrado y la API no expone DELETE de animales.

## Risks / Trade-offs

- **Escritura sin autenticación** → mitigación: deuda declarada en `proposal.md`, auditoría de `[seguridad]` y cambio `autenticacion` como siguiente paso; no se amplía el alcance de datos editables.
- **Pérdida de cambios concurrentes** (no hay `RowVersion`) → mitigación: se acepta last-write-wins en esta iteración y se documenta; el 404/409 ya evita parte de los conflictos.
- **`FotoUrl` vacía** → mitigación: el formulario envía `null`, nunca `""`, porque `[Url]` rechaza la cadena vacía.
- **Desfase de fecha por zona horaria** → mitigación: normalización a mediodía local y `max` en el control.
- **Claves PascalCase en `ProblemDetails`** → mitigación: normalización tolerante (acepta PascalCase y camelCase) y pruebas manuales de 400/409.
- **Ficha y listado desactualizados tras guardar** → mitigación: ambas pantallas se recrean al navegar y `httpResource` vuelve a pedir datos.
- **Sin tests automatizados en el repositorio** → mitigación: verificación manual guiada y compilación obligatoria de ambas capas.

## Migration Plan

Sin migración de base de datos ni cambios de esquema. El backend se despliega antes que el frontend en el mismo despliegue (la API sirve `wwwroot`); revertir los commits deja el sistema en el estado anterior sin pérdida de datos. No se requiere ventana de mantenimiento.

## Open Questions

- Ninguna que afecte a las specs o a las tareas. El redondeo de peso a dos decimales lo impone la base de datos y se acepta sin cambios.
