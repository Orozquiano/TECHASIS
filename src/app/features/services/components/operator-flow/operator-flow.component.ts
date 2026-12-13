import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  signal,
  SimpleChanges,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

/**
 * @interface OperatorFlowPayload
 * @description Evidencias y cierre capturados por el operario en el flujo guiado.
 */
export interface OperatorFlowPayload {
  /**
   * @description Servicio para el que se capturaron las evidencias.
   */
  serviceId: number | null;

  /**
   * @description Nombres de fotos tomadas en el origen.
   */
  originPhotos: string[];

  /**
   * @description Anomalías reportadas en el vehículo o servicio.
   */
  anomalies: string;

  /**
   * @description Indica si el cliente registró su firma en el lienzo.
   */
  hasSignature: boolean;

  /**
   * @description Nombres de fotos tomadas en el destino.
   */
  destinationPhotos: string[];
}

/**
 * @class OperatorFlowComponent
 * @description Flujo guiado de 4 pasos para el perfil operario:
 * fotos de origen, anomalías, firma del cliente y fotos de destino.
 */
@Component({
  selector: 'app-operator-flow',
  imports: [FormsModule],
  templateUrl: './operator-flow.component.html',
  styleUrl: './operator-flow.component.scss',
})
export class OperatorFlowComponent implements OnChanges {
  private readonly signatureCanvas = viewChild<ElementRef<HTMLCanvasElement>>('signatureCanvas');
  private drawing = false;

  /**
   * @description Indica si el contrato de backend está pendiente.
   */
  @Input() contractPending = false;

  /**
   * @description Servicio cuyo detalle está abierto. Al cambiar, se descarta la captura en curso.
   */
  @Input() serviceId: number | null = null;

  /**
   * @description Emite el resumen del flujo al completar el paso final.
   */
  @Output() completed = new EventEmitter<OperatorFlowPayload>();

  /**
   * @description Paso activo del flujo guiado (1 a 4).
   */
  protected readonly step = signal<1 | 2 | 3 | 4>(1);

  /**
   * @description Fotos capturadas en origen.
   */
  protected readonly originPhotos = signal<string[]>([]);

  /**
   * @description Descripción de anomalías encontradas.
   */
  protected readonly anomalies = signal('');

  /**
   * @description Indica si ya existe un trazo de firma en el lienzo.
   */
  protected readonly hasSignature = signal(false);

  /**
   * @description Fotos capturadas en destino.
   */
  protected readonly destinationPhotos = signal<string[]>([]);

  /**
   * @function ngOnChanges
   * @description Descarta fotos, anomalías y firma cuando el detalle pasa a otro servicio.
   * @param changes Cambios de las entradas del componente.
   */
  ngOnChanges(changes: SimpleChanges): void {
    const change = changes['serviceId'];
    if (!change || change.firstChange || change.previousValue === change.currentValue) {
      return;
    }

    this.resetCapture();
  }

  /**
   * @function goTo
   * @description Cambia el paso visible del flujo.
   * @param next Paso destino.
   */
  protected goTo(next: 1 | 2 | 3 | 4): void {
    this.step.set(next);
  }

  /**
   * @function onPhotos
   * @description Registra los nombres de las fotos seleccionadas para origen o destino.
   * @param target Etapa del servicio.
   * @param event Evento del input de archivo.
   */
  protected onPhotos(target: 'origin' | 'destination', event: Event): void {
    const input = event.target as HTMLInputElement;
    const names = Array.from(input.files ?? []).map((file) => file.name);
    if (!names.length) {
      return;
    }
    if (target === 'origin') {
      this.originPhotos.update((prev) => [...prev, ...names]);
    } else {
      this.destinationPhotos.update((prev) => [...prev, ...names]);
    }
    input.value = '';
  }

  /**
   * @function startDraw
   * @description Inicia un trazo de firma sobre el lienzo.
   * @param event Evento de puntero.
   */
  protected startDraw(event: PointerEvent): void {
    const canvas = this.signatureCanvas()?.nativeElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    this.drawing = true;
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(event.clientX - rect.left, event.clientY - rect.top);
    this.hasSignature.set(true);
  }

  /**
   * @function moveDraw
   * @description Continúa el trazo de firma mientras el puntero está presionado.
   * @param event Evento de puntero.
   */
  protected moveDraw(event: PointerEvent): void {
    if (!this.drawing) {
      return;
    }
    const canvas = this.signatureCanvas()?.nativeElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(event.clientX - rect.left, event.clientY - rect.top);
    ctx.stroke();
  }

  /**
   * @function endDraw
   * @description Finaliza el trazo actual de firma.
   */
  protected endDraw(): void {
    this.drawing = false;
  }

  /**
   * @function clearSignature
   * @description Borra el lienzo de firma del cliente.
   */
  protected clearSignature(): void {
    const canvas = this.signatureCanvas()?.nativeElement;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    this.hasSignature.set(false);
  }

  /**
   * @function finish
   * @description Emite las evidencias recolectadas para el servicio que está abierto.
   */
  protected finish(): void {
    this.completed.emit({
      serviceId: this.serviceId,
      originPhotos: this.originPhotos(),
      anomalies: this.anomalies().trim(),
      hasSignature: this.hasSignature(),
      destinationPhotos: this.destinationPhotos(),
    });
  }

  /**
   * @function resetCapture
   * @description Vacía la captura del flujo para que no se aplique a otro servicio.
   */
  private resetCapture(): void {
    this.clearSignature();
    this.drawing = false;
    this.step.set(1);
    this.originPhotos.set([]);
    this.destinationPhotos.set([]);
    this.anomalies.set('');
    this.hasSignature.set(false);
  }
}
