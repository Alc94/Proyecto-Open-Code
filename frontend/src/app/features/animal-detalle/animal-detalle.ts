import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ZooApi } from '../../core/api/zoo-api';
import { aviso } from '../../core/aviso';
import { barraGravedad, esNoEncontrado, etiqueta, inicial, textoError } from '../../core/formato';
import {
  AnimalDetalle as FichaAnimal,
  DietaGenerada,
  GenerarDieta,
  HistorialAnimal,
  Tratamiento,
} from '../../core/models/zoo.model';
import { ErrorCarga } from '../../shared/components/error-carga/error-carga';
import { Esqueleto } from '../../shared/components/esqueleto/esqueleto';
import { EstadoEtiqueta } from '../../shared/components/estado-etiqueta/estado-etiqueta';
import { EstadoVacio } from '../../shared/components/estado-vacio/estado-vacio';
import { Icono } from '../../shared/components/icono/icono';

/** Detalle de un ProblemDetails, si la API lo envía. */
function detalleDe(error: HttpErrorResponse): string {
  const cuerpo = error.error;

  if (cuerpo && typeof cuerpo === 'object') {
    const detalle = (cuerpo as { detail?: unknown }).detail;
    if (typeof detalle === 'string') {
      return detalle.trim();
    }
  }

  return '';
}

/** Mensaje para los fallos de `POST /api/dietas/generar`, con el 409 de propuesta pendiente. */
function mensajeGeneracionDieta(error: unknown): string {
  const porDefecto = 'No se pudo generar la propuesta de dieta. Inténtalo de nuevo.';

  if (!(error instanceof HttpErrorResponse)) {
    return porDefecto;
  }

  if (error.status === 409) {
    return (
      detalleDe(error) ||
      'La especie ya tiene una propuesta de dieta pendiente. Debe validarse o descartarse antes de generar otra.'
    );
  }

  if (error.status === 404) {
    return 'No encontramos este animal al generar la propuesta de dieta.';
  }

  return detalleDe(error) || textoError(error, porDefecto);
}

@Component({
  selector: 'app-animal-detalle',
  imports: [DatePipe, DecimalPipe, RouterLink, ErrorCarga, Esqueleto, EstadoEtiqueta, EstadoVacio, Icono],
  templateUrl: './animal-detalle.html',
})
export class AnimalDetalle {
  private readonly api = inject(ZooApi);
  private readonly http = inject(HttpClient);

  /** Identificador que llega por la ruta /animales/:id. */
  readonly id = input.required<string>();

  /** Aviso de éxito pendiente; se consume una sola vez al abrir la ficha. */
  protected readonly mensajeExito = signal<string | null>(null);

  /** Estado local de la generación de dieta con IA simulada. */
  protected readonly generandoDieta = signal(false);
  protected readonly dietaGenerada = signal<DietaGenerada | null>(null);
  protected readonly errorDieta = signal('');

  constructor() {
    this.mensajeExito.set(aviso.consumir());
  }

  protected cerrarAviso(): void {
    this.mensajeExito.set(null);
  }

  protected readonly animalId = computed(() => {
    const numero = Number(this.id());
    return Number.isInteger(numero) && numero > 0 ? numero : null;
  });

  protected readonly detalle = httpResource<FichaAnimal>(() => {
    const id = this.animalId();
    return id ? this.api.animal(id) : undefined;
  });

  protected readonly historial = httpResource<HistorialAnimal>(() => {
    const id = this.animalId();
    return id ? this.api.historialAnimal(id) : undefined;
  });

  protected readonly tratamientos = httpResource<Tratamiento[]>(() => {
    const id = this.animalId();
    return id ? this.api.tratamientos({ animalId: id, activo: true }) : undefined;
  });

  protected readonly noEncontrado = computed(() => esNoEncontrado(this.detalle.error()));
  protected readonly errorDetalle = computed(() =>
    this.detalle.error()
      ? textoError(this.detalle.error(), 'No se pudo cargar la ficha del animal.')
      : '',
  );
  protected readonly errorHistorial = computed(() =>
    this.historial.error()
      ? textoError(this.historial.error(), 'No se pudo cargar el historial del animal.')
      : '',
  );
  protected readonly errorTratamientos = computed(() =>
    this.tratamientos.error()
      ? textoError(this.tratamientos.error(), 'No se pudieron cargar los tratamientos.')
      : '',
  );

  protected readonly alertas = computed(() =>
    this.historial.hasValue() ? this.historial.value()!.alertas : [],
  );
  protected readonly alertasAbiertas = computed(
    () => this.alertas().filter((alerta) => alerta.estado === 'Abierta').length,
  );
  protected readonly consultas = computed(() =>
    this.historial.hasValue() ? this.historial.value()!.consultas : [],
  );
  protected readonly alimentacion = computed(() =>
    this.historial.hasValue() ? this.historial.value()!.alimentacion : [],
  );
  protected readonly tratamientosActivos = computed(() =>
    this.tratamientos.hasValue() ? this.tratamientos.value()! : [],
  );

  protected readonly etiqueta = etiqueta;
  protected readonly inicial = inicial;
  protected readonly barra = barraGravedad;

  /**
   * Genera una propuesta de dieta con IA simulada para el animal abierto.
   * La propuesta queda en estado Propuesta: aquí nunca se valida ni se aplica.
   */
  protected async generarPropuestaDieta(): Promise<void> {
    const id = this.animalId();
    if (!id || this.generandoDieta()) {
      return;
    }

    this.generandoDieta.set(true);
    this.errorDieta.set('');
    this.dietaGenerada.set(null);

    try {
      const cuerpo: GenerarDieta = { animalId: id };
      const respuesta = await firstValueFrom(
        this.http.post<DietaGenerada>(this.api.generarDieta(), cuerpo),
      );

      this.dietaGenerada.set(respuesta);
    } catch (error) {
      this.errorDieta.set(mensajeGeneracionDieta(error));
    } finally {
      this.generandoDieta.set(false);
    }
  }
}
