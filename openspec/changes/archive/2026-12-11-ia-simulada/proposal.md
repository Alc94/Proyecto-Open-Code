# Proposal

## Why

La API ya modela alertas de salud y dietas, y la semilla incluye ejemplos «IA simulada», pero el personal no puede ejecutar esas reglas desde la web: solo nacen en los datos de demostración. Sin este cambio, la IA simulada no es demostrable.

## What Changes

- Nuevo `POST /api/alertas/analizar`: analiza animales, consultas, tratamientos y alimentación con reglas locales deterministas y crea alertas con `Origen = "IA simulada"`. Devuelve el motivo y no duplica alertas abiertas del mismo tipo y animal.
- Nuevo `POST /api/dietas/generar`: recibe un animal y genera una dieta `Propuesta` para su especie según `TipoDieta` y `Grupo`, con alimentos del catálogo. `Origen = "IA simulada"`; nunca la valida ni la aplica.
- Servicios de reglas con nombres en español, umbrales fijos y mensajes explicativos.
- Panel: botón «Analizar alertas» con resultado, carga y error en la misma pantalla.
- Ficha: botón «Generar propuesta de dieta (IA simulada)» con la propuesta visible y sus estados.
- Sin dependencias nuevas, llamadas externas ni cambios de esquema.

**Fuera del alcance**: login/JWT (descartado por decisión del usuario), validar o aplicar dietas, cambiar alertas desde el análisis, editar o borrar, asistente conversacional, modelos de IA reales, rutas nuevas y migraciones.

## Capabilities

### New Capabilities

- `alertas`: análisis determinista de datos existentes para generar alertas de salud explicables.
- `dietas`: generación de propuestas de dieta por reglas para la especie de un animal.

### Modified Capabilities

- Ninguna.

## Impact

- Backend: `Contracts`, `Services`, `Endpoints/VeterinariaEndpoints.cs`, `Endpoints/AlimentacionEndpoints.cs` y `Program.cs`. Sin migración.
- Frontend: `core/models`, `core/api`, `features/panel/` y `features/animal-detalle/`.
- Seguridad: la autenticación JWT queda explícitamente fuera de alcance por decisión del usuario; las dos rutas POST siguen la política actual del resto de POST (sin JWT). Se auditan validación, secretos, llamadas externas y ausencia de borrado.
