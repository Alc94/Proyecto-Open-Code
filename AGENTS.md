# Zoo-Logic IA

## 1. Descripcion y objetivos

Plataforma web de gestion de zoologicos. Modulos: **animales, veterinaria y alimentacion**, con una zona publica informativa y una zona del personal.

Objetivos de la version 2 (desarrollo multiagente con OpenSpec):
- Gestion completa de animales desde la web: crear y modificar, **nunca borrar**.
- Interfaz mas interactiva y colorida.
- Acceso del personal veterinario mediante usuario y contrasena (login simple con JWT).
- IA simulada de alertas y dietas, basada en reglas locales (ver seccion 6).

## 2. Arquitectura y tecnologias

Monorepo con un solo despliegue: la API sirve el frontend compilado desde `wwwroot`.

- Backend: ASP.NET Core 10 (minimal APIs) + EF Core + Npgsql.
- Base de datos: PostgreSQL 17 (Docker en local, puerto 5433).
- Frontend: Angular 21 + Tailwind CSS 4.
- Despliegue: Docker multietapa en Render (`Dockerfile`, `render.yaml`). URL: https://zoo-logic-api.onrender.com
- Agentes: OpenCode. Especificaciones: OpenSpec (`openspec/`).

## 3. Estructura de directorios

```
backend/src/ZooLogic.Api/   API: Program.cs, Endpoints/, Services/, Contracts/ (DTOs), Data/ (DbContext y migraciones), Models/, Middleware/, Validation/
frontend/                   Angular + Tailwind
.opencode/agents/           Agentes: orquestador, arquitecto, backend, frontend, datos, seguridad, revisor
.opencode/skills/           Skills propias (zoo-*), externas y de OpenSpec (openspec-*)
openspec/                   specs/ (especificaciones vigentes), changes/ (cambios activos y archive/), config.yaml
docs/capturas/              Capturas de funcionamiento, una subcarpeta por agente
docker-compose.yml          PostgreSQL local de desarrollo
```

## 4. Normas de programacion

- Idioma: interfaz, comentarios y commits en espanol. Nombres de dominio en espanol sin tildes (`Animal`, `Especie`, `PesoKg`).
- DTOs como `public sealed record` en `Contracts/`. Validacion con atributos y `AddValidation()`; errores como ProblemDetails.
- Cambios de esquema siempre en migraciones de EF Core.
- Antes de usar una API de Angular, .NET o EF Core, consulta Context7.
- Para inspeccionar la base de datos usa el MCP `postgres` (solo lectura).
- La API expone `GET /health` y lee el puerto de `PORT`.
- Cada cambio termina con compilacion correcta (`dotnet build`, `npm run build`).
- Git: una rama por funcionalidad (`feat/...`) salida de `v2` y fusionada en `v2`. Commits en espanol. `git push` siempre requiere confirmacion del usuario.

## 5. Criterios de diseno y seguridad

Seguridad:
- Nunca leas, escribas ni muestres secretos (`.env`, claves API, contrasenas, clave de firma JWT). Usa solo `.env.example`.
- La cadena de conexion llega por `ConnectionStrings__Default`; nunca en `appsettings*.json`.
- **No puede existir ningun endpoint DELETE de animales.**
- Las rutas de escritura exigen JWT valido; la zona publica sigue abierta.
- Contrasenas siempre con hash, nunca en texto plano. Solo modelos de IA gratuitos.
- Ningun agente ejecuta SQL de escritura (INSERT, UPDATE, DELETE, DROP, TRUNCATE) por terminal ni por scripts. La base de datos solo cambia mediante los endpoints de la API y las migraciones de EF Core. Si una prueba crea datos, se dejan en la base con valores creibles y se informa en el informe.

Diseno:
- Interfaz en espanol, colorida e interactiva, con Tailwind. Misma identidad visual en toda la app.
- Accesible: contraste suficiente y formularios con etiquetas y mensajes de error claros.

## 6. Instrucciones generales para agentes

Flujo obligatorio para toda funcionalidad nueva, con OpenSpec: **explorar, proponer, implementar, verificar, archivar** (skills `openspec-explore`, `openspec-propose`, `openspec-apply-change`, `openspec-archive-change`). Nadie programa sin una propuesta y unas tareas en `openspec/changes/`.

Reparto de agentes:
- `orquestador` (primario): recibe el encargo, reparte y resume. No programa.
- `arquitecto`: explora y redacta proposal, design y tasks.
- `backend` y `frontend`: implementan solo las tareas que llevan su prefijo.
- `datos`: consulta documentacion y base de datos. No edita.
- `seguridad` y `revisor`: auditan. No editan. El revisor archiva el cambio.

Cada subagente recibe un encargo autocontenido y devuelve un informe corto. Si hay un cambio de OpenSpec activo, es la fuente de verdad: si el codigo la contradice, se actualiza la especificacion primero.

IA simulada: solo se construye dentro del cambio `ia-simulada` (rama `feat/ia-simulada`). `POST /api/alertas/analizar` aplica reglas locales deterministas de estado, peso, consumo, temperatura y tratamiento, y crea alertas con `Origen = "IA simulada"` sin duplicar las que ya estan abiertas del mismo animal y tipo. `POST /api/dietas/generar` propone una dieta segun `TipoDieta` y `Grupo` con raciones calculadas por peso; toda propuesta nace en estado `Propuesta`, con `Origen = "IA simulada"` y `ValidadaPor = null`, y nunca se valida ni se aplica automaticamente. La web no llama a ningun modelo externo ni hay asistentes conversacionales.

Skills propias: `zoo-dominio`, `zoo-orquestador-modelos`, `zoo-despliegue`. Externas: `angular-developer`, `dotnet-webapi`, `optimizing-ef-core-queries`, `frontend-design`. Si una no esta disponible, usa Context7.

Modelos: DeepSeek y Big Pickle para programar; Gemini Flash para revisar. Si un modelo falla por limite de uso, cambia al siguiente gratuito con `/models`. Groq es respaldo manual.
