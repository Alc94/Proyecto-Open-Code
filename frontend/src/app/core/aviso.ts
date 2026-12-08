import { signal } from '@angular/core';

const mensajeInterno = signal<string | null>(null);

/**
 * Aviso breve en memoria para confirmar un alta o una edición.
 * La ficha lo consume una sola vez; al recargar no se repite.
 */
export const aviso = {
  mensaje: mensajeInterno.asReadonly(),
  mostrar(texto: string): void {
    mensajeInterno.set(texto);
  },
  consumir(): string | null {
    const mensaje = mensajeInterno();
    if (mensaje === null) {
      return null;
    }

    mensajeInterno.set(null);
    return mensaje;
  },
};
