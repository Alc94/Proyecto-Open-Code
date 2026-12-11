# alertas Specification

## Purpose

Permite al personal ejecutar reglas locales de IA simulada sobre los datos del zoo y obtener alertas de salud nuevas, explicables y accionables, sin llamadas a modelos externos.

## Requirements

### Requirement: Análisis determinista del censo

El sistema SHALL ofrecer `POST /api/alertas/analizar` para analizar animales, consultas, tratamientos y registros de alimentación existentes. Cada análisis SHALL producir las mismas alertas para los mismos datos, SHALL marcar `Origen = "IA simulada"` y no SHALL llamar a servicios externos ni usar modelos de IA.

#### Scenario: Análisis de todo el censo

- **WHEN** el usuario lanza el análisis sin indicar animal
- **THEN** el sistema analiza todos los animales y devuelve cuántos analizó, cuántas alertas generó y la lista de alertas con su motivo

#### Scenario: Análisis de un solo animal

- **WHEN** el usuario lanza el análisis con un `animalId` válido
- **THEN** el sistema analiza solo ese animal y devuelve su resultado

#### Scenario: Datos insuficientes

- **WHEN** un animal no tiene consultas o registros suficientes para una regla
- **THEN** esa regla no genera alerta para el animal y el análisis continúa con las demás

#### Scenario: Resultado repetible

- **WHEN** se repite el análisis sin cambios en los datos
- **THEN** las condiciones detectadas y sus motivos son los mismos que en la primera pasada, sin aleatoriedad ni dependencia del orden de lectura

### Requirement: Reglas de alerta explicables

El sistema SHALL aplicar reglas fijas de estado, peso, consumo, temperatura y tratamiento. El mensaje de cada alerta SHALL incluir los valores y el umbral que justifican la decisión, para que el personal pueda explicarla.

#### Scenario: Estado que requiere seguimiento

- **WHEN** un animal está en estado `EnObservacion` o `Cuarentena`
- **THEN** el sistema genera una alerta de tipo `Estado` con el estado actual y la gravedad correspondiente

#### Scenario: Pérdida de peso

- **WHEN** las dos últimas consultas de un animal muestran una pérdida de peso igual o superior al 5 %
- **THEN** el sistema genera una alerta de tipo `Peso` con ambos pesos, el porcentaje de variación y la gravedad correspondiente

#### Scenario: Consumo bajo

- **WHEN** la media de consumo de los dos últimos registros de alimentación es inferior al 80 %
- **THEN** el sistema genera una alerta de tipo `Consumo` con la media, el número de registros y la gravedad correspondiente

#### Scenario: Temperatura fuera de rango

- **WHEN** la última consulta de un animal registra una temperatura fuera del rango de referencia de su grupo
- **THEN** el sistema genera una alerta de tipo `Temperatura` con la temperatura, el rango esperado y la gravedad correspondiente

#### Scenario: Tratamiento prolongado sin seguimiento

- **WHEN** un animal tiene un tratamiento activo iniciado hace 20 días o más y ninguna consulta en los últimos 7 días
- **THEN** el sistema genera una alerta de tipo `Tratamiento` con la fecha de inicio y los días transcurridos

#### Scenario: Sin hallazgos

- **WHEN** ningún animal cumple las condiciones de las reglas
- **THEN** el sistema devuelve cero alertas generadas y no escribe ningún registro

### Requirement: Sin duplicados de alertas abiertas

El sistema no SHALL crear una alerta nueva si el mismo animal ya tiene una alerta `Abierta` del mismo tipo. SHALL contabilizar esas coincidencias como omitidas y SHALL devolverlas en el resultado.

#### Scenario: Alerta abierta del mismo tipo

- **WHEN** el análisis detecta una condición que ya tiene una alerta abierta del mismo tipo para el animal
- **THEN** no crea otra alerta, la cuenta como omitida y mantiene la existente

#### Scenario: Alerta cerrada del mismo tipo

- **WHEN** la alerta del mismo tipo está `Revisada` o `Cerrada`
- **THEN** el sistema puede generar una nueva alerta `Abierta` si la condición persiste

### Requirement: Errores de entrada del análisis

El sistema SHALL rechazar un `animalId` no positivo con un error de validación `400` y SHALL responder `404` si el animal indicado no existe.

#### Scenario: Identificador inválido

- **WHEN** llega un `animalId` menor o igual que cero
- **THEN** el sistema responde `400` con el error asociado al campo `animalId`

#### Scenario: Animal inexistente

- **WHEN** llega un `animalId` positivo que no existe
- **THEN** el sistema responde `404` y no analiza ningún dato

### Requirement: El panel muestra el resultado en la misma pantalla

El panel del personal SHALL ofrecer el botón «Analizar alertas» y SHALL mostrar el número de alertas generadas y su detalle sin abandonar la pantalla, con estados de carga, error y reintento.

#### Scenario: Análisis correcto desde el panel

- **WHEN** el usuario pulsa «Analizar alertas» y la API responde correctamente
- **THEN** el botón indica que está analizando, se muestra el resultado y se refrescan las alertas abiertas

#### Scenario: Error de red

- **WHEN** la petición falla
- **THEN** el panel muestra un mensaje de error y permite reintentar sin perder el resto de la pantalla
