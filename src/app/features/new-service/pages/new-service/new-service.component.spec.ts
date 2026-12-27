import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { APP_ENVIRONMENT } from '../../../../core/config/app-environment';
import { mockApiInterceptor } from '../../../../core/http/mock-api.interceptor';
import { OperationCatalogService } from '../../../../core/operations/operation-catalog.service';
import { demoHttpEnvironment } from '../../../../core/http/http-test.helpers';
import { NewServiceComponent } from './new-service.component';

/**
 * @description Espera a que el interceptor demo resuelva los catálogos iniciales.
 * @returns Promesa que termina cuando el retardo simulado ya ocurrió.
 */
function waitForDemoApi(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 250);
  });
}

describe('NewServiceComponent', () => {
  let fixture: ComponentFixture<NewServiceComponent>;
  let catalog: OperationCatalogService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewServiceComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([mockApiInterceptor])),
        { provide: APP_ENVIRONMENT, useValue: demoHttpEnvironment },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NewServiceComponent);
    catalog = TestBed.inject(OperationCatalogService);
    fixture.detectChanges();
    await waitForDemoApi();
    fixture.detectChanges();
  });

  it('conserva la operadora IKE al guardar el servicio demo', async () => {
    const component = fixture.componentInstance as unknown as {
      catalogsReady: () => boolean;
      serviceForm: {
        patchValue: (value: Record<string, string>) => void;
      };
      guardarServicio: () => void;
    };

    expect(component.catalogsReady()).toBe(true);

    component.serviceForm.patchValue({
      tipoServicio: 'GRUA',
      nombreAsegurado: 'Laura Ríos',
      placaVehiculo: 'IKE123',
      telefonoSel: '3001112233',
      numAutorizacion: 'AUTH-IKE-1',
      fechaServicio: '2026-12-27',
      horaServicio: '09:15',
      tecnicoSel: '2',
      placaGruaSel: '1',
      estadoServicioSel: '1',
      origen: 'Calle 5',
      destino: 'Taller IKE',
      ciudadDestino: 'Cali',
      aseguradora: 'IKE',
      operadoraIke: 'HDI',
    });
    fixture.detectChanges();

    component.guardarServicio();

    const created = catalog.services().find((item) => item.autorizacion === 'AUTH-IKE-1');
    expect(created).toBeTruthy();
    expect(created?.aseguradora).toBe('IKE');
    expect(created?.operadora).toBe('HDI');
  });
});
