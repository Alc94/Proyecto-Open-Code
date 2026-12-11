import { Component, input, output } from '@angular/core';
import { Icono } from '../icono/icono';

@Component({
  selector: 'app-error-carga',
  imports: [Icono],
  template: `
    <div role="alert" class="rounded-lg border border-estado-tratamiento-suave bg-estado-tratamiento-suave p-5">
      <div class="flex gap-3">
        <app-icono nombre="alerta" clase="size-5 text-estado-tratamiento-punto" />
        <div class="min-w-0">
          <p class="font-medium text-estado-tratamiento">{{ titulo() }}</p>
          <p class="mt-1 text-sm leading-relaxed text-per-suave">{{ mensaje() }}</p>
          <button type="button" class="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-estado-tratamiento underline underline-offset-4 hover:text-per-tinta" (click)="reintentar.emit()">
            Reintentar
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ErrorCarga {
  readonly titulo = input('No se pudieron cargar los datos');
  readonly mensaje = input.required<string>();
  readonly reintentar = output<void>();
}
