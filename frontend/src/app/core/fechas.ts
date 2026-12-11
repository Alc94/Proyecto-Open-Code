/** Conversión entre la fecha ISO de la API y el valor de `<input type="date">`. */

const FORMATO_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;

function dosDigitos(valor: number): string {
  return String(valor).padStart(2, '0');
}

interface PartesFecha {
  anio: number;
  mes: number;
  dia: number;
}

function leerPartes(fechaInput: string): PartesFecha | null {
  const partes = FORMATO_FECHA.exec(fechaInput.trim());
  if (!partes) {
    return null;
  }

  const anio = Number(partes[1]);
  const mes = Number(partes[2]);
  const dia = Number(partes[3]);
  const fecha = new Date(anio, mes - 1, dia);

  if (
    Number.isNaN(fecha.getTime()) ||
    fecha.getFullYear() !== anio ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) {
    return null;
  }

  return { anio, mes, dia };
}

/**
 * Convierte el ISO de la API al formato `yyyy-MM-dd` del input de fecha.
 * Se leen los componentes locales, que es el día que ve el usuario.
 */
export function aFechaInput(iso: string | null | undefined): string {
  if (!iso) {
    return '';
  }

  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) {
    return '';
  }

  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;
}

/**
 * Convierte `yyyy-MM-dd` a un ISO completo en UTC.
 * Se fija el mediodía local para que el cambio de zona horaria no mueva el día.
 * El backend hace `ToUniversalTime()` y Npgsql exige offset 0, así que se envía con `Z`.
 */
export function aIsoEnvio(fechaInput: string): string | null {
  const partes = leerPartes(fechaInput);
  if (!partes) {
    return null;
  }

  const fecha = new Date(partes.anio, partes.mes - 1, partes.dia, 12, 0, 0, 0);
  return fecha.toISOString();
}

/** Fecha local de hoy en `yyyy-MM-dd`, para el atributo `max` del input. */
export function hoyInput(): string {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${dosDigitos(hoy.getMonth() + 1)}-${dosDigitos(hoy.getDate())}`;
}

/** Indica si una fecha `yyyy-MM-dd` es posterior al día local de hoy. */
export function esFechaFutura(fechaInput: string): boolean {
  const partes = leerPartes(fechaInput);
  if (!partes) {
    return false;
  }

  const fecha = new Date(partes.anio, partes.mes - 1, partes.dia);
  const hoy = new Date();
  const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

  return fecha.getTime() > inicioHoy.getTime();
}
