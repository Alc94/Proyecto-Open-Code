# Tasks

## 1. Contrato backend de la edición

- [x] 1.1 `[backend]` Eliminar `EspecieId` de `ActualizarAnimalRequest` (`Contracts/Animales/AnimalRequests.cs`) y hacer que `AnimalService.ActualizarAsync` conserve la especie actual del animal. Verificar con `dotnet build` y con un `PUT` sin `EspecieId` que la especie no cambia (máx. 2 h). Hecho en ~15 min. Nota: se añadió `FechaNacimiento.ToUniversalTime()` en el alta y la edición porque Npgsql rechazaba offsets distintos de 0 con un 500.
- [x] 1.2 `[backend]` Rechazar en `ActualizarAsync` el estado `EnTratamiento` cuando el animal no tiene tratamiento activo, usando `ReglaNegocioException` (409) con mensaje en español. Verificar con `PUT`: `EnTratamiento` sin tratamiento → 409; `EnTratamiento` con tratamiento activo → 200; `Activo` con tratamiento activo → 409 (máx. 2 h). Hecho en ~15 min.
- [x] 1.3 `[backend]` Revisar que la validación de alta y edición sigue devolviendo `ValidationProblemDetails` con claves de propiedad y que `FotoUrl` acepta `null`. Verificar con un `POST` inválido real y anotar la forma de la respuesta en el informe (máx. 1 h). Hecho en ~15 min.
- [x] 1.4 `[backend]` Corregir `ValidarFechaNacimiento` para comparar días (un animal nacido hoy se puede dar de alta) y aplicar en `CrearAsync` la regla de `EnTratamiento` sin tratamiento activo (409 con mensaje en español, reutilizando `ValidarEnTratamiento`). Verificar con POST de hoy (201) y mañana (400), POST `EnTratamiento` (409), POST sin estado (201 Activo) y PUT `EnTratamiento` con y sin tratamiento (200/409). `dotnet build` sin errores ni advertencias y limpiar los animales de prueba de la BD (máx. 1,5 h). Hecho en ~20 min.

## 2. Cimientos del frontend

- [x] 2.1 `[frontend]` Añadir en `core/models/zoo.model.ts` los tipos `CrearAnimal` y `ActualizarAnimal` (sin `especieId` en el de edición) y el tipo de errores de validación. Verificar con `npm run build` (máx. 1 h).
- [x] 2.2 `[frontend]` Crear `core/fechas.ts` con `aFechaInput(iso)` y `aIsoEnvio('yyyy-MM-dd')` normalizando a mediodía local y devolviendo el ISO completo en UTC (con `Z`), porque el backend hace `ToUniversalTime()` y Npgsql exige offset 0. Verificar con `npm run build` y una prueba manual de ida y vuelta con una fecha de 1990 (máx. 1 h).
- [x] 2.3 `[frontend]` Crear `core/errores.ts` con `erroresPorCampo(error)` (normaliza PascalCase a camelCase y une mensajes) y `mensajeConflicto(error)` (usa `detail`/`title`). Verificar con `npm run build` y una prueba en consola con un `HttpErrorResponse` 400 simulado (máx. 1,5 h).
- [x] 2.4 `[frontend]` Crear `core/aviso.ts` (signal en memoria con `mostrar`/`consumir`) y ampliar `ZooApi` con la URL base de animales. Verificar con `npm run build` (máx. 1 h).
- [x] 2.5 `[frontend]` Crear `core/api/animales-api.ts` con `crear(datos)` (`POST /api/animales`) y `actualizar(id, datos)` (`PUT /api/animales/{id}`) devolviendo `Observable<AnimalDetalle>`. Verificar con `npm run build` y una llamada real en desarrollo (máx. 1,5 h).

## 3. Formulario reutilizable

- [x] 3.1 `[frontend]` Crear `features/animal-formulario/` con Reactive Forms tipados: nombre, sexo, fecha, peso, recinto, estado, foto; validadores alineados con el backend (obligatorios, longitudes, peso 0,001–20000, fecha no futura, URL). Verificar con `npm run build` y que el formulario no se envía con campos vacíos (máx. 2 h).
- [x] 3.2 `[frontend]` Cargar el catálogo de especies con `httpResource` para el selector del alta, con estados de carga, vacío y error. Verificar en desarrollo que el selector lista las 8 especies de la semilla (máx. 1,5 h).
- [x] 3.3 `[frontend]` En modo edición: precargar el animal desde `/api/animales/{id}`, mostrar la especie como dato de solo lectura, tratar el 404 y no enviar `especieId`. Verificar abriendo la edición de un animal real y comprobando la petición en la pestaña de red (máx. 2 h).
- [x] 3.4 `[frontend]` Mostrar `EnTratamiento` como etiqueta de solo lectura cuando la ficha indica `tratamientosActivos > 0`, enviando ese valor al guardar; en el resto de casos ofrecer solo `Activo`, `EnObservacion` y `Cuarentena`. Verificar con la edición de Simba (en tratamiento) y de Nala (activa) (máx. 1,5 h).
- [x] 3.5 `[frontend]` Mapear los errores del servidor a los controles con `setErrors`, marcar `aria-invalid` y `aria-describedby`, mostrar el banner de 409/404 y enfocar el primer campo inválido. Verificar provocando un 400 (peso fuera de rango) y un 409 (pasar a Activo con tratamiento) (máx. 2 h).
- [x] 3.6 `[frontend]` Gestionar el estado de envío: botón deshabilitado, `aria-busy`, cancelación de doble envío y conservación de datos si falla. Verificar con la red ralentizada del navegador (máx. 1 h).
- [x] 3.7 `[frontend]` Enviar `FotoUrl` como `null` cuando esté vacía y peso como número decimal con punto. Verificar en la pestaña de red que el cuerpo JSON no contiene cadenas vacías ni comas decimales (máx. 1 h).

## 4. Páginas, rutas y navegación

- [x] 4.1 `[frontend]` Crear `features/animal-alta/` y `features/animal-edicion/` como contenedores con título, migas de pan y el formulario compartido. Verificar con `npm run build` (máx. 1,5 h).
- [x] 4.2 `[frontend]` Declarar `animales/nuevo` y `animales/:id/editar` en `app.routes.ts` antes de `animales/:id`. Verificar que `/animales/nuevo` abre el alta y no la ficha, y que `/animales/999/editar` muestra el aviso de no encontrado (máx. 1 h).
- [x] 4.3 `[frontend]` Añadir el botón "Nuevo animal" en `features/animales/` y "Editar" en `features/animal-detalle/`, con el icono y los estilos existentes. Verificar visualmente en escritorio y móvil, y que no hay ningún control de borrado (máx. 1,5 h).
- [x] 4.4 `[frontend]` Tras guardar, mostrar el aviso de éxito en la ficha consumiéndolo una sola vez y navegar a `/animales/{id}`. Verificar que el aviso aparece y que al recargar la ficha desaparece (máx. 1,5 h).
- [x] 4.5 `[frontend]` Revisar accesibilidad del formulario: etiquetas asociadas, obligatorios anunciados, errores vinculados y recorrido completo con teclado. Verificar con navegación solo por teclado y contraste de los mensajes de error (máx. 1,5 h).

## 5. Verificación de integración

- [x] 5.1 `[backend]` Ejecutar `dotnet build` y probar con la API en marcha un alta y una edición reales (incluido el 409) usando `ZooLogic.Api.http`. Verificar que las respuestas son 201/200/409 con `ProblemDetails` (máx. 1,5 h). Hecho en ~30 min.
- [x] 5.2 `[frontend]` Ejecutar `npm run build` y probar el flujo completo en desarrollo: alta → ficha con aviso; edición → ficha con datos actualizados; especie intacta tras editar (máx. 2 h).
- [x] 5.3 `[frontend]` Revisar el formulario en móvil y escritorio con Tailwind: sin desbordes, campos legibles y botones alcanzables. Verificar a 360 px y 1280 px de ancho (máx. 1 h).

## 6. Auditoría y revisión

- [x] 6.1 `[seguridad]` Comprobar que no existe ninguna ruta DELETE de animales ni acción de borrado en la interfaz, con búsqueda de `MapDelete` y revisión de las páginas tocadas. Documentar el resultado en el informe (máx. 1 h).
- [x] 6.2 `[seguridad]` Revisar que el cambio no introduce secretos, claves ni logs con datos sensibles, y dejar constancia de que POST/PUT siguen abiertos por decisión y de que la protección JWT corresponde al cambio `autenticacion` (máx. 1 h).
- [x] 6.3 `[seguridad]` Revisión final por el revisor: contrastar el código con `specs/animales/spec.md`, comprobar ambas compilaciones y la checklist de accesibilidad; emitir el visto bueno o las correcciones (máx. 2 h).

## Workflow follow-up

- Archivar el cambio tras el visto bueno del revisor.
- Actualizar `AGENTS.md` si el resultado cambia el flujo o las convenciones.
