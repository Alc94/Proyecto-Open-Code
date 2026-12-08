import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnimalFormulario } from '../animal-formulario/animal-formulario';

@Component({
  selector: 'app-animal-edicion',
  imports: [RouterLink, AnimalFormulario],
  templateUrl: './animal-edicion.html',
})
export class AnimalEdicion {
  /** Identificador que llega por la ruta /animales/:id/editar. */
  readonly id = input.required<string>();

  protected readonly animalId = computed(() => {
    const numero = Number(this.id());
    return Number.isInteger(numero) && numero > 0 ? numero : null;
  });
}
