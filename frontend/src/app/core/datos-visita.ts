/**
 * Datos practicos de la visita al zoologico.
 *
 * Unico punto de edicion: la zona publica consume estos valores tal cual. Los
 * datos son ficticios y creibles, pensados para la demo del proyecto.
 *
 * - `horario` guarda la version completa (la fuente de verdad).
 * - `horarioResumen` y `horarioDetalle` se reparten en la tarjeta de la portada,
 *   que solo admite una linea corta por dato.
 */
export const DATOS_VISITA = {
  horario:
    'Abierto todos los días. De abril a septiembre, de 10:00 a 20:00; de octubre a marzo, de 10:00 a 18:00. Última entrada una hora antes del cierre.',
  horarioResumen: 'Todos los días · 10:00 a 20:00 (abr-sep)',
  horarioDetalle: 'Octubre a marzo, hasta las 18:00 · última entrada una hora antes del cierre',
  direccion: 'Camino de la Dehesa, s/n, 41013 Sevilla',
  precio: '18 €',
  precioDetalle: 'Infantil (3 a 12 años), 12 € · menores de 3, gratis · descuentos para colegios y grupos',
} as const;
