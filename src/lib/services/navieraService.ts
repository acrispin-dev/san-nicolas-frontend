import { http } from '../http';

// Tipos para navieras
export interface Naviera {
  id: number;
  codigo: string;
  nombre: string;
  pais?: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNavieraDto {
  codigo: string;
  nombre: string;
  pais?: string;
}

export interface UpdateNavieraDto extends Partial<CreateNavieraDto> {
  activo?: boolean;
}

export interface PagedResponse<T> {
  data: T[];
  meta: {
    page: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

/**
 * Servicio para la gestión de navieras
 * Parte del bounded context de catálogos
 */
class NavieraService {
  private readonly baseUrl = '/catalogos/navieras';

  /**
   * Obtener lista de navieras
   */
  async list(params: {
    page?: number;
    pageSize?: number;
    activo?: boolean;
    search?: string;
  } = {}): Promise<PagedResponse<Naviera>> {
    const queryString = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryString.set(key, value.toString());
      }
    });
    
    const queryParams = queryString.toString();
    const url = queryParams ? `${this.baseUrl}?${queryParams}` : this.baseUrl;
    const response = await http.get<PagedResponse<Naviera>>(url);
    return response.data;
  }

  /**
   * Obtener naviera por ID
   */
  async getById(id: number): Promise<Naviera> {
    const response = await http.get<Naviera>(`${this.baseUrl}/${id}`);
    return response.data;
  }

  /**
   * Crear nueva naviera
   */
  async create(data: CreateNavieraDto): Promise<Naviera> {
    const response = await http.post<Naviera>(this.baseUrl, data);
    return response.data;
  }

  /**
   * Actualizar naviera
   */
  async update(id: number, data: UpdateNavieraDto): Promise<Naviera> {
    const response = await http.put<Naviera>(`${this.baseUrl}/${id}`, data);
    return response.data;
  }

  /**
   * Eliminar naviera
   */
  async delete(id: number): Promise<void> {
    await http.delete(`${this.baseUrl}/${id}`);
  }

  /**
   * Obtener navieras activas para selects
   */
  async getActivas(): Promise<Naviera[]> {
    const response = await this.list({
      activo: true,
      pageSize: 200
    });
    return response.data;
  }

  /**
   * Buscar navieras por nombre o código
   */
  async search(query: string): Promise<Naviera[]> {
    const response = await this.list({
      search: query,
      pageSize: 50
    });
    return response.data;
  }
}

// Instancia única del servicio
export const navieraService = new NavieraService();
export default navieraService;
