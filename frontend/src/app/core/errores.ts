import { HttpErrorResponse } from '@angular/common/http';
import { textoError } from './formato';

/** Errores de validación ya normalizados a camelCase y listos para el formulario. */
export type ErroresCampo = Record<string, string>;

function normalizarClave(clave: string): string {
  if (!clave) {
    return clave;
  }

  return clave.charAt(0).toLowerCase() + clave.slice(1);
}

function leerCuerpo(error: HttpErrorResponse): unknown {
  const cuerpo = error.error;

  if (typeof cuerpo !== 'string') {
    return cuerpo;
  }

  const texto = cuerpo.trim();
  if (!texto.startsWith('{')) {
    return null;
  }

  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return null;
  }
}

function mensajeDe(valor: unknown): string {
  if (Array.isArray(valor)) {
    return valor
      .filter((item): item is string => typeof item === 'string' && item.trim() !== '')
      .join(' ');
  }

  return typeof valor === 'string' ? valor.trim() : '';
}

/**
 * Extrae de un 400 (`ValidationProblemDetails`) los mensajes por campo.
 * Las claves llegan en PascalCase; se normalizan a camelCase y se aceptan ambas.
 */
export function erroresPorCampo(error: unknown): ErroresCampo {
  if (!(error instanceof HttpErrorResponse)) {
    return {};
  }

  const cuerpo = leerCuerpo(error);
  if (!cuerpo || typeof cuerpo !== 'object') {
    return {};
  }

  const errores = (cuerpo as Record<string, unknown>)['errors'];
  if (!errores || typeof errores !== 'object') {
    return {};
  }

  const resultado: ErroresCampo = {};

  for (const [clave, valor] of Object.entries(errores)) {
    const mensaje = mensajeDe(valor);
    if (!mensaje) {
      continue;
    }

    const campo = normalizarClave(clave);
    resultado[campo] = resultado[campo] ? `${resultado[campo]} ${mensaje}` : mensaje;
  }

  return resultado;
}

/**
 * Devuelve el mensaje general de un conflicto o de un error sin campos.
 * El 409 llega como JSON con `detail` y `title`; también se acepta ProblemDetails.
 */
export function mensajeConflicto(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'No se pudo guardar el animal. Inténtalo de nuevo.';
  }

  const cuerpo = leerCuerpo(error);
  if (cuerpo && typeof cuerpo === 'object') {
    const datos = cuerpo as Record<string, unknown>;
    const detalle = datos['detail'];
    if (typeof detalle === 'string' && detalle.trim() !== '') {
      return detalle.trim();
    }

    const titulo = datos['title'];
    if (typeof titulo === 'string' && titulo.trim() !== '') {
      return titulo.trim();
    }
  }

  if (error.status === 409) {
    return 'La operación entra en conflicto con una regla del zoológico.';
  }

  if (error.status === 404) {
    return 'No encontramos el animal que intentas modificar.';
  }

  if (error.status === 400) {
    return 'La petición contiene datos no válidos. Revisa el formulario.';
  }

  return textoError(error, 'No se pudo guardar el animal.');
}
