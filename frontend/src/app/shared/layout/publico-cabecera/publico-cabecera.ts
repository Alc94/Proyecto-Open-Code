import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Cabecera de la zona publica: marca, navegacion y acceso al panel del personal. */
@Component({
  selector: 'app-publico-cabecera',
  imports: [RouterLink],
  templateUrl: './publico-cabecera.html',
})
export class PublicoCabecera {}
