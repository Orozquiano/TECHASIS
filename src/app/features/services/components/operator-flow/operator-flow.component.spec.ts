import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OperatorFlowComponent, type OperatorFlowPayload } from './operator-flow.component';

/**
 * @function photoEvent
 * @description Arma el evento de un input de archivo con un nombre de foto.
 * @param name Nombre del archivo.
 * @returns Evento que el flujo interpreta como foto seleccionada.
 */
function photoEvent(name: string): Event {
  const target = { files: [{ name }], value: '' };
  return { target } as unknown as Event;
}

describe('OperatorFlowComponent', () => {
  let fixture: ComponentFixture<OperatorFlowComponent>;
  let component: OperatorFlowComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OperatorFlowComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OperatorFlowComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('serviceId', 1);
    await fixture.whenStable();
  });

  it('descarta la captura al cambiar de servicio y no la emite en el cierre', () => {
    const emitted: OperatorFlowPayload[] = [];
    component.completed.subscribe((payload) => emitted.push(payload));

    component['goTo'](4);
    component['anomalies'].set('Golpe en la puerta');
    component['onPhotos']('origin', photoEvent('golpe.jpg'));
    component['hasSignature'].set(true);

    fixture.componentRef.setInput('serviceId', 2);
    fixture.detectChanges();

    expect(component['step']()).toBe(1);
    expect(component['originPhotos']()).toEqual([]);
    expect(component['anomalies']()).toBe('');
    expect(component['hasSignature']()).toBe(false);

    component['finish']();

    expect(emitted).toEqual([
      {
        serviceId: 2,
        originPhotos: [],
        anomalies: '',
        hasSignature: false,
        destinationPhotos: [],
      },
    ]);
  });
});
