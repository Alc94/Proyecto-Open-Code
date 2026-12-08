# animales Specification

## Purpose

Permite al personal mantener al día el censo del zoológico: dar de alta ejemplares nuevos y corregir los datos de los existentes desde la interfaz web, sin posibilidad de eliminarlos.

## Requirements

### Requirement: Alta de un animal desde la web

El sistema SHALL ofrecer un formulario de alta con nombre, especie, sexo, fecha de nacimiento, peso, recinto, estado inicial y fotografía opcional, y SHALL crear el animal en la especie elegida devolviendo su ficha.

#### Scenario: Alta correcta

- **WHEN** el usuario envía el formulario de alta con todos los datos válidos
- **THEN** el sistema crea el animal y muestra su ficha con un aviso de éxito

#### Scenario: Especie inexistente

- **WHEN** el usuario envía el alta con una especie que ya no existe en el catálogo
- **THEN** el sistema muestra el error asociado al campo de especie y conserva los datos escritos

#### Scenario: Fecha de nacimiento futura

- **WHEN** el usuario envía una fecha de nacimiento posterior a hoy
- **THEN** el sistema muestra el error del campo de fecha y no crea el animal

### Requirement: Edición completa de un animal existente

El sistema SHALL permitir modificar nombre, sexo, fecha de nacimiento, peso, recinto, estado y fotografía de un animal existente, enviando siempre el conjunto completo de datos; no SHALL existir actualización parcial.

#### Scenario: Formulario precargado

- **WHEN** el usuario abre la edición de un animal
- **THEN** el formulario aparece con los datos actuales del animal ya cargados

#### Scenario: Guardado correcto

- **WHEN** el usuario guarda cambios válidos
- **THEN** la ficha refleja los nuevos datos y el sistema muestra un aviso de éxito

#### Scenario: Animal inexistente

- **WHEN** el usuario abre o guarda la edición de un animal que no existe
- **THEN** el sistema muestra un aviso de que el animal no se encontró y ofrece volver al listado

### Requirement: La especie no cambia en la edición

En la edición, la especie SHALL mostrarse como dato de solo lectura y el sistema SHALL conservar la especie original del animal, sin aceptar un cambio de especie.

#### Scenario: Especie bloqueada en el formulario

- **WHEN** el usuario abre la edición de un animal
- **THEN** la especie se muestra como dato informativo no editable y el selector de especies no aparece

#### Scenario: La especie se conserva al guardar

- **WHEN** se guarda una edición válida
- **THEN** el animal sigue perteneciendo a la misma especie que antes de la edición

### Requirement: El estado EnTratamiento es derivado y no se fija a mano

El estado `EnTratamiento` SHALL proceder de un tratamiento activo y no SHALL poder elegirse manualmente en el formulario.

#### Scenario: Animal con tratamiento activo

- **WHEN** el usuario edita un animal que tiene un tratamiento activo
- **THEN** el estado `EnTratamiento` se muestra como dato de solo lectura y se conserva al guardar

#### Scenario: Intento de fijar EnTratamiento sin tratamiento

- **WHEN** se intenta guardar el estado `EnTratamiento` en un animal sin tratamiento activo
- **THEN** el sistema rechaza la operación con un mensaje de conflicto y el formulario lo muestra sin perder los datos

#### Scenario: Paso a Activo con tratamiento activo

- **WHEN** se intenta guardar el estado `Activo` en un animal con tratamiento activo
- **THEN** el sistema rechaza la operación con un mensaje de conflicto y el formulario lo muestra

### Requirement: El formulario muestra los errores del servidor

El sistema SHALL traducir los errores de la API a mensajes visibles: los errores de validación por campo SHALL aparecer junto al campo correspondiente y los conflictos SHALL mostrarse como aviso general.

#### Scenario: Error de validación por campo

- **WHEN** la API responde 400 con errores asociados a campos
- **THEN** cada mensaje aparece junto a su campo, el campo se marca como inválido para lectores de pantalla y los datos escritos se conservan

#### Scenario: Conflicto de regla de negocio

- **WHEN** la API responde 409
- **THEN** el formulario muestra el mensaje de conflicto devuelto y permite corregir y reintentar

### Requirement: Aviso de éxito y navegación tras guardar

Tras un alta o una edición correcta, el sistema SHALL navegar a la ficha del animal y SHALL mostrar allí un aviso de éxito que no se repita al recargar.

#### Scenario: Navegación tras el alta

- **WHEN** el alta termina correctamente
- **THEN** el sistema abre la ficha del animal recién creado con el aviso de éxito visible

#### Scenario: Navegación tras la edición

- **WHEN** la edición termina correctamente
- **THEN** el sistema abre la ficha del animal editado con el aviso de éxito visible

### Requirement: Los animales nunca se eliminan

El sistema no SHALL ofrecer ninguna acción de borrado de animales en el listado, la ficha ni los formularios, y no SHALL existir ningún endpoint de borrado de animales.

#### Scenario: Sin acción de borrado en la interfaz

- **WHEN** el usuario recorre el listado, la ficha y los formularios de animal
- **THEN** no encuentra ningún control para eliminar un animal

#### Scenario: Sin endpoint de borrado

- **WHEN** se revisa la superficie HTTP de animales
- **THEN** no existe ninguna ruta de borrado de animales

### Requirement: Formulario accesible y validado antes de enviar

El formulario SHALL asociar cada campo con su etiqueta, marcar los campos obligatorios, anunciar los errores y bloquear el envío mientras haya datos inválidos.

#### Scenario: Envío con campos obligatorios vacíos

- **WHEN** el usuario intenta guardar sin completar un campo obligatorio
- **THEN** el formulario no se envía, marca el campo y anuncia el error de forma accesible

#### Scenario: Guardado en curso

- **WHEN** el usuario pulsa guardar y la petición está en curso
- **THEN** el botón queda deshabilitado e indica que se está guardando, evitando envíos duplicados
