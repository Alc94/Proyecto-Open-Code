# Auditoria de seguridad - cambio OpenSpec `ia-simulada`

**Fecha:** 11/12/2026 · **Rama:** `feat/ia-simulada` · Auditoria de solo lectura (sin modificar archivos)

**Alcance:** `git diff` de backend/frontend, archivos nuevos (`ReglasAlertasService`, `ReglasDietaService`, DTOs `Contracts/Alertas` y `Contracts/Alimentacion`), los dos `POST` de IA simulada y los botones nuevos de panel y ficha.

| Gravedad | Hallazgo | Evidencia | Recomendacion |
|---|---|---|---|
| Critico | Ninguno | - | - |
| Alto | Ninguno | - | - |
| Medio | Los dos POST escriben en BD sin autenticacion (decision de producto) y sin limite de peticiones | `VeterinariaEndpoints.cs:234`, `AlimentacionEndpoints.cs:134` | Limitacion de tasa y registrar la excepcion en spec/AGENTS.md seccion 5 |
| Medio | Comprobacion previa + insercion sin transaccion ni indice unico: dos peticiones simultaneas pueden duplicar propuestas o alertas | `ReglasDietaService.cs:34-47,97`; `ReglasAlertasService.cs:81-115`; `ZooDbContext.cs:90-105` | Indice unico parcial o transaccion |
| Bajo | Texto de estado ocupado a ~2,3:1 por `disabled:opacity-50` | `styles.css:160`, `panel.html:19`, `animal-detalle.html:91` | Usar `opacity-70` o anunciar por `aria-live` |
| Bajo | Dos `boton-primario` consecutivos en la cabecera de la ficha | `animal-detalle.html:85,93` | «Editar datos» como secundario |
| Info | 400/404/409 correctos; el 500 no expone detalle interno | `AnalizarAlertasDtos.cs:9`, `GenerarDietaDtos.cs:9`, `ReglasAlertasService.cs:70`, `ReglasDietaService.cs:42,49,62`, `ApiExceptionHandler.cs:38-53` | - |
| Info | Sin secretos ni contrasenas: `appsettings*.json` solo Logging, archivo de variables de entorno ignorado (`.gitignore:2`), cadena solo por entorno | `Program.cs:17-18` | - |
| Info | Cero clientes salientes o librerias de IA y cero `MapDelete`/`DeleteAsync`/`Remove(` | grep sobre `backend/src` | - |
| Info | Sin `innerHTML`/`bypassSecurityTrust`; interpolacion Angular y LINQ parametrizado | `frontend/src` | - |
| Info | CORS solo en desarrollo; sin dependencias ni rutas nuevas (diff vacio en `package.json`, `app.routes.ts`, `.csproj`) | `Program.cs:35-40,83-86` | - |
| Info | Contraste: primario 6,54:1, hover 8,07:1, foco 5,77:1; sin DELETE de animales | `styles.css:159-160,133-136` | - |

**Veredicto:** apto con observaciones - no hay hallazgos criticos ni altos; conviene limitar la tasa de las dos rutas y cerrar la carrera de duplicados.
