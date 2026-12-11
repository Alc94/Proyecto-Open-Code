# Proposal

## Why

La API ya permite crear (`POST /api/animales`) y actualizar (`PUT /api/animales/{id}`) animales, pero el personal no puede hacerlo desde la web: solo existen listado y ficha en modo lectura. El censo solo crece por la semilla.

## What Changes

- Dos pantallas: alta (`/animales/nuevo`) y edición (`/animales/:id/editar`), sobre un formulario reutilizable.
- Modelos de petición TypeScript y métodos de escritura en la capa API.
- Selector de especies en el alta; especie bloqueada en edición.
- `EnTratamiento` es estado derivado y de solo lectura.
- Errores del backend visibles: 400 por campo y 409 como conflicto.
- Tras guardar, aviso de éxito y navegación a la ficha.
- Accesibilidad: etiquetas, `aria-invalid` y mensajes vinculados.

**BREAKING**: cambio de contrato en el DTO de actualización: `EspecieId` deja de existir en `ActualizarAnimalRequest` y el backend conserva la especie actual del animal. Ningún cliente consume hoy la API —la única interfaz es el frontend Angular, que se adapta en este mismo cambio—, por lo que el impacto real es nulo. Las rutas y los verbos HTTP no cambian.

**Fuera del alcance**: login, JWT, token, guard, interceptor y `RequireAuthorization` (cambio posterior `autenticacion`); POST/PUT siguen sin protección. Tampoco `PATCH`, subida de fotografía (solo URL), borrado de animales (prohibido), ni edición de consultas, tratamientos, dietas o alertas.

## Capabilities

### New Capabilities

- `animales`: alta y edición del censo desde la web, con campos editables y tratamiento de errores.

### Modified Capabilities

- Ninguna: `openspec/specs/` está vacío.

## Impact

- Frontend: `core/api/`, `core/models/`, `features/animal-formulario/`, `features/animales/`, `features/animal-detalle/`, `app.routes.ts`.
- Backend: revisión de `Contracts/Animales/AnimalRequests.cs` y `Services/AnimalService.cs` para bloquear especie y `EnTratamiento` en edición. Sin endpoints nuevos.
- Seguridad: sin autenticación nueva; se verifica que no hay DELETE ni secretos.
