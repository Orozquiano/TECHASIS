import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { buildDemoAccessToken } from '../../../../core/auth/access-token';
import { demoHttpEnvironment, httpProviders } from '../../../../core/http/http-test.helpers';
import { createDemoMenu } from '../../../../core/http/mock-api.store';
import { OperationCatalogService } from '../../../../core/operations/operation-catalog.service';
import { OperatorFlowComponent } from '../../components/operator-flow/operator-flow.component';
import { ServicesComponent } from './services.component';

describe('ServicesComponent', () => {
  let fixture: ComponentFixture<ServicesComponent>;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    sessionStorage.setItem('auth_token', buildDemoAccessToken(3600, { sub: 1, rolId: 1 }));
    sessionStorage.setItem('user_id', '1');
    sessionStorage.setItem('user_rol_id', '1');
    sessionStorage.setItem('user_routes', JSON.stringify(createDemoMenu()));

    await TestBed.configureTestingModule({
      imports: [ServicesComponent],
      providers: [...httpProviders(demoHttpEnvironment), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ServicesComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('no copia las evidencias del flujo al servicio que se abre después', () => {
    const buttons = fixture.nativeElement.querySelectorAll('.ops_item') as NodeListOf<HTMLButtonElement>;
    buttons[0].click();
    fixture.detectChanges();

    const operator = fixture.debugElement.query(
      (node) => node.componentInstance instanceof OperatorFlowComponent,
    );
    expect(operator).not.toBeNull();
    const operatorFlow = operator!.componentInstance as OperatorFlowComponent;
    operatorFlow['onPhotos']('origin', {
      target: { files: [{ name: 'golpe.jpg' }], value: '' },
    } as unknown as Event);

    buttons[1].click();
    fixture.detectChanges();

    expect(operatorFlow['originPhotos']()).toEqual([]);
    operatorFlow['finish']();

    const catalog = TestBed.inject(OperationCatalogService);
    const first = catalog.services().find((item) => item.registro === 'SR-1001');
    const second = catalog.services().find((item) => item.registro === 'SR-1002');
    expect(first?.estado).toBe('pendiente');
    expect(first?.evidencias).not.toContain('origen:golpe.jpg');
    expect(second?.evidencias ?? []).not.toContain('origen:golpe.jpg');
  });
});
