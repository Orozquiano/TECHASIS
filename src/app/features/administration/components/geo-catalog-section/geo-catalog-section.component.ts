import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { messageFromHttpError } from '../../../../core/http/api-error';
import type { City, Country, Department } from '../../../../core/models';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { SelectComponent, type SelectOption } from '../../../../shared/components/select/select.component';
import { GeoCatalogService } from '../../services/geo-catalog.service';

/**
 * @description Tipo de catálogo geográfico gestionado por la sección.
 */
type GeoKind = 'country' | 'department' | 'city' | 'zone' | 'subzone';

/**
 * @class GeoCatalogSectionComponent
 * @description Secciones de Administración para países (`/api/pais`), departamentos (`/api/departamento`),
 * ciudades (`/api/ciudad`), zonas y subzonas (contrato pendiente).
 */
@Component({
  selector: 'app-geo-catalog-section',
  imports: [FormsModule, ModalComponent, SelectComponent],
  templateUrl: './geo-catalog-section.component.html',
  styleUrl: '../../pages/administration/administration.component.scss',
})
export class GeoCatalogSectionComponent {
  private readonly geo = inject(GeoCatalogService);

  /**
   * @description true cuando zonas y subzonas no tienen endpoints documentados.
   */
  protected readonly zonesContractPending = this.geo.zonesContractPending;

  /**
   * @description Catálogos cargados desde el backend (países, departamentos, ciudades).
   */
  protected readonly countries = signal<Country[]>([]);
  protected readonly departments = signal<Department[]>([]);
  protected readonly cities = signal<City[]>([]);

  /**
   * @description Catálogos locales para zonas y subzonas (demo / contrato pendiente).
   */
  protected readonly zones = this.geo.zones;
  protected readonly subzones = this.geo.subzones;

  /**
   * @description Estado de apertura de cada acordeón.
   */
  protected readonly openMap = signal<Record<GeoKind, boolean>>({
    country: false,
    department: false,
    city: false,
    zone: false,
    subzone: false,
  });

  /**
   * @description Modal de creación/edición activo.
   */
  protected readonly modalKind = signal<GeoKind | null>(null);

  /**
   * @description Identificador en edición; null al crear.
   */
  protected readonly editingId = signal<number | null>(null);

  /**
   * @description Bloquea botones mientras una petición HTTP está en curso.
   */
  protected readonly saving = signal(false);

  /**
   * @description Campos del formulario modal.
   */
  protected readonly nombre = signal('');
  protected readonly codigo = signal('');
  protected readonly parentId = signal('');
  protected readonly activo = signal(true);

  /**
   * @description Mensaje de error o validación en la sección.
   */
  protected readonly notice = signal<string | null>(null);

  /**
   * @description Opciones del selector padre según el tipo de catálogo abierto.
   */
  protected readonly parentOptions = computed<SelectOption[]>(() => {
    const kind = this.modalKind();
    switch (kind) {
      case 'department':
        return this.countries().map((c) => ({ value: String(c.id), label: c.nombre }));
      case 'city':
        return this.departments().map((d) => ({ value: String(d.id), label: d.nombre }));
      case 'zone':
        return this.cities().map((c) => ({ value: String(c.id), label: c.nombre }));
      case 'subzone':
        return this.zones().map((z) => ({ value: String(z.id), label: z.nombre }));
      case 'country':
      case null:
        return [];
      default: {
        const exhaustive: never = kind;
        return exhaustive;
      }
    }
  });

  /**
   * @description Etiqueta del campo padre según el tipo de catálogo abierto.
   */
  protected readonly parentLabel = computed(() => {
    const kind = this.modalKind();
    switch (kind) {
      case 'department':
        return 'País *';
      case 'city':
        return 'Departamento *';
      case 'zone':
        return 'Ciudad *';
      case 'subzone':
        return 'Zona *';
      case 'country':
      case null:
        return '';
      default: {
        const exhaustive: never = kind;
        return exhaustive;
      }
    }
  });

  /**
   * @description Etiqueta del campo código (`Código DANE` para ciudades).
   */
  protected readonly codeLabel = computed(() =>
    this.modalKind() === 'city' ? 'Código DANE *' : 'Código *',
  );

  /**
   * @description Título del modal activo.
   */
  protected readonly modalTitle = computed(() => {
    const kind = this.modalKind();
    const action = this.editingId() ? 'Editar' : 'Crear';
    switch (kind) {
      case 'country':
        return `${action} país`;
      case 'department':
        return `${action} departamento`;
      case 'city':
        return `${action} ciudad`;
      case 'zone':
        return `${action} zona`;
      case 'subzone':
        return `${action} subzona`;
      case null:
        return '';
      default: {
        const exhaustive: never = kind;
        return exhaustive;
      }
    }
  });

  /**
   * @function toggle
   * @description Abre o cierra uno de los acordeones geográficos y carga datos del backend si aplica.
   * @param kind Catálogo a alternar.
   */
  protected toggle(kind: GeoKind): void {
    const willOpen = !this.openMap()[kind];
    this.openMap.update((current) => ({ ...current, [kind]: willOpen }));
    if (!willOpen) {
      return;
    }

    if (kind === 'country' && this.countries().length === 0) {
      this.loadCountries();
    } else if (kind === 'department' && this.departments().length === 0) {
      this.loadDepartments();
    } else if (kind === 'city' && this.cities().length === 0) {
      this.loadCities();
    }
  }

  /**
   * @function openModal
   * @description Abre el modal para crear o editar un registro geográfico.
   * @param kind Catálogo destino.
   * @param id Identificador existente al editar. Opcional.
   */
  protected openModal(kind: GeoKind, id?: number): void {
    this.notice.set(null);
    this.modalKind.set(kind);
    this.editingId.set(id ?? null);

    if (kind === 'department' && this.countries().length === 0) {
      this.loadCountries();
    } else if (kind === 'city' && this.departments().length === 0) {
      this.loadDepartments();
    } else if (kind === 'zone' && this.cities().length === 0) {
      this.loadCities();
    }

    if (id === undefined) {
      this.nombre.set('');
      this.codigo.set('');
      this.parentId.set('');
      this.activo.set(true);
      return;
    }

    switch (kind) {
      case 'country': {
        const item = this.countries().find((x) => x.id === id);
        if (item) {
          this.nombre.set(item.nombre);
          this.codigo.set(item.codigo);
          this.activo.set(item.activo);
        }
        break;
      }
      case 'department': {
        const item = this.departments().find((x) => x.id === id);
        if (item) {
          this.nombre.set(item.nombre);
          this.codigo.set(item.codigo);
          this.parentId.set(String(item.pais.id));
          this.activo.set(item.activo);
        }
        break;
      }
      case 'city': {
        const item = this.cities().find((x) => x.id === id);
        if (item) {
          this.nombre.set(item.nombre);
          this.codigo.set(item.codigoDane);
          this.parentId.set(String(item.departamento.id));
          this.activo.set(item.activo);
        }
        break;
      }
      case 'zone': {
        const item = this.zones().find((x) => x.id === id);
        if (item) {
          this.nombre.set(item.nombre);
          this.codigo.set(item.codigo);
          this.parentId.set(String(item.ciudadId));
          this.activo.set(item.activo);
        }
        break;
      }
      case 'subzone': {
        const item = this.subzones().find((x) => x.id === id);
        if (item) {
          this.nombre.set(item.nombre);
          this.codigo.set(item.codigo);
          this.parentId.set(String(item.zonaId));
          this.activo.set(item.activo);
        }
        break;
      }
      default: {
        const exhaustive: never = kind;
        return exhaustive;
      }
    }
  }

  /**
   * @function closeModal
   * @description Cierra el modal de edición geográfica.
   */
  protected closeModal(): void {
    this.modalKind.set(null);
    this.editingId.set(null);
  }

  /**
   * @function save
   * @description Guarda el registro geográfico contra el backend real (país/departamento/ciudad)
   * o en demo (zona/subzona).
   */
  protected save(): void {
    const kind = this.modalKind();
    if (!kind || this.saving()) {
      return;
    }

    const nombre = this.nombre().trim();
    const codigo = this.codigo().trim();
    const parent = Number(this.parentId());
    if (!nombre || !codigo || (kind !== 'country' && !parent)) {
      this.notice.set('Completa los campos obligatorios antes de guardar.');
      return;
    }

    const id = this.editingId();
    if (kind === 'zone' || kind === 'subzone') {
      const saved =
        kind === 'zone'
          ? this.geo.saveZone({ ciudadId: parent, nombre, codigo, activo: this.activo() }, id ?? undefined)
          : this.geo.saveSubzone({ zonaId: parent, nombre, codigo, activo: this.activo() }, id ?? undefined);
      if (!saved) {
        this.notice.set('Contrato pendiente: el backend aún no publica endpoints de zonas/subzonas.');
        return;
      }
      this.closeModal();
      return;
    }

    this.saving.set(true);
    this.notice.set(null);

    if (kind === 'country') {
      const req$ = id
        ? this.geo.updateCountry(id, { nombre, codigo, activo: this.activo() })
        : this.geo.createCountry({ nombre, codigo });
      req$.subscribe({
        next: () => {
          this.saving.set(false);
          this.closeModal();
          this.loadCountries();
        },
        error: (err: unknown) => {
          this.saving.set(false);
          this.notice.set(messageFromHttpError(err, 'No se pudo guardar el país.'));
        },
      });
      return;
    }

    if (kind === 'department') {
      const req$ = id
        ? this.geo.updateDepartment(id, { pais: { id: parent }, nombre, codigo, activo: this.activo() })
        : this.geo.createDepartment({ pais: { id: parent }, nombre, codigo });
      req$.subscribe({
        next: () => {
          this.saving.set(false);
          this.closeModal();
          this.loadDepartments();
        },
        error: (err: unknown) => {
          this.saving.set(false);
          this.notice.set(messageFromHttpError(err, 'No se pudo guardar el departamento.'));
        },
      });
      return;
    }

    const req$ = id
      ? this.geo.updateCity(id, { departamento: { id: parent }, nombre, codigoDane: codigo, activo: this.activo() })
      : this.geo.createCity({ departamento: { id: parent }, nombre, codigoDane: codigo });
    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.loadCities();
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notice.set(messageFromHttpError(err, 'No se pudo guardar la ciudad.'));
      },
    });
  }

  /**
   * @function removalQuestion
   * @description Texto de confirmación antes de borrar un registro geográfico.
   * @param kind Catálogo destino.
   * @returns Pregunta que ve el administrador.
   */
  private removalQuestion(kind: GeoKind): string {
    switch (kind) {
      case 'country':
        return '¿Desea eliminar este país?';
      case 'department':
        return '¿Desea eliminar este departamento?';
      case 'city':
        return '¿Desea eliminar esta ciudad?';
      case 'zone':
        return '¿Desea eliminar esta zona?';
      case 'subzone':
        return '¿Desea eliminar esta subzona?';
      default: {
        const exhaustive: never = kind;
        return exhaustive;
      }
    }
  }

  /**
   * @function remove
   * @description Elimina un registro geográfico tras confirmación.
   * @param kind Catálogo destino.
   * @param id Identificador a eliminar.
   */
  protected remove(kind: GeoKind, id: number): void {
    if ((kind === 'zone' || kind === 'subzone') && this.zonesContractPending) {
      this.notice.set('Contrato pendiente: el backend aún no publica endpoints de zonas/subzonas.');
      return;
    }

    if (!confirm(this.removalQuestion(kind))) {
      return;
    }

    if (kind === 'zone') {
      this.geo.deleteZone(id);
      return;
    }

    if (kind === 'subzone') {
      this.geo.deleteSubzone(id);
      return;
    }

    this.notice.set(null);
    const req$ =
      kind === 'country'
        ? this.geo.deleteCountry(id)
        : kind === 'department'
          ? this.geo.deleteDepartment(id)
          : this.geo.deleteCity(id);
    req$.subscribe({
      next: () => {
        if (kind === 'country') {
          this.loadCountries();
        } else if (kind === 'department') {
          this.loadDepartments();
        } else {
          this.loadCities();
        }
      },
      error: (err: unknown) => {
        this.notice.set(messageFromHttpError(err, 'No se pudo eliminar el registro.'));
      },
    });
  }

  /**
   * @function cityName
   * @description Resuelve el nombre de una ciudad por identificador.
   * @param id Identificador de la ciudad.
   * @returns Nombre de la ciudad o guion.
   */
  protected cityName(id: number): string {
    return this.cities().find((x) => x.id === id)?.nombre ?? '—';
  }

  /**
   * @function zoneName
   * @description Resuelve el nombre de una zona por identificador.
   * @param id Identificador de la zona.
   * @returns Nombre de la zona o guion.
   */
  protected zoneName(id: number): string {
    return this.zones().find((x) => x.id === id)?.nombre ?? '—';
  }

  private loadCountries(): void {
    this.geo.getCountries().subscribe({
      next: (res) => this.countries.set(res.data ?? []),
      error: (err: unknown) => this.notice.set(messageFromHttpError(err, 'No se pudieron cargar los países.')),
    });
  }

  private loadDepartments(): void {
    this.geo.getDepartments().subscribe({
      next: (res) => this.departments.set(res.data ?? []),
      error: (err: unknown) =>
        this.notice.set(messageFromHttpError(err, 'No se pudieron cargar los departamentos.')),
    });
  }

  private loadCities(): void {
    this.geo.getCities().subscribe({
      next: (res) => this.cities.set(res.data ?? []),
      error: (err: unknown) => this.notice.set(messageFromHttpError(err, 'No se pudieron cargar las ciudades.')),
    });
  }
}
