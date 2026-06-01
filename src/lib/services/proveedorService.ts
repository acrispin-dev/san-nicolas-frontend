import { http } from '../http';

// Tipos basados en la documentación de la API de proveedores
export interface Proveedor {
  id: number;
  nombre: string;
  razonSocial?: string;
  ruc?: string;
  telefono?: string;
  email?: string;
  direccion?: {
    direccion?: string;
    distrito?: string;
    provincia?: string;
    departamento?: string;
    codigoPostal?: string;
  };
  tipo: 'TRANSPORTE' | 'ADUANA' | 'PUERTO' | 'ALMACEN' | 'DOCUMENTACION' | 'OTROS';
  categoria: 'PRINCIPAL' | 'SECUNDARIO' | 'OCASIONAL';
  observaciones?: string;
  activo: boolean;
  limiteCredito?: number;
  monedaCredito: string;
  createdAt: string;
  updatedAt: string;
  // Campos calculados
  totalGastos?: number;
  gastosCount?: number;
  ultimoGasto?: string;
}

export interface ProveedorListParams {
  // Paginación
  page?: number;
  pageSize?: number;
  sort?: string;
  
  // Filtros
  nombre?: string;
  ruc?: string;
  tipo?: string;
  categoria?: string;
  activo?: boolean;
  
  // Búsqueda textual
  search?: string;
}

export interface CreateProveedorDto {
  nombre: string;
  razonSocial?: string;
  ruc?: string;
  telefono?: string;
  email?: string;
  direccion?: {
    direccion?: string;
    distrito?: string;
    provincia?: string;
    departamento?: string;
    codigoPostal?: string;
  };
  tipo: string;
  categoria: string;
  observaciones?: string;
  limiteCredito?: number;
  monedaCredito?: string;
}

export interface UpdateProveedorDto extends Partial<CreateProveedorDto> {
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
 * Servicio para la gestión de proveedores
 * Implementa todos los endpoints documentados en 05-PROVEEDORES-API.md
 */
class ProveedorService {
  private readonly baseUrl = '/proveedores';

  /**
   * Obtener lista paginada de proveedores con filtros
   */
  async list(params: ProveedorListParams = {}): Promise<PagedResponse<Proveedor>> {
    const queryString = new URLSearchParams();
    
    // Agregar parámetros
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryString.set(key, value.toString());
      }
    });
    
    const queryParams = queryString.toString();
    const url = queryParams ? `${this.baseUrl}?${queryParams}` : this.baseUrl;
    const response = await http.get<PagedResponse<Proveedor>>(url);
    return response.data;
  }

  /**
   * Obtener proveedor por ID
   */
  async getById(id: number): Promise<Proveedor> {
    const response = await http.get<Proveedor>(`${this.baseUrl}/${id}`);
    return response.data;
  }

  /**
   * Crear nuevo proveedor
   */
  async create(data: CreateProveedorDto): Promise<Proveedor> {
    const response = await http.post<Proveedor>(this.baseUrl, data);
    return response.data;
  }

  /**
   * Actualizar proveedor existente
   */
  async update(id: number, data: UpdateProveedorDto): Promise<Proveedor> {
    const response = await http.put<Proveedor>(`${this.baseUrl}/${id}`, data);
    return response.data;
  }

  /**
   * Eliminar proveedor (desactivar)
   */
  async delete(id: number): Promise<void> {
    await http.delete(`${this.baseUrl}/${id}`);
  }

  /**
   * Activar/Desactivar proveedor
   */
  async toggleActivo(id: number, activo: boolean): Promise<Proveedor> {
    const response = await http.patch<Proveedor>(`${this.baseUrl}/${id}/estado`, { activo });
    return response.data;
  }

  /**
   * Búsqueda avanzada
   */
  async search(query: string, filtros: Partial<ProveedorListParams> = {}): Promise<PagedResponse<Proveedor>> {
    return this.list({
      ...filtros,
      search: query
    });
  }

  /**
   * Obtener proveedores por tipo
   */
  async getByTipo(tipo: string, activos = true): Promise<Proveedor[]> {
    const response = await this.list({
      tipo,
      activo: activos,
      pageSize: 100
    });
    return response.data;
  }

  /**
   * Obtener proveedores activos para selects/combos
   */
  async getActivos(): Promise<Proveedor[]> {
    const response = await this.list({
      activo: true,
      sort: 'nombre,asc',
      pageSize: 200
    });
    return response.data;
  }

  /**
   * Validar RUC
   */
  async validarRuc(ruc: string): Promise<{ valido: boolean; existe: boolean }> {
    const response = await http.get<{ valido: boolean; existe: boolean }>(`${this.baseUrl}/validar-ruc/${ruc}`);
    return response.data;
  }

  /**
   * Obtener estadísticas de proveedor
   */
  async getEstadisticas(id: number): Promise<{
    totalGastos: { PEN: number; USD: number };
    gastosPorMes: Array<{ mes: string; total: number }>;
    ultimosGastos: any[];
    promedioMensual: number;
  }> {
    const response = await http.get(`${this.baseUrl}/${id}/estadisticas`);
    return response.data;
  }

  /**
   * Obtener top proveedores por gastos
   */
  async getTopProveedores(limit = 10, filtros: {
    desde?: string;
    hasta?: string;
  } = {}): Promise<Array<{
    id: number;
    nombre: string;
    totalGastos: { PEN: number; USD: number };
    gastosCount: number;
  }>> {
    const queryString = new URLSearchParams();
    queryString.set('limit', limit.toString());
    
    Object.entries(filtros).forEach(([key, value]) => {
      if (value) {
        queryString.set(key, value);
      }
    });
    
    const response = await http.get(`${this.baseUrl}/top?${queryString.toString()}`);
    return response.data;
  }

  /**
   * Exportar proveedores
   */
  async export(formato: 'csv' | 'excel', filtros: ProveedorListParams = {}): Promise<Blob> {
    const queryString = new URLSearchParams();
    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryString.set(key, value.toString());
      }
    });
    
    const response = await http.get(`${this.baseUrl}/export/${formato}?${queryString.toString()}`, {
      responseType: 'blob'
    });
    
    return response.data;
  }

  /**
   * Obtener historial de gastos de un proveedor
   */
  async getHistorialGastos(id: number, params: {
    page?: number;
    pageSize?: number;
    desde?: string;
    hasta?: string;
  } = {}): Promise<PagedResponse<any>> {
    const queryString = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryString.set(key, value.toString());
      }
    });
    
    const queryParams = queryString.toString();
    const url = queryParams ? `${this.baseUrl}/${id}/gastos?${queryParams}` : `${this.baseUrl}/${id}/gastos`;
    const response = await http.get<PagedResponse<any>>(url);
    return response.data;
  }

  /**
   * Verificar disponibilidad de nombre
   */
  async verificarNombre(nombre: string, excludeId?: number): Promise<{ disponible: boolean }> {
    const params = new URLSearchParams({ nombre });
    if (excludeId) {
      params.set('excludeId', excludeId.toString());
    }
    
    const response = await http.get(`${this.baseUrl}/verificar-nombre?${params.toString()}`);
    return response.data;
  }
}

// Instancia única del servicio
export const proveedorService = new ProveedorService();
export default proveedorService;
