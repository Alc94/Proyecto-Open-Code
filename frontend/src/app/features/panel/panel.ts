import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ZooApi } from '../../core/api/zoo-api';
import { Alerta, ResumenPanel } from '../../core/models/zoo.model';
import { barraGravedad, textoError } from '../../core/formato';
import { ErrorCarga } from '../../shared/components/error-carga/error-carga';
import { Esqueleto } from '../../shared/components/esqueleto/esqueleto';
import { EstadoEtiqueta } from '../../shared/components/estado-etiqueta/estado-etiqueta';
import { EstadoVacio } from '../../shared/components/estado-vacio/estado-vacio';
import { Icono } from '../../shared/components/icono/icono';

type Tono = 'activo' | 'tratamiento' | 'alerta' | 'dieta';

interface TarjetaResumen {
  etiqueta: string;
  valor: number;
  tono: Tono;
  enlace: string | null;
  ancla: string | null;
  queryParams: Record<string, string> | null;
  /** Trazo fijo de 7 puntos: es decorativo y no representa una serie real. */
  puntos: string;
}

const PUNTO: Record<Tono, string> = {
  activo: 'bg-estado-activo-punto',
  tratamiento: 'bg-estado-tratamiento-punto',
  alerta: 'bg-estado-cuarentena-punto',
  dieta: 'bg-estado-observacion-punto',
};

const TRAZO: Record<Tono, string> = {
  activo: 'stroke-estado-activo-punto',
  tratamiento: 'stroke-estado-tratamiento-punto',
  alerta: 'stroke-estado-cuarentena-punto',
  dieta: 'stroke-estado-observacion-punto',
};

@Component({
  selector: 'app-panel',
  imports: [
    DatePipe,
    NgTemplateOutlet,
    RouterLink,
    ErrorCarga,
    Esqueleto,
    EstadoEtiqueta,
    EstadoVacio,
    Icono,
  ],
  templateUrl: './panel.html',
})
export class Panel {
  private readonly api = inject(ZooApi);

  protected readonly fechaHoy = new Date();
  protected readonly resumen = httpResource<ResumenPanel>(() => this.api.resumenPanel());
  protected readonly alertas = httpResource<Alerta[]>(() => this.api.alertas({ estado: 'Abierta' }));

  protected readonly tarjetas = computed<TarjetaResumen[]>(() => {
    if (!this.resumen.hasValue()) {
      return [];
    }

    const r = this.resumen.value()!;

    return [
      {
        etiqueta: 'Animales',
        valor: r.totalAnimales,
        tono: 'activo',
        enlace: '/animales',
        ancla: null,
        queryParams: null,
        puntos: '0,24 20,19 40,21 60,12 80,15 100,7 120,9',
      },
      {
        etiqueta: 'En tratamiento',
        valor: r.animalesEnTratamiento,
        tono: 'tratamiento',
        enlace: '/animales',
        ancla: null,
        queryParams: { estado: 'EnTratamiento' },
        puntos: '0,10 20,14 40,8 60,17 80,15 100,22 120,19',
      },
      {
        etiqueta: 'Alertas abiertas',
        valor: r.alertasAbiertas,
        tono: 'alerta',
        enlace: null,
        ancla: '#alertas-panel',
        queryParams: null,
        puntos: '0,19 20,21 40,12 60,15 80,8 100,13 120,6',
      },
      {
        etiqueta: 'Dietas propuestas',
        valor: r.dietasEnPropuesta,
        tono: 'dieta',
        enlace: '/alimentacion',
        ancla: null,
        queryParams: { estado: 'Propuesta' },
        puntos: '0,17 20,17 40,13 60,19 80,10 100,12 120,9',
      },
    ];
  });

  protected readonly mensajeResumen = computed(() => {
    if (this.resumen.error()) {
      return 'No se pudo consultar el estado del zoo.';
    }

    if (!this.resumen.hasValue()) {
      return 'Consultando el estado del zoo.';
    }

    const r = this.resumen.value()!;
    const avisos: string[] = [];

    if (r.alertasGravesAbiertas > 0) {
      avisos.push(
        r.alertasGravesAbiertas === 1
          ? '1 alerta grave requiere revisión'
          : `${r.alertasGravesAbiertas} alertas graves requieren revisión`,
      );
    }

    if (r.animalesEnTratamiento > 0) {
      avisos.push(
        r.animalesEnTratamiento === 1
          ? '1 animal sigue en tratamiento'
          : `${r.animalesEnTratamiento} animales siguen en tratamiento`,
      );
    }

    return avisos.length > 0
      ? `${avisos.join('. ')}.`
      : 'No hay alertas graves ni tratamientos activos en este momento.';
  });

  protected readonly alertasAbiertas = computed(() =>
    this.alertas.hasValue() ? this.alertas.value()! : [],
  );
  protected readonly errorResumen = computed(() =>
    this.resumen.error()
      ? textoError(this.resumen.error(), 'No se pudo cargar el resumen del panel.')
      : '',
  );
  protected readonly errorAlertas = computed(() =>
    this.alertas.error()
      ? textoError(this.alertas.error(), 'No se pudieron cargar las alertas.')
      : '',
  );

  protected readonly barra = barraGravedad;

  protected actualizar(): void {
    this.resumen.reload();
    this.alertas.reload();
  }

  protected clasePunto(tono: Tono): string {
    return PUNTO[tono];
  }

  protected claseTrazo(tono: Tono): string {
    return TRAZO[tono];
  }
}
