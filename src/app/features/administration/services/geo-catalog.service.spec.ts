import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { envelope, httpProviders, realHttpEnvironment } from '../../../core/http/http-test.helpers';
import type { City, Country, Department } from '../../../core/models';
import { GeoCatalogService } from './geo-catalog.service';

const country: Country = { id: 1, nombre: 'COLOMBIA', codigo: 'COL', activo: true };
const department: Department = {
  id: 1,
  pais: country,
  nombre: 'VALLE DEL CAUCA',
  codigo: '76',
  activo: true,
};
const city: City = {
  id: 1,
  departamento: department,
  nombre: 'CALI',
  codigoDane: '76001',
  activo: true,
};

describe('GeoCatalogService', () => {
  let http: HttpTestingController;
  let geo: GeoCatalogService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: httpProviders(realHttpEnvironment) });
    http = TestBed.inject(HttpTestingController);
    geo = TestBed.inject(GeoCatalogService);
  });

  afterEach(() => http.verify());

  it('lista países, departamentos y ciudades cuando el envelope es exitoso', () => {
    geo.getCountries().subscribe((res) => expect(res.data).toEqual([country]));
    geo.getDepartments().subscribe((res) => expect(res.data).toEqual([department]));
    geo.getCities().subscribe((res) => expect(res.data).toEqual([city]));

    http.expectOne('/api/pais').flush(envelope([country]));
    http.expectOne('/api/departamento').flush(envelope([department]));
    http.expectOne('/api/ciudad').flush(envelope([city]));
  });

  it('rechaza un listado geográfico con success false aunque HTTP sea 200', () => {
    let failed = false;
    geo.getCountries().subscribe({
      next: () => {
        throw new Error('Un envelope fallido no debe tratarse como listado vacío.');
      },
      error: (error: unknown) => {
        failed = true;
        expect(error).toEqual(
          envelope(null, {
            success: false,
            showsMessage: true,
            message: 'No se pudieron consultar los países.',
            errorCode: 'GEO_LIST',
          }),
        );
      },
    });

    http.expectOne('/api/pais').flush(
      envelope(null, {
        success: false,
        showsMessage: true,
        message: 'No se pudieron consultar los países.',
        errorCode: 'GEO_LIST',
      }),
    );

    expect(failed).toBe(true);
  });

  it('no da por creado un país cuando el backend responde success false', () => {
    let failed = false;
    geo.createCountry({ nombre: 'ECUADOR', codigo: 'ECU' }).subscribe({
      next: () => {
        throw new Error('Un alta fallida no debe cerrar el flujo como éxito.');
      },
      error: () => {
        failed = true;
      },
    });

    const created = http.expectOne({ method: 'POST', url: '/api/pais' });
    expect(created.request.body).toEqual({ nombre: 'ECUADOR', codigo: 'ECU' });
    created.flush(
      envelope(null, {
        success: false,
        showsMessage: true,
        message: 'El código de país ya existe.',
        errorCode: 'GEO_DUP',
      }),
    );

    expect(failed).toBe(true);
  });

  it('no da por eliminada una ciudad cuando el backend responde success false', () => {
    let failed = false;
    geo.deleteCity(1).subscribe({
      next: () => {
        throw new Error('Un borrado fallido no debe recargar el catálogo como éxito.');
      },
      error: () => {
        failed = true;
      },
    });

    http.expectOne({ method: 'DELETE', url: '/api/ciudad/1' }).flush(
      envelope(null, {
        success: false,
        showsMessage: true,
        message: 'La ciudad tiene zonas asociadas.',
        errorCode: 'GEO_IN_USE',
      }),
    );

    expect(failed).toBe(true);
  });

  it('acepta una eliminación exitosa aunque data sea null', () => {
    geo.deleteDepartment(1).subscribe((res) => {
      expect(res.success).toBe(true);
      expect(res.data).toBeNull();
    });

    http.expectOne({ method: 'DELETE', url: '/api/departamento/1' }).flush(envelope(null));
  });
});
