# Tasks

## 1. Backend: contratos

- [x] 1.1 `[backend]` Crear `Contracts/Alertas/AnalizarAlertasDtos.cs` con `AnalizarAlertasRequest` (AnimalId opcional con `[Range(1, int.MaxValue)]`) y `AnalisisAlertasResponse` (animales analizados, generadas, omitidas y `IReadOnlyList<AlertaResponse>`), y `Contracts/Alimentacion/GenerarDietaDtos.cs` con `GenerarDietaRequest` (AnimalId requerido con `[Range]`) y `DietaGeneradaResponse` (`DietaResponse` + `Motivo`). Crear también `IReglasAlertasService` e `IReglasDietaService`. Verificación: `dotnet build` correcto y los records son `public sealed record` con documentación XML (máx. 1 h).

## 2. Backend: reglas de alertas

- [x] 2.1 `[backend]` Implementar `ReglasAlertasService` con las cinco reglas de `design.md` (Estado, Peso, Consumo, Temperatura, Tratamiento), umbrales como constantes con nombres en español, orden fijo, mensajes con evidencia y `CultureInfo.InvariantCulture`. Cargar animales con especie, consultas/tratamientos y registros; aplicar deduplicación por `(AnimalId, Tipo, Estado = Abierta)`; insertar solo las nuevas con `Origen = "IA simulada"`, `Estado = "Abierta"` y una única `Fecha`. Verificación: con la semilla, la primera llamada genera las alertas de estado/consumo/temperatura/tratamiento esperadas y la segunda no crea duplicados; `dotnet build` correcto (máx. 2 h).

## 3. Backend: reglas de dieta

- [x] 3.1 `[backend]` Implementar `ReglasDietaService`: localizar animal y especie, responder 404 si no existe, 409 si la especie ya tiene una `Propuesta` de `Origen = "IA simulada"`, 409 si no hay alimentos compatibles o el peso no es positivo; elegir alimentos según la tabla `TipoDieta`/`Grupo`, calcular la ración por peso y repartirla con las proporciones fijadas; crear `Dieta` en `Propuesta`, `Origen = "IA simulada"`, `ValidadaPor = null` y sus `DietaLinea`; devolver `DietaGeneradaResponse` con `Motivo`. Verificación: generar para un herbívoro, un carnívoro y un omnívoro; comprobar estado, origen, líneas, kcal y que no se crea ningún `RegistroAlimentacion`; repetir y obtener 409 (máx. 2 h).

## 4. Backend: endpoints y registro

- [x] 4.1 `[backend]` Añadir `POST /api/alertas/analizar` en `VeterinariaEndpoints` y `POST /api/dietas/generar` en `AlimentacionEndpoints` con resultados tipados, `WithName`, resúmenes, `Produces` y `ProducesValidationProblem`. Registrar `IReglasAlertasService` e `IReglasDietaService` como `AddScoped` en `Program.cs`. Verificación: OpenAPI muestra ambas rutas; análisis con `{}` devuelve 200; `animalId` 0 devuelve 400; animal inexistente 404; dieta devuelve 201 con `Location`; no existe ninguna ruta DELETE (máx. 1,5 h).

## 5. Frontend: contratos y API

- [x] 5.1 `[frontend]` Añadir a `core/models/zoo.model.ts` los tipos `AnalizarAlertas`, `ResultadoAnalisisAlertas`, `GenerarDieta` y `DietaGenerada`; añadir a `core/api/zoo-api.ts` los métodos `analizarAlertas()` y `generarDieta()` que devuelven las rutas relativas. No tocar `app.routes.ts`. Verificación: `npm run build` correcto y los tipos coinciden con los DTOs del backend (máx. 1 h).

## 6. Frontend: panel

- [x] 6.1 `[frontend]` Añadir al panel el botón «Analizar alertas» junto a «Actualizar», con `HttpClient` y `firstValueFrom`, señales `analizando`, `resultadoAnalisis` y `errorAnalisis`; mostrar en la misma pantalla las cifras de analizados/generadas/omitidas y el detalle de las alertas nuevas con gravedad, tipo, mensaje y enlace a la ficha. Al terminar, recargar `alertas` y `resumen`. Botón deshabilitado y `aria-busy` durante la petición; error con `role="alert"` y reintento; estado vacío si no hay alertas nuevas. Verificación: `npm run build`; con la API en marcha el resultado aparece sin cambiar de ruta y la lista de alertas abiertas se actualiza; con la API parada se ve el error y se puede reintentar (máx. 2 h).

## 7. Frontend: ficha del animal

- [x] 7.1 `[frontend]` Añadir a la cabecera de la ficha el botón «Generar propuesta de dieta (IA simulada)» que usa el `animalId()` existente (sin crear `input()` nuevos) y `HttpClient` con `firstValueFrom`. Mostrar una sección `tarjeta-per` con nombre, estado `Propuesta`, origen, tabla de líneas (alimento, cantidad, frecuencia, kcal), total de kcal y `motivo`, más la nota de que requiere validación y no se aplica. Estados de carga, error con reintento y botón deshabilitado mientras genera. No navegar fuera ni tocar rutas. Verificación: `npm run build`; al pulsar se muestra la propuesta en la ficha; repetir muestra el mensaje 409; con la API parada se ve el error (máx. 2 h).

## 8. Seguridad

- [x] 8.1 `[seguridad]` Auditar las dos rutas POST: validación de entrada (400/404/409), ausencia de secretos y de `.env`, ausencia de llamadas externas o librerías de IA (`rg "HttpClient|OpenAI|RestSharp" backend/src`), ausencia de rutas o botones DELETE (`rg "MapDelete|borrar"`) y ausencia de SQL de escritura ejecutado por agentes. La autenticación JWT queda fuera de alcance por decisión del usuario: no se debe exigir `.RequireAuthorization()` ni proponer montar autenticación; las dos rutas siguen la política actual del resto de POST (sin JWT). Verificación: informe con hallazgos y evidencia de cada comprobación (máx. 1,5 h).

## 9. Documentación y compilación

- [x] 9.1 `[backend]` Actualizar la nota de IA simulada de `AGENTS.md` (sección 6) para reflejar los dos endpoints, las reglas locales, que no hay llamadas externas y que toda propuesta nace en `Propuesta` y nunca se aplica. Verificación: la nota coincide con el comportamiento implementado y no promete funcionalidad futura como si existiera (máx. 0,5 h).
- [x] 9.2 `[backend]` Ejecutar `dotnet build` del backend y corregir cualquier error o aviso nuevo. Verificación: compilación correcta (máx. 0,5 h).
- [x] 9.3 `[frontend]` Ejecutar `npm run build` del frontend y corregir cualquier error o aviso nuevo. Verificación: compilación correcta (máx. 0,5 h).

## 10. Revisión final

- [x] 10.1 `[revisor]` Contrastar el código con `proposal.md`, `design.md` y las specs `alertas` y `dietas`; confirmar que no se tocó `frontend/src/app/app.routes.ts`, que no hay `input()` nuevos, que no existe borrado ni endpoint DELETE, que no hay dependencias nuevas, que el análisis es determinista y que `dotnet build` y `npm run build` pasan. Emitir visto bueno y archivar el cambio. Verificación: informe de revisión con las comprobaciones y cambio archivado (máx. 2 h).

## Workflow follow-up

- Trabajar en la rama `feat/ia-simulada`, creada desde `v2`; commits en español.
- `git push` requiere confirmación del usuario.
- El revisor archiva el cambio tras el visto bueno; si cambia alguna convención, actualizar `AGENTS.md` en ese momento.
