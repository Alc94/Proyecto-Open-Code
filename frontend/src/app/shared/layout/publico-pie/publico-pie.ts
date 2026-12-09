import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Pie de la zona publica: firma del zoo y acceso discreto al panel del personal. */
@Component({
  selector: 'app-publico-pie',
  imports: [RouterLink],
  templateUrl: './publico-pie.html',
})
export class PublicoPie {}
