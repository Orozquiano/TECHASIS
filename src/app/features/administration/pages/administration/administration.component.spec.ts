import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { provideAppEnvironment } from '../../../../core/config/app-environment';
import type { User, UserSingleResponse } from '../../../../core/models';
import type { Vehicle, VehicleSingleResponse } from '../../../../core/models';
import { UserService } from '../../services/user.service';
import { VehicleService } from '../../services/vehicle.service';
import { AdministrationComponent } from './administration.component';

/**
 * @function envelope
 * @description Arma una respuesta exitosa mínima para los stubs de administración.
 * @param data Payload de la respuesta.
 * @returns Envelope compatible con ApiResponse.
 */
function envelope<T>(data: T): { data: T; success: true; message: string; showsMessage: false; errorCode: null; timestamp: string } {
  return {
    data,
    success: true,
    message: 'ok',
    showsMessage: false,
    errorCode: null,
    timestamp: '2026-12-11T00:00:00.000Z',
  };
}

const carlos: User = {
  id: 2,
  tipoDocumentoId: 1,
  documento: '2222222222',
  primerNombre: 'Carlos',
  segundoNombre: null,
  primerApellido: 'Pérez',
  segundoApellido: null,
  rolId: 2,
  activo: true,
};

const grua: Vehicle = {
  id: 1,
  tipoVehiculo: { id: 7, nombre: 'GRÚA', codigo: '007', activo: true, carga: false },
  placa: 'ABC123',
  codigo: 'G01',
  activo: true,
};

/**
 * @class UserServiceStub
 * @description Sustituye las lecturas de usuario y deja la consulta por id en manos del test.
 */
class UserServiceStub {
  /**
   * @description Emisión controlada de la consulta por identificador.
   */
  readonly byId = new Subject<UserSingleResponse>();

  /**
   * @function getUsers
   * @description Devuelve un listado vacío para la carga inicial.
   * @returns Listado vacío.
   */
  getUsers() {
    return of(envelope<User[]>([]));
  }

  /**
   * @function getInitData
   * @description Devuelve catálogos vacíos del formulario de usuario.
   * @returns Parámetros vacíos.
   */
  getInitData() {
    return of(envelope({ tiposDocumento: [], roles: [] }));
  }

  /**
   * @function getUserById
   * @description Expone la consulta que el test resuelve más tarde.
   * @returns Observable pendiente de la respuesta del usuario.
   */
  getUserById() {
    return this.byId.asObservable();
  }
}

/**
 * @class VehicleServiceStub
 * @description Sustituye las lecturas de vehículo y deja la consulta por id en manos del test.
 */
class VehicleServiceStub {
  /**
   * @description Emisión controlada de la consulta por identificador.
   */
  readonly byId = new Subject<VehicleSingleResponse>();

  /**
   * @function getInitData
   * @description Devuelve tipos de vehículo vacíos.
   * @returns Parámetros vacíos.
   */
  getInitData() {
    return of(envelope({ tiposVehiculo: [] }));
  }

  /**
   * @function getVehicleById
   * @description Expone la consulta que el test resuelve más tarde.
   * @returns Observable pendiente de la respuesta del vehículo.
   */
  getVehicleById() {
    return this.byId.asObservable();
  }
}

/**
 * @function dialog
 * @description Obtiene el diálogo visible de administración.
 * @returns Diálogo abierto, o null.
 */
function dialog(): HTMLElement | null {
  return document.querySelector('[role="dialog"]');
}

describe('AdministrationComponent', () => {
  let fixture: ComponentFixture<AdministrationComponent>;
  let component: AdministrationComponent;
  let users: UserServiceStub;
  let vehicles: VehicleServiceStub;

  beforeEach(async () => {
    users = new UserServiceStub();
    vehicles = new VehicleServiceStub();

    await TestBed.configureTestingModule({
      imports: [AdministrationComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppEnvironment(),
        { provide: UserService, useValue: users },
        { provide: VehicleService, useValue: vehicles },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdministrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    document.body.querySelectorAll('app-modal').forEach((node) => node.remove());
  });

  it('no convierte un alta de usuario en edición cuando llega tarde la lectura anterior', () => {
    component.openUserModal(carlos.id);
    fixture.detectChanges();
    component.closeUserModal();
    component.openUserModal();
    fixture.detectChanges();

    users.byId.next(envelope(carlos));
    fixture.detectChanges();

    const openDialog = dialog();
    const documento = openDialog?.querySelector<HTMLInputElement>('#user-documento');
    expect(openDialog?.querySelector('h2')?.textContent?.trim()).toBe('Crear usuario');
    expect(documento?.value).toBe('');
    expect(openDialog?.querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Guardar');
  });

  it('no muestra el formulario de vehículo vacío cuando responde antes la lectura de un usuario', () => {
    component.openUserModal(carlos.id);
    fixture.detectChanges();
    component.closeUserModal();
    component.openVehicleModal(grua.id);
    fixture.detectChanges();

    expect(dialog()?.textContent).toContain('Cargando...');

    users.byId.next(envelope(carlos));
    fixture.detectChanges();

    expect(dialog()?.textContent).toContain('Cargando...');
    expect(dialog()?.querySelector('#vehicle-placa')).toBeNull();

    vehicles.byId.next(envelope(grua));
    fixture.detectChanges();

    const placa = dialog()?.querySelector<HTMLInputElement>('#vehicle-placa');
    expect(dialog()?.querySelector('h2')?.textContent?.trim()).toBe('Editar vehículo');
    expect(placa?.value).toBe('ABC123');
    expect(dialog()?.querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Actualizar');
  });
});
