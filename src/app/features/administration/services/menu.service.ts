import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { APP_ENVIRONMENT } from '../../../core/config/app-environment';
import type { ApiResponse, CreateMenuDTO, MenuListResponse, MenuSingleResponse } from '../../../core/models';

/**
 * @class MenuService
 * @description Gestiona el CRUD de ítems de menú con las rutas confirmadas en Postman (`/api/menu`).
 */
@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);

  /**
   * @description La colección no guarda la respuesta de GET /api/menu/parametros-menus.
   */
  readonly paramsContract = 'pending' as const;

  /**
   * @function getMenus
   * @description Lista el menú autorizado.
   * @returns Ítems documentados en GET /api/menu.
   */
  getMenus(): Observable<MenuListResponse> {
    return this.http.get<MenuListResponse>(`${this.env.apiUrl}/menu`).pipe(
      map((res) => {
        if (!res.success || !res.data) {
          throw res;
        }
        return res;
      }),
    );
  }

  /**
   * @function getMenuById
   * @description Consulta un ítem por la ruta GET /api/menu/{id}.
   * La colección no guarda un ejemplo de respuesta; se usa la forma del listado.
   * @param id Identificador del menú.
   * @returns Ítem solicitado.
   */
  getMenuById(id: number): Observable<MenuSingleResponse> {
    return this.http.get<MenuSingleResponse>(`${this.env.apiUrl}/menu/${id}`).pipe(
      map((res) => {
        if (!res.success || !res.data) {
          throw res;
        }
        return res;
      }),
    );
  }

  /**
   * @function createMenu
   * @description Crea un ítem con POST /api/menu.
   * @param menu Datos documentados para la creación.
   * @returns Ítem creado. La colección no guarda el ejemplo de esta respuesta.
   */
  createMenu(menu: CreateMenuDTO): Observable<MenuSingleResponse> {
    return this.http.post<MenuSingleResponse>(`${this.env.apiUrl}/menu`, menu).pipe(
      map((res) => {
        if (!res.success || !res.data) {
          throw res;
        }
        return res;
      }),
    );
  }

  /**
   * @function updateMenu
   * @description Actualiza un ítem de menú con `PUT /api/menu/{id}`.
   * @param id Identificador del menú.
   * @param menu Datos actualizados del menú, incluyendo `activo`.
   * @returns Ítem actualizado.
   */
  updateMenu(id: number, menu: CreateMenuDTO & { activo: boolean }): Observable<MenuSingleResponse> {
    return this.http.put<MenuSingleResponse>(`${this.env.apiUrl}/menu/${id}`, menu).pipe(
      map((res) => {
        if (!res.success || !res.data) {
          throw res;
        }
        return res;
      }),
    );
  }

  /**
   * @function deleteMenu
   * @description Elimina un ítem de menú con `DELETE /api/menu/{id}`.
   * @param id Identificador del menú.
   * @returns Respuesta de eliminación.
   */
  deleteMenu(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.env.apiUrl}/menu/${id}`);
  }
}
