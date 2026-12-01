import type { ApiResponse } from './api-response.model';

/**
 * @interface Country
 * @description País registrado en el backend (`/api/pais`).
 */
export interface Country {
  /**
   * @description Identificador único del país.
   */
  id: number;

  /**
   * @description Nombre visible del país.
   */
  nombre: string;

  /**
   * @description Código del país.
   */
  codigo: string;

  /**
   * @description Indica si el país está activo.
   */
  activo: boolean;
}

/**
 * @interface CreateCountryDTO
 * @description Cuerpo para crear un país (`POST /api/pais`).
 */
export interface CreateCountryDTO {
  nombre: string;
  codigo: string;
}

/**
 * @interface UpdateCountryDTO
 * @description Cuerpo para actualizar un país (`PUT /api/pais/{id}`).
 */
export interface UpdateCountryDTO extends CreateCountryDTO {
  activo: boolean;
}

/**
 * @interface Department
 * @description Departamento registrado en el backend (`/api/departamento`).
 */
export interface Department {
  /**
   * @description Identificador único del departamento.
   */
  id: number;

  /**
   * @description País al que pertenece el departamento.
   */
  pais: Country;

  /**
   * @description Nombre visible del departamento.
   */
  nombre: string;

  /**
   * @description Código del departamento.
   */
  codigo: string;

  /**
   * @description Indica si el departamento está activo.
   */
  activo: boolean;
}

/**
 * @interface CreateDepartmentDTO
 * @description Cuerpo para crear un departamento (`POST /api/departamento`).
 */
export interface CreateDepartmentDTO {
  pais: { id: number };
  nombre: string;
  codigo: string;
}

/**
 * @interface UpdateDepartmentDTO
 * @description Cuerpo para actualizar un departamento (`PUT /api/departamento/{id}`).
 */
export interface UpdateDepartmentDTO extends CreateDepartmentDTO {
  activo: boolean;
}

/**
 * @interface City
 * @description Ciudad registrada en el backend (`/api/ciudad`).
 */
export interface City {
  /**
   * @description Identificador único de la ciudad.
   */
  id: number;

  /**
   * @description Departamento al que pertenece la ciudad.
   */
  departamento: Department;

  /**
   * @description Nombre visible de la ciudad.
   */
  nombre: string;

  /**
   * @description Código DANE de la ciudad.
   */
  codigoDane: string;

  /**
   * @description Indica si la ciudad está activa.
   */
  activo: boolean;
}

/**
 * @interface CreateCityDTO
 * @description Cuerpo para crear una ciudad (`POST /api/ciudad`).
 */
export interface CreateCityDTO {
  departamento: { id: number };
  nombre: string;
  codigoDane: string;
}

/**
 * @interface UpdateCityDTO
 * @description Cuerpo para actualizar una ciudad (`PUT /api/ciudad/{id}`).
 */
export interface UpdateCityDTO extends CreateCityDTO {
  activo: boolean;
}

/**
 * @interface Zone
 * @description Zona operativa asociada a una ciudad. Contrato backend pendiente.
 */
export interface Zone {
  id: number;
  ciudadId: number;
  nombre: string;
  codigo: string;
  activo: boolean;
}

/**
 * @interface Subzone
 * @description Subzona o punto de referencia asociado a una zona. Contrato backend pendiente.
 */
export interface Subzone {
  id: number;
  zonaId: number;
  nombre: string;
  codigo: string;
  activo: boolean;
}

export type CountryListResponse = ApiResponse<Country[]>;
export type CountryResponse = ApiResponse<Country>;
export type DepartmentListResponse = ApiResponse<Department[]>;
export type DepartmentResponse = ApiResponse<Department>;
export type DepartmentParamsResponse = ApiResponse<{ paises: Country[] }>;
export type CityListResponse = ApiResponse<City[]>;
export type CityResponse = ApiResponse<City>;
export type CityParamsResponse = ApiResponse<{ departamentos: Department[] }>;
