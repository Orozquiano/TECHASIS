import { TestBed } from '@angular/core/testing';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { demoHttpEnvironment } from '../http/http-test.helpers';
import { OperationCatalogService } from './operation-catalog.service';

describe('OperationCatalogService', () => {
  let catalog: OperationCatalogService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: APP_ENVIRONMENT, useValue: demoHttpEnvironment }],
    });
    catalog = TestBed.inject(OperationCatalogService);
  });

  it('asigna la factura al registro cruzado y marca el servicio como facturado', () => {
    const updated = catalog.applyDemoInvoices([
      {
        autorizacion: 'AUTH-1005',
        factura: 'F-900',
        encontrada: true,
        registro: 'SR-1005',
      },
    ]);

    const invoiced = catalog.services().find((item) => item.registro === 'SR-1005');
    const untouched = catalog.services().find((item) => item.registro === 'SR-1004');

    expect(updated).toBe(1);
    expect(invoiced?.numFactura).toBe('F-900');
    expect(invoiced?.estadoFactura).toBe('FACTURADO');
    expect(untouched?.numFactura).toBe('F-501');
    expect(untouched?.estadoFactura).toBe('FACTURADO');
  });

  it('no pisa la factura de otro servicio que comparte la autorización', () => {
    catalog.addDemoService({
      fecha: '2026-10-21',
      hora: '10:00',
      asegurado: 'Nuevo cliente',
      aseguradora: 'SURA',
      tecnicoId: 2,
      tecnicoNombre: 'Carlos Pérez',
      estado: 'finalizado',
      autorizacion: 'AUTH-1004',
      origen: 'Origen',
      destino: 'Destino',
      ciudad: 'Cali',
      tipoServicio: 'GRUA',
      placa: 'ZZZ999',
      telefono: '3000000000',
      valorAseguradora: 100000,
      valorTecnico: 40000,
      numFactura: null,
      estadoFactura: 'NO FACTURADO',
      observaciones: '',
      evidencias: [],
      fechaCierre: '2026-10-21',
    });

    const updated = catalog.applyDemoInvoices([
      {
        autorizacion: 'AUTH-1004',
        factura: 'F-999',
        encontrada: true,
        registro: 'SR-201',
      },
    ]);

    const original = catalog.services().find((item) => item.registro === 'SR-1004');
    const created = catalog.services().find((item) => item.registro === 'SR-201');

    expect(updated).toBe(1);
    expect(created?.numFactura).toBe('F-999');
    expect(created?.estadoFactura).toBe('FACTURADO');
    expect(original?.numFactura).toBe('F-501');
    expect(original?.estadoFactura).toBe('FACTURADO');
  });

  it('conserva el estado FACTURADO Y PAGADO al reasignar el número', () => {
    catalog.updateDemoService(4, { estadoFactura: 'FACTURADO Y PAGADO' });

    catalog.applyDemoInvoices([
      {
        autorizacion: 'AUTH-1004',
        factura: 'F-777',
        encontrada: true,
        registro: 'SR-1004',
      },
    ]);

    const paid = catalog.services().find((item) => item.registro === 'SR-1004');
    expect(paid?.numFactura).toBe('F-777');
    expect(paid?.estadoFactura).toBe('FACTURADO Y PAGADO');
  });
});
