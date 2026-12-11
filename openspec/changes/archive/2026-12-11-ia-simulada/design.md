# Design

## Context

Ver `proposal.md` para la motivación. El punto de partida real, verificado en el código:

- `Animal` tiene `Estado` (`Activo`, `EnObservacion`, `EnTratamiento`, `Cuarentena`), `PesoKg` y `EspecieId`; `ConsultaVeterinaria` guarda `PesoKg` y `Temperatura`; `Tratamiento` está activo mientras `FechaFin` sea nulo; `RegistroAlimentacion` guarda `Consumido` (0–100) y `Fecha`.
- `AlertaSalud` ya existe con `Gravedad`, `Tipo`, `Mensaje`, `Estado` y `Origen` (por defecto `IA simulada`). `Dieta` ya existe con `Estado` (`Propuesta`, `Validada`, `Descartada`), `Origen` (`Manual`, `IA simulada`) y `ValidadaPor`; `DietaLinea` relaciona `Alimento` y `CantidadKgDia`.
- La API agrupa los minimal APIs en `AnimalesEndpoints`, `VeterinariaEndpoints` y `AlimentacionEndpoints`. `Program.cs` registra los servicios con `AddScoped`. No hay `AddAuthentication` ni JWT montado: los POST actuales (`/api/animales`, `/api/consultas`…) están sin proteger. **La autenticación JWT queda explícitamente fuera de alcance por decisión del usuario**; este cambio no monta autenticación ni la plantea como trabajo futuro.
- El frontend del personal usa `httpResource` para lecturas, `HttpClient` solo en el formulario de alta, tokens `per-*` y clases `boton-primario`, `boton-secundario`, `tarjeta-per`, `seccion-titulo`, `estado-etiqueta` e `icono`. El panel ya lista alertas abiertas y la ficha ya carga el detalle con `input.required<string>()` de ruta.

## Goals / Non-Goals

**Goals**

- Dos reglas de negocio ejecutables desde la web, deterministas y explicables, sin servicios externos.
- Reutilizar las entidades y contratos existentes; no crear tablas ni migraciones.
- Mostrar el resultado en la pantalla donde se pulsa el botón, sin rutas nuevas.
- Mantener la prohibición de borrar y el estilo de la zona del personal.

**Non-Goals**

- Validar, aplicar o descartar dietas; login/JWT (fuera de alcance por decisión del usuario); edición de alertas desde el análisis; asistente conversacional; modelos de IA reales; cambios en `app.routes.ts`; nuevas dependencias.

## Decisions

### D1. Dos servicios de reglas con nombres de dominio

Se crean dos servicios pequeños y con una única responsabilidad:

- `IReglasAlertasService` / `ReglasAlertasService`: `AnalizarAsync(AnalizarAlertasRequest, CancellationToken)`.
- `IReglasDietaService` / `ReglasDietaService`: `GenerarAsync(GenerarDietaRequest, CancellationToken)`.

Los umbrales son constantes privadas del servicio con nombres en español sin tildes (`PerdidaPesoMinima`, `ConsumoBajo`, `DiasTratamientoSinSeguimiento`…). No hay números mágicos repartidos por los endpoints ni en el frontend. Se registran como `AddScoped` en `Program.cs`.

Alternativa descartada: un único `IaSimuladaService` con dos métodos. Separa dos ciclos de vida y dos conjuntos de reglas distintos; mantenerlos juntos dificulta explicar y probar cada uno.

### D2. Reglas de alerta: orden fijo, umbrales fijos y mensaje con evidencia

Cada análisis recorre los animales en orden de `Id` y aplica siempre las reglas en este orden: **Estado → Peso → Consumo → Temperatura → Tratamiento**. Cada regla produce como máximo una alerta por animal. Los datos se cargan con `AsNoTracking` e `Include` de especie, consultas (con tratamientos) y registros de alimentación.

| Regla | Campos reales | Condición | Gravedad | Tipo |
| --- | --- | --- | --- | --- |
| Estado | `Animal.Estado` | `Cuarentena` | Media | `Estado` |
| Estado | `Animal.Estado` | `EnObservacion` | Baja | `Estado` |
| Peso | `ConsultaVeterinaria.PesoKg` de las 2 últimas consultas con peso | Variación ≤ −5 % | ≤ −12 % → Critica; ≤ −8 % → Alta; resto → Media | `Peso` |
| Consumo | `RegistroAlimentacion.Consumido` de los 2 últimos registros | Media < 80 % | < 50 % → Critica; < 60 % → Alta; < 70 % → Media; resto → Baja | `Consumo` |
| Temperatura | `ConsultaVeterinaria.Temperatura` de la última consulta | Fuera del rango del grupo | Desviación ≥ 1,0 → Critica; ≥ 0,5 → Alta; ≥ 0,2 → Media; resto → Baja | `Temperatura` |
| Tratamiento | `Tratamiento.FechaInicio`, `FechaFin`, fecha de la última consulta | Activo (`FechaFin == null`), inicio ≥ 20 días y última consulta > 7 días | ≥ 45 días → Alta; resto → Media | `Tratamiento` |

Rangos de temperatura por `Especie.Grupo`: Mamifero 36,0–39,0; Ave 39,0–41,0; Reptil 24,0–32,0; Anfibio 18,0–24,0; Pez 22,0–27,0. Si el grupo no está en la tabla, no se evalúa la regla de temperatura (no se inventa un rango).

Cada mensaje incluye la evidencia y el umbral. Ejemplos:

- `Peso: 175,1 kg frente a 192,4 kg en la consulta anterior (-9,0 %). Umbral de alerta: pérdida ≥ 5 %.`
- `Consumo: media del 58 % en los 2 últimos registros. Umbral de alerta: media < 80 %.`
- `Temperatura: 41,5 °C; rango esperado para Ave: 39,0–41,0 °C.`
- `Tratamiento: activo desde hace 20 días (inicio 21/11/2026) y sin consulta en los últimos 7 días.`
- `Estado: el animal está en Cuarentena y conviene revisar su seguimiento.`

Los valores numéricos se formatean con `CultureInfo.InvariantCulture` en el servidor para que el mensaje sea estable; la interfaz los presenta con el formato local.

### D3. Persistencia de alertas con deduplicación

El análisis **crea** alertas nuevas en `AlertasSalud` (no es solo una vista previa): así el panel puede refrescarse y la regla es demostrable. Para no llenar la base en cada clic:

- Se construye primero la lista de candidatas en memoria.
- Se consulta una sola vez qué pares `(AnimalId, Tipo)` tienen ya una alerta en estado `Abierta`.
- Se descartan las candidatas cuyo par ya existe; se cuentan como `AlertasOmitidas`.
- Las restantes se insertan con `Fecha` = un único `DateTimeOffset.UtcNow` tomado al inicio, `Estado = "Abierta"` y `Origen = "IA simulada"`.
- Una alerta `Revisada` o `Cerrada` no bloquea una nueva alerta si la condición persiste.

La respuesta se construye a partir de las entidades guardadas y de los datos de animal/especie ya cargados, ordenada por `AnimalId` y por el orden fijo de reglas. La segunda ejecución sin cambios devuelve las mismas condiciones detectadas, pero `AlertasGeneradas = 0` y `AlertasOmitidas` igual al número de candidatas, porque ya están abiertas. Esto es el comportamiento esperado de la idempotencia.

`AnimalesAnalizados` cuenta los animales recorridos (todos o el indicado). Si se pide un `AnimalId` que no existe se lanza `RecursoNoEncontradoException` (404). Un `AnimalId` ≤ 0 lo rechaza la validación del DTO (400) antes de entrar al servicio.

### D4. Dieta: regla por tipo y grupo, cantidades por peso, siempre `Propuesta`

`GenerarAsync` localiza el animal con su especie. Si no existe → 404. Si la especie ya tiene una `Dieta` con `Estado = "Propuesta"` y `Origen = "IA simulada"` → `ReglaNegocioException` (409), sin escribir. Si no, elige alimentos del catálogo por `TipoDieta` y `Grupo`, con esta preferencia (nombres exactos del catálogo actual; si falta uno se omiten los que no existan):

| TipoDieta | Grupo | Alimentos preferidos (en orden) |
| --- | --- | --- |
| Carnivoro | Mamifero | Carne de res, Hígado de pollo, Pollo entero |
| Carnivoro | Ave | Pollo entero, Roedores |
| Carnivoro | Pez | Pienso para peces, Invertebrados varios |
| Carnivoro | Reptil / Anfibio | Invertebrados varios, Pollo entero |
| Herbivoro | Mamifero | Heno de alfalfa, Ramas de acacia, Zanahoria, Verduras de hoja |
| Herbivoro | Reptil | Verduras de hoja, Fruta variada, Heno de alfalfa |
| Herbivoro | Otros | Heno de alfalfa, Verduras de hoja, Fruta variada |
| Omnivoro | Ave | Pienso para flamencos, Invertebrados varios, Verduras de hoja |
| Omnivoro | Pez | Pienso para peces, Invertebrados varios |
| Omnivoro | Otros | Fruta variada, Verduras de hoja, Invertebrados varios |

La ración diaria total se calcula con `Animal.PesoKg × factor`, con factores fijos por grupo y tipo: Mamifero carnívoro 0,020; Mamifero herbívoro 0,012; Mamifero omnívoro 0,015; Ave 0,150; Reptil 0,008; Anfibio 0,350; Pez 0,050. Si `PesoKg` no es positivo → 409 con mensaje explicativo. El total se reparte entre los alimentos elegidos: 2 alimentos 60/40; 3 alimentos 50/30/20; 4 alimentos 40/25/20/15. Cada cantidad se redondea a 3 decimales y tiene un mínimo de 0,001 kg. La frecuencia es `Diario` para los dos primeros y `3 veces por semana` para el tercero y el cuarto.

La dieta se crea con `Estado = "Propuesta"`, `Origen = "IA simulada"`, `ValidadaPor = null` y `Nombre = "Propuesta IA: {NombreComun}"` (truncado a 100 caracteres). **Nunca** se marca `Validada` ni se crea un `RegistroAlimentacion`. La respuesta incluye un `Motivo` explicativo, por ejemplo: `Especie Herbivoro del grupo Mamifero. Ración diaria estimada en 12,960 kg (1,2 % del peso de 1080,00 kg), repartida entre 4 alimentos. Queda en estado Propuesta y requiere validación veterinaria; no se aplica automáticamente.`

Si no se encuentra ningún alimento compatible → `ReglaNegocioException` (409). Alternativa descartada: generar una dieta vacía; no sería útil ni honesta.

### D5. Contratos exactos (records sealed en `Contracts/`)

`Contracts/Alertas/AnalizarAlertasDtos.cs`:

```csharp
using System.ComponentModel.DataAnnotations;

namespace ZooLogic.Api.Contracts.Alertas;

/// <summary>Petición de análisis; sin AnimalId analiza todo el censo.</summary>
public sealed record AnalizarAlertasRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "El identificador del animal debe ser mayor que cero.")]
    public int? AnimalId { get; init; }
}

/// <summary>Resultado del análisis de alertas con IA simulada.</summary>
public sealed record AnalisisAlertasResponse(
    int AnimalesAnalizados,
    int AlertasGeneradas,
    int AlertasOmitidas,
    IReadOnlyList<AlertaResponse> Alertas);
```

`Contracts/Alimentacion/GenerarDietaDtos.cs`:

```csharp
using System.ComponentModel.DataAnnotations;

namespace ZooLogic.Api.Contracts.Alimentacion;

/// <summary>Petición para generar una propuesta de dieta para un animal.</summary>
public sealed record GenerarDietaRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "El identificador del animal debe ser mayor que cero.")]
    public required int AnimalId { get; init; }
}

/// <summary>Propuesta generada y explicación de la regla aplicada.</summary>
public sealed record DietaGeneradaResponse(
    DietaResponse Dieta,
    string Motivo);
```

`DietaResponse` y `AlertaResponse` ya existen y no se modifican. La validación usa los atributos y `AddValidation()`; los errores salen como `ValidationProblemDetails` (400) y las reglas de negocio como `ProblemDetails` (404/409) gracias a `ApiExceptionHandler`.

### D6. Endpoints y ubicación

- `POST /api/alertas/analizar` en `VeterinariaEndpoints`, junto al resto de alertas, con tag `Veterinaria`. Devuelve `200 OK` con `AnalisisAlertasResponse`. Body de ejemplo: `{}` para todo el censo o `{ "animalId": 12 }` para uno.
- `POST /api/dietas/generar` en `AlimentacionEndpoints`, con tag `Alimentacion`. Devuelve `201 Created` con `DietaGeneradaResponse` y `Location: /api/dietas/{id}`; el recurso creado es la dieta en estado `Propuesta`.

Ambos endpoints usan `Results<...>` tipados, `WithName`, `WithSummary`, `WithDescription`, `Produces` y `ProducesValidationProblem`, como el resto del proyecto. No se añade ningún `MapDelete`.

### D7. Frontend: estado local de la petición y resultado en la misma pantalla

`core/api/zoo-api.ts` añade solo dos constructores de URL: `analizarAlertas()` → `/api/alertas/analizar` y `generarDieta()` → `/api/dietas/generar`. `core/models/zoo.model.ts` añade `AnalizarAlertas`, `ResultadoAnalisisAlertas`, `GenerarDieta` y `DietaGenerada` (con `dieta: Dieta` y `motivo: string`).

- **Panel**: se inyecta `HttpClient` y se añaden `signal`s `analizando`, `resultadoAnalisis` y `errorAnalisis`. El método `analizarAlertas()` usa `firstValueFrom(this.http.post<ResultadoAnalisisAlertas>(...))` dentro de `try/catch`; al terminar llama a `alertas.reload()` y `resumen.reload()`. El botón «Analizar alertas» se coloca junto a «Actualizar», se deshabilita con `analizando()` y usa `aria-busy`. El resultado se muestra en una tarjeta `tarjeta-per` con el número de analizados, generadas y omitidas, y la lista de alertas generadas reutilizando `EstadoEtiqueta` y las clases de gravedad. Si no hay alertas nuevas, se muestra un estado vacío. El error se muestra con `role="alert"` y botón de reintento.
- **Ficha**: se inyecta `HttpClient` y se añaden `generandoDieta`, `dietaGenerada` y `errorDieta`. El botón «Generar propuesta de dieta (IA simulada)» se añade a las acciones de la cabecera y usa el `animalId()` ya existente (no se crea ningún `input()` nuevo). Al responder, se muestra una sección `tarjeta-per` con nombre, estado `Propuesta`, origen `IA simulada`, tabla de líneas (alimento, cantidad, frecuencia, kcal), total de kcal y el `motivo`, más la nota «Pendiente de validación veterinaria; no se aplica automáticamente». Carga con esqueleto y error con reintento. No se navega a otra ruta ni se toca `app.routes.ts`; se puede enlazar a `/alimentacion?estado=Propuesta` con `routerLink` existente.

Ambos usan `textoError` para traducir errores y las clases de la zona del personal. No se añaden librerías ni se usan APIs de Angular no presentes en el proyecto.

### D8. Determinismo y explicabilidad

- Sin `Random`, sin `Guid` como dato de negocio, sin llamadas HTTP salientes y sin modelos de IA.
- El único dato variable es la hora de ejecución, usada para `Fecha` de las alertas y para calcular días transcurridos; no altera los umbrales.
- Orden fijo de animales (`Id`) y de reglas; consultas ordenadas por `Fecha` descendente y luego `Id` para desempatar.
- Umbrales y textos en constantes del servicio; los mensajes incluyen siempre los valores de entrada.
- La deduplicación se basa en `(AnimalId, Tipo, Estado = Abierta)`, no en el texto del mensaje.

### D9. Reparto de agentes

- `[backend]`: DTOs, interfaces, servicios, registro en `Program.cs`, endpoints y compilación.
- `[frontend]`: modelos, `ZooApi`, panel, ficha, estados de carga/error y compilación.
- `[seguridad]`: auditoría de las dos rutas de escritura, validación, secretos, llamadas externas, ausencia de DELETE y de SQL de escritura.
- `[revisor]`: contraste con proposal/design/specs, verificación de builds y archivado.

## Impacto en seguridad

- **Secretos**: no se leen ni escriben `.env`, claves ni cadenas de conexión. No hay nuevas variables de configuración.
- **Autenticación**: la autenticación JWT queda explícitamente fuera de alcance por decisión del usuario. No se monta `AddAuthentication` ni se añade `.RequireAuthorization()`; las dos rutas POST siguen la política actual del resto de POST (sin JWT). La zona pública no consume estas rutas.
- **Entrada**: `AnimalId` se valida con `Range`; los cuerpos mal formados devuelven 400; un animal inexistente devuelve 404; los conflictos de regla devuelven 409 como `ProblemDetails`.
- **Borrado**: no se añade ningún endpoint ni botón de borrado. `Dieta` y `AlertaSalud` solo se crean; no se eliminan.
- **Inyección y XSS**: las consultas son LINQ parametrizado por EF Core; los mensajes se muestran con interpolación de Angular, que escapa el HTML.
- **Datos ficticios**: las reglas y los mensajes se basan en la semilla; la interfaz ya advierte de que no sustituyen la valoración veterinaria y se mantiene esa nota.

## Risks / Trade-offs

- **La semilla no dispara la regla de peso**: los dos pesos sembrados por animal varían como máximo un 2 %. Para demostrarla hay que crear una segunda consulta con menos peso mediante `POST /api/consultas` (dato creíble, sin SQL). Mitigación: las reglas de estado, consumo, temperatura y tratamiento sí generan alertas con la semilla; se documenta la prueba manual.
- **El análisis persiste alertas**: un clic cambia datos. Mitigación: deduplicación por tipo y animal; la segunda ejecución no crea duplicados. Es coherente con el modelo `AlertaSalud` y con el panel.
- **Propuesta por especie, no por animal**: dos animales de la misma especie comparten propuesta; el segundo recibe 409. Mitigación: mensaje claro que invita a validar o descartar la pendiente; el modelo `Dieta` ya es por especie.
- **Rutas POST sin JWT por decisión de alcance**: las rutas quedan abiertas como el resto de POST, tal como ha decidido el usuario. Mitigación: auditoría `[seguridad]` de validación, entradas, secretos, llamadas externas y ausencia de borrado; no se propone montar autenticación.
- **Rangos de temperatura simplificados**: son reglas de demostración, no referencia veterinaria. Mitigación: nota visible y mensajes que muestran el rango usado.

## Migration Plan

No hay migración de esquema ni de datos. Se despliega el backend y después el frontend en la misma rama `feat/ia-simulada`. Si se revierte, las alertas y dietas creadas durante las pruebas permanecen (no se borran por diseño); son datos ficticios y coherentes. No hay ventana de mantenimiento.
