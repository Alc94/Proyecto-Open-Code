# dietas Specification

## Purpose

Permite generar propuestas de dieta explicables para la especie de un animal mediante reglas locales, de forma que el personal reciba una sugerencia que después debe validar.

## Requirements

### Requirement: Generación de una propuesta por reglas

El sistema SHALL ofrecer `POST /api/dietas/generar` con un `animalId`. SHALL localizar el animal y su especie, SHALL crear una dieta en estado `Propuesta`, `Origen = "IA simulada"` y `ValidadaPor = null`, y SHALL componer sus líneas con alimentos del catálogo según `TipoDieta` y `Grupo`.

#### Scenario: Animal herbívoro

- **WHEN** se genera la dieta de un animal cuya especie es herbívora
- **THEN** la propuesta usa alimentos de forraje y vegetales, con cantidades proporcionales al peso del animal y una explicación de la regla aplicada

#### Scenario: Animal carnívoro

- **WHEN** se genera la dieta de un animal cuya especie es carnívora
- **THEN** la propuesta usa alimentos de la categoría de carnes o invertebrados según el grupo, con cantidades proporcionales al peso y una explicación de la regla aplicada

#### Scenario: Animal omnívoro

- **WHEN** se genera la dieta de un animal cuya especie es omnívora
- **THEN** la propuesta combina pienso adecuado al grupo con vegetales o invertebrados, con cantidades proporcionales al peso y una explicación de la regla aplicada

#### Scenario: Respuesta con la dieta y su motivo

- **WHEN** la generación termina correctamente
- **THEN** el sistema devuelve la dieta creada con sus líneas, las kcal diarias estimadas y un texto que explica por qué se eligieron esos alimentos

### Requirement: La propuesta nunca se valida ni se aplica

La dieta generada SHALL permanecer en estado `Propuesta`. El sistema no SHALL asignar `ValidadaPor`, no SHALL marcarla como `Validada` y no SHALL aplicarla a la alimentación del animal.

#### Scenario: Estado siempre Propuesta

- **WHEN** se consulta la dieta recién generada
- **THEN** su estado es `Propuesta`, su origen es `IA simulada` y `ValidadaPor` es nulo

#### Scenario: Sin aplicación automática

- **WHEN** se genera una propuesta de dieta
- **THEN** no se crea ningún registro de alimentación ni se modifica la dieta validada de la especie

### Requirement: Una sola propuesta pendiente por especie

El sistema no SHALL crear una nueva propuesta de IA simulada si la especie del animal ya tiene una dieta en estado `Propuesta` con ese origen. En ese caso SHALL responder `409` con un mensaje que indique que debe validarse o descartarse la existente.

#### Scenario: Propuesta pendiente existente

- **WHEN** la especie ya tiene una propuesta de IA simulada en estado `Propuesta`
- **THEN** el sistema responde `409` y no escribe una segunda dieta

### Requirement: Errores de entrada de la generación

El sistema SHALL rechazar un `animalId` no positivo con `400`, SHALL responder `404` si el animal no existe y SHALL responder `409` si no hay alimentos compatibles para la especie.

#### Scenario: Identificador inválido

- **WHEN** llega un `animalId` menor o igual que cero
- **THEN** el sistema responde `400` con el error asociado al campo `animalId`

#### Scenario: Animal inexistente

- **WHEN** llega un `animalId` positivo que no existe
- **THEN** el sistema responde `404` y no crea ninguna dieta

#### Scenario: Sin alimentos compatibles

- **WHEN** el catálogo no contiene alimentos adecuados para el tipo de dieta y grupo de la especie
- **THEN** el sistema responde `409` con un mensaje explicativo y no crea ninguna dieta

### Requirement: La ficha muestra la propuesta en la misma pantalla

La ficha del animal SHALL ofrecer el botón «Generar propuesta de dieta (IA simulada)» y SHALL mostrar la propuesta generada sin abandonar la pantalla, con estados de carga, error y reintento.

#### Scenario: Generación correcta desde la ficha

- **WHEN** el usuario pulsa el botón y la API responde correctamente
- **THEN** el botón indica que está generando y la ficha muestra el nombre, el estado `Propuesta`, las líneas, las kcal y la explicación

#### Scenario: Error de red

- **WHEN** la petición falla
- **THEN** la ficha muestra un mensaje de error y permite reintentar sin perder los datos del animal
