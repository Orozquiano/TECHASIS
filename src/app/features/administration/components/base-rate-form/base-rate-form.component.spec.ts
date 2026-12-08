import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { BaseRate, Insurance, SaveBaseRateDTO } from '../../../../core/models';
import { BaseRateFormComponent } from './base-rate-form.component';

const sura: Insurance = { id: 2, nombre: 'SURA', codigo: 'SURA', activo: true };
const axa: Insurance = { id: 3, nombre: 'AXA', codigo: 'AXA', activo: true };

const urbana: BaseRate = {
  id: 10,
  aseguradora: sura,
  descripcion: 'SURA urbana',
  valor: 180000,
  codigo: 'URB',
  activo: true,
};

const nocturna: BaseRate = {
  id: 11,
  aseguradora: axa,
  descripcion: 'AXA nocturna',
  valor: 250000,
  codigo: 'NOC',
  activo: true,
};

describe('BaseRateFormComponent', () => {
  let fixture: ComponentFixture<BaseRateFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseRateFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseRateFormComponent);
    fixture.componentRef.setInput('insurers', [sura, axa]);
  });

  /**
   * @function submit
   * @description Envía el formulario y devuelve el cuerpo emitido.
   * @returns Cuerpo emitido, o null si la validación lo rechazó.
   */
  function submit(): SaveBaseRateDTO | null {
    let emitted: SaveBaseRateDTO | null = null;
    const subscription = fixture.componentInstance.save.subscribe((dto) => {
      emitted = dto;
    });
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.requestSubmit();
    subscription.unsubscribe();
    return emitted;
  }

  it('carga la tarifa en edición y no reenvía la tarifa anterior', () => {
    fixture.componentRef.setInput('rate', urbana);
    fixture.detectChanges();

    expect((fixture.nativeElement.querySelector('#br-desc') as HTMLInputElement).value).toBe(
      'SURA urbana',
    );
    expect(submit()).toEqual({
      aseguradora: { id: sura.id },
      descripcion: 'SURA urbana',
      valor: 180000,
      codigo: 'URB',
    });

    fixture.componentRef.setInput('rate', nocturna);
    fixture.detectChanges();

    expect((fixture.nativeElement.querySelector('#br-desc') as HTMLInputElement).value).toBe(
      'AXA nocturna',
    );
    expect((fixture.nativeElement.querySelector('#br-valor') as HTMLInputElement).value).toBe(
      '250000',
    );
    expect(submit()).toEqual({
      aseguradora: { id: axa.id },
      descripcion: 'AXA nocturna',
      valor: 250000,
      codigo: 'NOC',
    });
  });

  it('vacía el formulario cuando se pasa a crear', () => {
    fixture.componentRef.setInput('rate', urbana);
    fixture.detectChanges();
    fixture.componentRef.setInput('rate', null);
    fixture.detectChanges();

    expect((fixture.nativeElement.querySelector('#br-desc') as HTMLInputElement).value).toBe('');
    expect((fixture.nativeElement.querySelector('#br-codigo') as HTMLInputElement).value).toBe('');
    expect(submit()).toBeNull();
  });
});
