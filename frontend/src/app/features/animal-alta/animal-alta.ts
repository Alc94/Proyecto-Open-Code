import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnimalFormulario } from '../animal-formulario/animal-formulario';

@Component({
  selector: 'app-animal-alta',
  imports: [RouterLink, AnimalFormulario],
  templateUrl: './animal-alta.html',
})
export class AnimalAlta {}
