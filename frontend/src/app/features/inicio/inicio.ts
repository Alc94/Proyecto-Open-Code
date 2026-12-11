import { httpResource } from '@angular/common/http';
import { Component, ElementRef, computed, inject, signal, viewChildren } from '@angular/core';
import { ZooApi } from '../../core/api/zoo-api';
import { DATOS_VISITA } from '../../core/datos-visita';
import { clasesConservacion, etiqueta, inicial, textoError } from '../../core/formato';
import { Especie } from '../../core/models/zoo.model';
import { ErrorCarga } from '../../shared/components/error-carga/error-carga';
import { Esqueleto } from '../../shared/components/esqueleto/esqueleto';
import { EstadoVacio } from '../../shared/components/estado-vacio/estado-vacio';
import { Icono } from '../../shared/components/icono/icono';
import { PublicoCabecera } from '../../shared/layout/publico-cabecera/publico-cabecera';
import { PublicoPie } from '../../shared/layout/publico-pie/publico-pie';

type IdPlan = 'familia' | 'amigos' | 'colegios';

interface Plan {
  id: IdPlan;
  etiqueta: string;
  numero: string;
  fondo: string;
  titulo: string;
  texto: string;
  incluye: readonly string[];
}

/** Contenido de cada pestana del planificador (copy de la maqueta aprobada). */
const PLANES: readonly Plan[] = [
  {
    id: 'familia',
    etiqueta: 'En familia',
    numero: '01',
    fondo: '#f5b83d',
    titulo: 'Un día para ir sin prisas y con los más pequeños.',
    texto:
      'Un recorrido pensado para disfrutar de cada especie con calma, con zonas de descanso y tiempo para volver a ver a tu animal favorito.',
    incluye: ['Entrada general', 'Mapa del recorrido', 'Souvenir de regalo'],
  },
  {
    id: 'amigos',
    etiqueta: 'Con amigos',
    numero: '02',
    fondo: '#f08a6e',
    titulo: 'Una escapada diferente, a vuestro ritmo.',
    texto:
      'Planificad la visita en grupo y descubrid las especies más curiosas, con la información de cada animal a un toque de distancia.',
    incluye: ['Entrada general', 'Ruta de las especies más vistas', 'Souvenir de regalo'],
  },
  {
    id: 'colegios',
    etiqueta: 'Colegios',
    numero: '03',
    fondo: '#6fd6a8',
    titulo: 'Aprender sobre la naturaleza viéndola de cerca.',
    texto:
      'Visitas pensadas para grupos escolares, con contenido adaptado a cada etapa y la cercanía de un equipo que cuida de los animales.',
    incluye: ['Entrada de grupo', 'Material didáctico', 'Souvenir de regalo'],
  },
];

/** Color por grupo taxonomico (ver design.md): fondo del bloque y halo del circulo. */
const COLORES_GRUPO: Record<string, { fondo: string; halo: string }> = {
  Mamifero: { fondo: 'bg-pub-ambar', halo: 'bg-pub-cielo' },
  Ave: { fondo: 'bg-pub-coral', halo: 'bg-pub-coral-suave' },
  Reptil: { fondo: 'bg-pub-menta', halo: 'bg-pub-menta-suave' },
  Anfibio: { fondo: 'bg-pub-menta-suave', halo: 'bg-[#c9ecd9]' },
  Pez: { fondo: 'bg-pub-cielo', halo: 'bg-pub-cielo-suave' },
};

const COLOR_NEUTRO = { fondo: 'bg-pub-neutro', halo: 'bg-[#f6f9f7]' };

/** Portada publica del zoologico; el acceso al panel queda solo en el pie. */
@Component({
  selector: 'app-inicio',
  imports: [ErrorCarga, Esqueleto, EstadoVacio, Icono, PublicoCabecera, PublicoPie],
  templateUrl: './inicio.html',
})
export class Inicio {
  private readonly api = inject(ZooApi);

  protected readonly especies = httpResource<Especie[]>(() => this.api.especies());

  protected readonly errorEspecies = computed(() =>
    this.especies.error()
      ? textoError(this.especies.error(), 'No se pudieron cargar las especies.')
      : '',
  );

  /** Maximo de tarjetas visibles en la portada. */
  protected readonly especiesVisibles = computed(() =>
    this.especies.hasValue() ? this.especies.value()!.slice(0, 6) : [],
  );

  protected readonly plan = signal<IdPlan>('familia');
  protected readonly planes = PLANES;
  protected readonly planActual = computed(
    () => PLANES.find((item) => item.id === this.plan()) ?? PLANES[0],
  );

  private readonly tabsPlan = viewChildren<ElementRef<HTMLButtonElement>>('tabPlan');

  /** Especie cuyo detalle esta desplegado (una a la vez). */
  protected readonly especieExpandida = signal<number | null>(null);

  protected readonly etiqueta = etiqueta;
  protected readonly clasesConservacion = clasesConservacion;
  protected readonly inicial = inicial;
  protected readonly datosVisita = DATOS_VISITA;

  protected elegirPlan(id: IdPlan): void {
    this.plan.set(id);
  }

  /** Flechas, Home y End sobre el tablist con tabindex roving. */
  protected navegarPestanas(evento: KeyboardEvent, indice: number): void {
    const destinos: Record<string, number> = {
      ArrowRight: (indice + 1) % PLANES.length,
      ArrowLeft: (indice - 1 + PLANES.length) % PLANES.length,
      Home: 0,
      End: PLANES.length - 1,
    };

    const destino = destinos[evento.key];

    if (destino === undefined) {
      return;
    }

    evento.preventDefault();
    this.elegirPlan(PLANES[destino].id);
    this.tabsPlan()[destino]?.nativeElement.focus();
  }

  protected alternarEspecie(id: number): void {
    this.especieExpandida.update((actual) => (actual === id ? null : id));
  }

  /** Clases del bloque de color de la tarjeta (fondo segun grupo). */
  protected claseBloque(grupo: string): string {
    const color = (COLORES_GRUPO[grupo] ?? COLOR_NEUTRO).fondo;
    return `relative h-[210px] overflow-hidden ${color}`;
  }

  /** Clases del circulo de halo decorativo de la tarjeta. */
  protected claseHalo(grupo: string): string {
    const color = (COLORES_GRUPO[grupo] ?? COLOR_NEUTRO).halo;
    return `pointer-events-none absolute -right-[50px] -top-[50px] size-[200px] rounded-full ${color}`;
  }
}
