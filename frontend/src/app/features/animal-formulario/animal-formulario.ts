import { HttpErrorResponse, httpResource } from '@angular/common/http';
import {
  Component,
  DestroyRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AnimalesApi } from '../../core/api/animales-api';
import { ZooApi } from '../../core/api/zoo-api';
import { aviso } from '../../core/aviso';
import { aFechaInput, aIsoEnvio, esFechaFutura, hoyInput } from '../../core/fechas';
import { erroresPorCampo, mensajeConflicto } from '../../core/errores';
import { esNoEncontrado, etiqueta, textoError } from '../../core/formato';
import { ActualizarAnimal, AnimalDetalle, EspecieResumen } from '../../core/models/zoo.model';
import { ErrorCarga } from '../../shared/components/error-carga/error-carga';
import { Esqueleto } from '../../shared/components/esqueleto/esqueleto';
import { EstadoEtiqueta } from '../../shared/components/estado-etiqueta/estado-etiqueta';
import { EstadoVacio } from '../../shared/components/estado-vacio/estado-vacio';
import { Icono } from '../../shared/components/icono/icono';

type ModoFormulario = 'alta' | 'edicion';

type CampoFormulario =
  | 'nombre'
  | 'especieId'
  | 'sexo'
  | 'fechaNacimiento'
  | 'pesoKg'
  | 'recinto'
  | 'estado'
  | 'fotoUrl';

const ESTADOS_EDITABLES = ['Activo', 'EnObservacion', 'Cuarentena'] as const;

/** Equivale a `required`, pero también rechaza cadenas formadas solo por espacios. */
function textoRequerido(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.trim() === ''
    ? { required: true }
    : null;
}

function fechaNoFutura(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valor = control.value;
    if (typeof valor !== 'string' || valor.trim() === '') {
      return null;
    }

    return esFechaFutura(valor) ? { fechaFutura: true } : null;
  };
}

function urlAbsoluta(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valor = typeof control.value === 'string' ? control.value.trim() : '';
    if (valor === '') {
      return null;
    }

    try {
      const url = new URL(valor);
      return url.protocol === 'http:' || url.protocol === 'https:'
        ? null
        : { urlInvalida: true };
    } catch {
      return { urlInvalida: true };
    }
  };
}

function estadoPermitido(permitirEnTratamiento: () => boolean): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const permitidos: readonly string[] = permitirEnTratamiento()
      ? [...ESTADOS_EDITABLES, 'EnTratamiento']
      : ESTADOS_EDITABLES;

    return permitidos.includes(control.value) ? null : { estadoInvalido: true };
  };
}

/**
 * Formulario compartido de alta y edición.
 * En edición precarga la ficha y bloquea la especie; `EnTratamiento` solo se
 * muestra como etiqueta cuando el animal tiene un tratamiento activo.
 */
@Component({
  selector: 'app-animal-formulario',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ErrorCarga,
    Esqueleto,
    EstadoEtiqueta,
    EstadoVacio,
    Icono,
  ],
  templateUrl: './animal-formulario.html',
})
export class AnimalFormulario {
  private readonly api = inject(ZooApi);
  private readonly animalesApi = inject(AnimalesApi);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  readonly modo = input<ModoFormulario>('alta');
  readonly animalId = input<number | null>(null);

  protected readonly esEdicion = computed(() => this.modo() === 'edicion');

  protected readonly ficha = httpResource<AnimalDetalle>(() => {
    if (!this.esEdicion()) {
      return undefined;
    }

    const id = this.animalId();
    return id ? this.api.animal(id) : undefined;
  });

  protected readonly especies = httpResource<EspecieResumen[]>(() =>
    this.esEdicion() ? undefined : this.api.especies(),
  );

  protected readonly catalogo = computed(() =>
    this.especies.hasValue() ? this.especies.value()! : [],
  );

  protected readonly hayTratamiento = computed(() => {
    if (!this.ficha.hasValue()) {
      return false;
    }

    return this.ficha.value()!.tratamientosActivos > 0;
  });

  protected readonly estados = [...ESTADOS_EDITABLES];
  protected readonly hoy = hoyInput();
  protected readonly ids: Record<CampoFormulario, string> = {
    nombre: 'animal-nombre',
    especieId: 'animal-especie',
    sexo: 'animal-sexo',
    fechaNacimiento: 'animal-fecha',
    pesoKg: 'animal-peso',
    recinto: 'animal-recinto',
    estado: 'animal-estado',
    fotoUrl: 'animal-foto',
  };

  protected readonly formulario = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [textoRequerido, Validators.maxLength(60)],
    }),
    especieId: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(1)],
    }),
    sexo: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^(Macho|Hembra)$/)],
    }),
    fechaNacimiento: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, fechaNoFutura()],
    }),
    pesoKg: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0.001), Validators.max(20000)],
    }),
    recinto: new FormControl('', {
      nonNullable: true,
      validators: [textoRequerido, Validators.maxLength(60)],
    }),
    estado: new FormControl('Activo', {
      nonNullable: true,
      validators: [Validators.required, estadoPermitido(() => this.hayTratamiento())],
    }),
    fotoUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(300), urlAbsoluta()],
    }),
  });

  protected readonly enviando = signal(false);
  protected readonly mensajeGeneral = signal('');
  protected readonly listo = signal(false);
  protected readonly animalDesaparecido = signal(false);

  protected readonly noEncontrado = computed(() => esNoEncontrado(this.ficha.error()));
  protected readonly errorFicha = computed(() =>
    this.ficha.error() ? textoError(this.ficha.error(), 'No se pudo cargar el animal.') : '',
  );

  protected readonly textoGuardar = computed(() =>
    this.esEdicion() ? 'Guardar cambios' : 'Dar de alta',
  );

  protected readonly rutaCancelar = computed<(string | number)[]>(() => {
    const id = this.animalId();
    return this.esEdicion() && id ? ['/animales', id] : ['/animales'];
  });

  protected readonly etiqueta = etiqueta;

  private idPrecargado: number | null = null;

  constructor() {
    effect(() => {
      if (!this.esEdicion() || !this.ficha.hasValue()) {
        return;
      }

      const animal = this.ficha.value()!;
      if (this.idPrecargado === animal.id) {
        return;
      }

      this.rellenar(animal);
      this.mensajeGeneral.set('');
      this.animalDesaparecido.set(false);
      this.idPrecargado = animal.id;
      this.listo.set(true);
    });
  }

  protected enviar(): void {
    if (this.enviando()) {
      return;
    }

    this.limpiarErroresServidor();
    this.mensajeGeneral.set('');
    this.animalDesaparecido.set(false);
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid) {
      this.enfocarPrimerInvalido();
      return;
    }

    const datos = this.datosComunes();
    if (!datos) {
      this.mensajeGeneral.set('Revisa la fecha de nacimiento y el peso antes de guardar.');
      return;
    }

    const id = this.animalId();
    if (this.esEdicion() && !id) {
      return;
    }

    let peticion;
    if (this.esEdicion()) {
      peticion = this.animalesApi.actualizar(id!, datos);
    } else {
      const especieId = this.formulario.controls.especieId.value;
      if (especieId === null) {
        this.formulario.controls.especieId.markAsTouched();
        this.enfocarPrimerInvalido();
        return;
      }

      peticion = this.animalesApi.crear({ ...datos, especieId });
    }

    this.enviando.set(true);
    peticion.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (animal) => {
        this.enviando.set(false);
        aviso.mostrar(
          this.esEdicion()
            ? `Se han guardado los cambios de ${animal.nombre}.`
            : `Se ha dado de alta a ${animal.nombre}.`,
        );
        void this.router.navigate(['/animales', animal.id]);
      },
      error: (error: unknown) => {
        this.enviando.set(false);
        this.gestionarError(error);
      },
    });
  }

  protected cerrarMensaje(): void {
    this.mensajeGeneral.set('');
  }

  protected mensajeCampo(campo: CampoFormulario): string {
    const control = this.formulario.controls[campo];
    if (!control) {
      return '';
    }

    const tieneErrorServidor = Boolean(control.errors?.['servidor']);
    if (!control.touched && !tieneErrorServidor) {
      return '';
    }

    return this.textoDeError(campo, control.errors ?? {});
  }

  protected hayError(campo: CampoFormulario): boolean {
    return this.mensajeCampo(campo) !== '';
  }

  protected errorId(campo: CampoFormulario): string {
    return `${this.ids[campo]}-error`;
  }

  protected descritoPor(campo: CampoFormulario, ayudaId?: string): string | null {
    const ids = ayudaId ? [ayudaId] : [];

    if (this.hayError(campo)) {
      ids.push(this.errorId(campo));
    }

    return ids.length > 0 ? ids.join(' ') : null;
  }

  private rellenar(animal: AnimalDetalle): void {
    this.formulario.patchValue({
      nombre: animal.nombre,
      especieId: animal.especieId,
      sexo: animal.sexo,
      fechaNacimiento: aFechaInput(animal.fechaNacimiento),
      pesoKg: animal.pesoKg,
      recinto: animal.recinto,
      // Con tratamiento activo el estado es derivado: se conserva EnTratamiento.
      estado: animal.tratamientosActivos > 0 ? 'EnTratamiento' : animal.estado,
      fotoUrl: animal.fotoUrl ?? '',
    });
    this.formulario.markAsPristine();
    this.formulario.markAsUntouched();
  }

  private datosComunes(): ActualizarAnimal | null {
    const valores = this.formulario.getRawValue();
    const fechaNacimiento = aIsoEnvio(valores.fechaNacimiento);

    if (
      !fechaNacimiento ||
      valores.pesoKg === null ||
      !Number.isFinite(valores.pesoKg)
    ) {
      return null;
    }

    const fotoUrl = valores.fotoUrl.trim();

    return {
      nombre: valores.nombre.trim(),
      sexo: valores.sexo,
      fechaNacimiento,
      pesoKg: valores.pesoKg,
      recinto: valores.recinto.trim(),
      estado: valores.estado,
      fotoUrl: fotoUrl === '' ? null : fotoUrl,
    };
  }

  private textoDeError(campo: CampoFormulario, errores: ValidationErrors): string {
    const servidor = errores['servidor'];
    if (typeof servidor === 'string') {
      return servidor;
    }

    if (errores['required']) {
      return campo === 'especieId' ? 'Selecciona una especie.' : 'Este campo es obligatorio.';
    }

    const longitud = errores['maxlength'] as { requiredLength?: number } | undefined;
    if (longitud?.requiredLength) {
      return `No puede superar los ${longitud.requiredLength} caracteres.`;
    }

    if (errores['min'] && campo === 'pesoKg') {
      return 'El peso debe ser al menos 0,001 kg.';
    }

    if (errores['max'] && campo === 'pesoKg') {
      return 'El peso no puede superar los 20.000 kg.';
    }

    if (errores['min'] && campo === 'especieId') {
      return 'Selecciona una especie válida.';
    }

    if (errores['fechaFutura']) {
      return 'La fecha de nacimiento no puede ser futura.';
    }

    if (errores['urlInvalida']) {
      return 'Escribe una URL completa que empiece por http:// o https://.';
    }

    if (errores['estadoInvalido']) {
      return 'Elige uno de los estados disponibles.';
    }

    if (errores['pattern'] && campo === 'sexo') {
      return 'Elige Macho o Hembra.';
    }

    return 'Revisa este campo.';
  }

  private limpiarErroresServidor(): void {
    for (const control of Object.values(this.formulario.controls)) {
      const errores = control.errors;
      if (!errores || !('servidor' in errores)) {
        continue;
      }

      const restantes = { ...errores };
      delete restantes['servidor'];
      control.setErrors(Object.keys(restantes).length > 0 ? restantes : null);
    }
  }

  private aplicarErrores(errores: Record<string, string>): boolean {
    let aplicado = false;

    for (const [campo, mensaje] of Object.entries(errores)) {
      if (campo === 'especieId' && this.esEdicion()) {
        continue;
      }

      const control = this.formulario.get(campo);
      if (!control) {
        continue;
      }

      control.setErrors({ ...(control.errors ?? {}), servidor: mensaje });
      control.markAsTouched();
      aplicado = true;
    }

    if (aplicado) {
      this.enfocarPrimerInvalido();
    }

    return aplicado;
  }

  private gestionarError(error: unknown): void {
    this.animalDesaparecido.set(error instanceof HttpErrorResponse && error.status === 404);

    const errores = erroresPorCampo(error);
    if (this.aplicarErrores(errores)) {
      return;
    }

    this.mensajeGeneral.set(mensajeConflicto(error));
  }

  private enfocarPrimerInvalido(): void {
    const campos: CampoFormulario[] = [
      'nombre',
      'especieId',
      'sexo',
      'fechaNacimiento',
      'pesoKg',
      'recinto',
      'estado',
      'fotoUrl',
    ];

    for (const campo of campos) {
      if (!this.formulario.controls[campo].invalid) {
        continue;
      }

      const elemento = document.getElementById(this.ids[campo]);
      if (!elemento) {
        continue;
      }

      const id = elemento.id;
      afterNextRender(
        { write: () => document.getElementById(id)?.focus() },
        { injector: this.injector },
      );
      return;
    }
  }
}
