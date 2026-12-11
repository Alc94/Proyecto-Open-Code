import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ActualizarAnimal, AnimalDetalle, CrearAnimal } from '../models/zoo.model';
import { ZooApi } from './zoo-api';

/** Escritura del censo de animales. La lectura sigue en `httpResource`. */
@Injectable({ providedIn: 'root' })
export class AnimalesApi {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ZooApi);

  crear(datos: CrearAnimal): Observable<AnimalDetalle> {
    return this.http.post<AnimalDetalle>(this.api.animalesBase(), datos);
  }

  actualizar(id: number, datos: ActualizarAnimal): Observable<AnimalDetalle> {
    return this.http.put<AnimalDetalle>(this.api.animal(id), datos);
  }
}
