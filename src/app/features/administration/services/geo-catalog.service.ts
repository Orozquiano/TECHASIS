import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { map, Observable } from 'rxjs';
import { APP_ENVIRONMENT } from '../../../core/config/app-environment';
import type {
  ApiResponse,
  CityListResponse,
  CityParamsResponse,
  CityResponse,
  CountryListResponse,
  CountryResponse,
  CreateCityDTO,
  CreateCountryDTO,
  CreateDepartmentDTO,
  DepartmentListResponse,
  DepartmentParamsResponse,
  DepartmentResponse,
  Subzone,
  UpdateCityDTO,
  UpdateCountryDTO,
  UpdateDepartmentDTO,
  Zone,
} from '../../../core/models';

const DEMO_ZONES: Zone[] = [
  { id: 1, ciudadId: 1, nombre: 'Urbana', codigo: 'URB', activo: true },
  { id: 2, ciudadId: 1, nombre: 'Perimetral', codigo: 'PER', activo: true },
];

const DEMO_SUBZONES: Subzone[] = [
  { id: 1, zonaId: 1, nombre: 'Mall Plaza', codigo: 'MPZ', activo: true },
  { id: 2, zonaId: 1, nombre: 'Valle del Lili', codigo: 'VDL', activo: true },
  { id: 3, zonaId: 2, nombre: 'Pance', codigo: 'PNC', activo: true },
];

/**
 * @class GeoCatalogService
 * @description Consume los endpoints reales de países (`/api/pais`), departamentos (`/api/departamento`)
 * y ciudades (`/api/ciudad`). Zonas y subzonas siguen en memoria para demo por contrato pendiente.
 */
@Injectable({ providedIn: 'root' })
export class GeoCatalogService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private nextLocalId = 100;

  /**
   * @description true cuando zonas y subzonas no tienen endpoints documentados en ambiente real.
   */
  readonly zonesContractPending = !this.env.useMockApi;

  /**
   * @description Zonas operativas en memoria para demo.
   */
  readonly zones = signal<Zone[]>(this.env.useMockApi ? DEMO_ZONES.map((x) => ({ ...x })) : []);

  /**
   * @description Subzonas en memoria para demo.
   */
  readonly subzones = signal<Subzone[]>(this.env.useMockApi ? DEMO_SUBZONES.map((x) => ({ ...x })) : []);

  /**
   * @function getCountries
   * @description Lista los países registrados.
   * @returns Observable con la lista de países.
   */
  getCountries(): Observable<CountryListResponse> {
    return this.requireData(this.http.get<CountryListResponse>(`${this.env.apiUrl}/pais`));
  }

  /**
   * @function createCountry
   * @description Crea un país en el backend.
   * @param body Datos del país.
   * @returns Observable con el país creado.
   */
  createCountry(body: CreateCountryDTO): Observable<CountryResponse> {
    return this.requireData(this.http.post<CountryResponse>(`${this.env.apiUrl}/pais`, body));
  }

  /**
   * @function updateCountry
   * @description Actualiza un país existente.
   * @param id Identificador del país.
   * @param body Datos actualizados.
   * @returns Observable con el país actualizado.
   */
  updateCountry(id: number, body: UpdateCountryDTO): Observable<CountryResponse> {
    return this.requireData(this.http.put<CountryResponse>(`${this.env.apiUrl}/pais/${id}`, body));
  }

  /**
   * @function deleteCountry
   * @description Elimina un país por identificador.
   * @param id Identificador del país.
   * @returns Observable con el resultado de eliminación.
   */
  deleteCountry(id: number): Observable<ApiResponse<null>> {
    return this.requireSuccess(this.http.delete<ApiResponse<null>>(`${this.env.apiUrl}/pais/${id}`));
  }

  /**
   * @function getDepartmentParams
   * @description Obtiene los países habilitados para crear departamentos.
   * @returns Observable con los parámetros de departamentos.
   */
  getDepartmentParams(): Observable<DepartmentParamsResponse> {
    return this.requireData(
      this.http.get<DepartmentParamsResponse>(`${this.env.apiUrl}/departamento/parametros-departamentos`),
    );
  }

  /**
   * @function getDepartments
   * @description Lista los departamentos registrados.
   * @returns Observable con la lista de departamentos.
   */
  getDepartments(): Observable<DepartmentListResponse> {
    return this.requireData(this.http.get<DepartmentListResponse>(`${this.env.apiUrl}/departamento`));
  }

  /**
   * @function createDepartment
   * @description Crea un departamento en el backend.
   * @param body Datos del departamento.
   * @returns Observable con el departamento creado.
   */
  createDepartment(body: CreateDepartmentDTO): Observable<DepartmentResponse> {
    return this.requireData(this.http.post<DepartmentResponse>(`${this.env.apiUrl}/departamento`, body));
  }

  /**
   * @function updateDepartment
   * @description Actualiza un departamento existente.
   * @param id Identificador del departamento.
   * @param body Datos actualizados.
   * @returns Observable con el departamento actualizado.
   */
  updateDepartment(id: number, body: UpdateDepartmentDTO): Observable<DepartmentResponse> {
    return this.requireData(this.http.put<DepartmentResponse>(`${this.env.apiUrl}/departamento/${id}`, body));
  }

  /**
   * @function deleteDepartment
   * @description Elimina un departamento por identificador.
   * @param id Identificador del departamento.
   * @returns Observable con el resultado de eliminación.
   */
  deleteDepartment(id: number): Observable<ApiResponse<null>> {
    return this.requireSuccess(this.http.delete<ApiResponse<null>>(`${this.env.apiUrl}/departamento/${id}`));
  }

  /**
   * @function getCityParams
   * @description Obtiene los departamentos habilitados para crear ciudades.
   * @returns Observable con los parámetros de ciudades.
   */
  getCityParams(): Observable<CityParamsResponse> {
    return this.requireData(this.http.get<CityParamsResponse>(`${this.env.apiUrl}/ciudad/parametros-ciudades`));
  }

  /**
   * @function getCities
   * @description Lista las ciudades registradas.
   * @returns Observable con la lista de ciudades.
   */
  getCities(): Observable<CityListResponse> {
    return this.requireData(this.http.get<CityListResponse>(`${this.env.apiUrl}/ciudad`));
  }

  /**
   * @function createCity
   * @description Crea una ciudad en el backend.
   * @param body Datos de la ciudad.
   * @returns Observable con la ciudad creada.
   */
  createCity(body: CreateCityDTO): Observable<CityResponse> {
    return this.requireData(this.http.post<CityResponse>(`${this.env.apiUrl}/ciudad`, body));
  }

  /**
   * @function updateCity
   * @description Actualiza una ciudad existente.
   * @param id Identificador de la ciudad.
   * @param body Datos actualizados.
   * @returns Observable con la ciudad actualizada.
   */
  updateCity(id: number, body: UpdateCityDTO): Observable<CityResponse> {
    return this.requireData(this.http.put<CityResponse>(`${this.env.apiUrl}/ciudad/${id}`, body));
  }

  /**
   * @function deleteCity
   * @description Elimina una ciudad por identificador.
   * @param id Identificador de la ciudad.
   * @returns Observable con el resultado de eliminación.
   */
  deleteCity(id: number): Observable<ApiResponse<null>> {
    return this.requireSuccess(this.http.delete<ApiResponse<null>>(`${this.env.apiUrl}/ciudad/${id}`));
  }

  /**
   * @function saveZone
   * @description Crea o actualiza una zona en memoria (modo demo).
   * @param draft Datos de la zona.
   * @param id Identificador existente al editar. Opcional.
   * @returns true si se guardó en demo.
   */
  saveZone(draft: Omit<Zone, 'id'>, id?: number): boolean {
    if (this.zonesContractPending) {
      return false;
    }
    if (id !== undefined) {
      this.zones.update((items) => items.map((x) => (x.id === id ? { ...draft, id } : x)));
      return true;
    }
    this.nextLocalId += 1;
    this.zones.update((items) => [...items, { ...draft, id: this.nextLocalId }]);
    return true;
  }

  /**
   * @function deleteZone
   * @description Elimina una zona en modo demo.
   * @param id Identificador de la zona.
   * @returns true si se eliminó en demo.
   */
  deleteZone(id: number): boolean {
    if (this.zonesContractPending) {
      return false;
    }
    this.zones.update((items) => items.filter((x) => x.id !== id));
    return true;
  }

  /**
   * @function saveSubzone
   * @description Crea o actualiza una subzona en memoria (modo demo).
   * @param draft Datos de la subzona.
   * @param id Identificador existente al editar. Opcional.
   * @returns true si se guardó en demo.
   */
  saveSubzone(draft: Omit<Subzone, 'id'>, id?: number): boolean {
    if (this.zonesContractPending) {
      return false;
    }
    if (id !== undefined) {
      this.subzones.update((items) => items.map((x) => (x.id === id ? { ...draft, id } : x)));
      return true;
    }
    this.nextLocalId += 1;
    this.subzones.update((items) => [...items, { ...draft, id: this.nextLocalId }]);
    return true;
  }

  /**
   * @function deleteSubzone
   * @description Elimina una subzona en modo demo.
   * @param id Identificador de la subzona.
   * @returns true si se eliminó en demo.
   */
  deleteSubzone(id: number): boolean {
    if (this.zonesContractPending) {
      return false;
    }
    this.subzones.update((items) => items.filter((x) => x.id !== id));
    return true;
  }

  /**
   * @function requireData
   * @description Rechaza un envelope con success false o sin payload, igual que el resto de administración.
   * @param source Respuesta HTTP del catálogo geográfico.
   * @returns Observable con el envelope exitoso.
   */
  private requireData<T>(source: Observable<ApiResponse<T>>): Observable<ApiResponse<T>> {
    return source.pipe(
      map((res) => {
        if (!res.success || !res.data) {
          throw res;
        }
        return res;
      }),
    );
  }

  /**
   * @function requireSuccess
   * @description Rechaza un envelope de eliminación cuando el backend marca success false.
   * @param source Respuesta HTTP de la eliminación.
   * @returns Observable con el envelope exitoso.
   */
  private requireSuccess(source: Observable<ApiResponse<null>>): Observable<ApiResponse<null>> {
    return source.pipe(
      map((res) => {
        if (!res.success) {
          throw res;
        }
        return res;
      }),
    );
  }
}
