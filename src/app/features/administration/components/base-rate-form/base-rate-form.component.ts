import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import type { BaseRate, Insurance, SaveBaseRateDTO } from '../../../../core/models';
import {
  SelectComponent,
  type SelectOption,
} from '../../../../shared/components/select/select.component';

/**
 * @class BaseRateFormComponent
 * @description Formulario de creación y actualización de tarifas base.
 * Al editar carga la tarifa recibida para no reenviar los datos de otro registro.
 */
@Component({
  selector: 'app-base-rate-form',
  imports: [ReactiveFormsModule, SelectComponent],
  templateUrl: './base-rate-form.component.html',
  styleUrl: '../status-form/status-form.component.scss',
})
export class BaseRateFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  /**
   * @description Aseguradoras que llegan de los parámetros tarifarios.
   */
  @Input() insurers: Insurance[] = [];

  /**
   * @description Tarifa en edición. Null abre el formulario en blanco para crear.
   */
  @Input() rate: BaseRate | null = null;

  /**
   * @description Bloquea el envío mientras la petición está en curso.
   */
  @Input() pending = false;

  /**
   * @description Emite el cuerpo documentado.
   */
  @Output() save = new EventEmitter<SaveBaseRateDTO>();

  /**
   * @description Emite la cancelación.
   */
  @Output() cancel = new EventEmitter<void>();

  /**
   * @description Opciones de aseguradora para el selector.
   */
  protected get insurerOptions(): SelectOption[] {
    return this.insurers.map((item) => ({ value: String(item.id), label: item.nombre }));
  }

  /**
   * @description Controles de la tarifa.
   */
  protected readonly form = this.fb.group({
    aseguradoraId: ['', Validators.required],
    descripcion: ['', Validators.required],
    valor: [0, [Validators.required, Validators.min(0)]],
    codigo: ['', Validators.required],
  });

  /**
   * @function ngOnChanges
   * @description Sincroniza el formulario con la tarifa en edición.
   * Si no hay tarifa, deja el alta en blanco para no reutilizar la anterior.
   * @param changes Cambios de las entradas del formulario.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['rate']) {
      return;
    }

    this.cargarTarifa(this.rate);
  }

  /**
   * @function cargarTarifa
   * @description Copia una tarifa al formulario o lo vacía cuando se va a crear otra.
   * @param rate Tarifa a editar. Null al crear.
   */
  private cargarTarifa(rate: BaseRate | null): void {
    if (!rate) {
      this.form.reset({ aseguradoraId: '', descripcion: '', valor: 0, codigo: '' });
      return;
    }

    this.form.reset({
      aseguradoraId: String(rate.aseguradora.id),
      descripcion: rate.descripcion,
      valor: rate.valor,
      codigo: rate.codigo,
    });
  }

  /**
   * @function onSubmit
   * @description Emite la tarifa con la aseguradora referenciada por id.
   */
  protected onSubmit(): void {
    if (this.form.invalid || this.pending) {
      this.form.markAllAsTouched();
      return;
    }

    const aseguradoraId = Number(this.form.controls.aseguradoraId.value);
    this.save.emit({
      aseguradora: { id: aseguradoraId },
      descripcion: this.form.controls.descripcion.value ?? '',
      valor: Number(this.form.controls.valor.value ?? 0),
      codigo: this.form.controls.codigo.value ?? '',
    });
  }
}
