import { http } from '../http';
import { 
  ContenedorEntity, 
  CreateContenedorDto
} from '../../api';

// Usar los tipos generados de la API
export type Contenedor = ContenedorEntity;
export type CreateContenedor = CreateContenedorDto;

export interface ContenedorListParams {
  // Paginación
  page?: number;
  pageSize?: number;
  sort?: string;
  
  // Filtros de búsqueda
  codigo?: string;
  navieraId?: number;
  estado?: string;
  tipo?: string;
  
  // Filtros de fecha
  desde?: string;
  hasta?: string;
  desdeEtd?: string;
  hastaEtd?: string;
  
  // Búsqueda textual
  search?: string;
}

export interface UpdateContenedorDto extends Partial<CreateContenedorDto> {
  id: number;
  estado?: string;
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
 * Servicio simplificado para la gestión de contenedores
 */
class ContenedorService {
  private readonly baseUrl = '/contenedores';

  /**
   * Obtener lista paginada de contenedores con filtros
   */
  async list(params: ContenedorListParams = {}): Promise<PagedResponse<Contenedor>> {
    const queryString = new URLSearchParams();
    
    // Agregar parámetros de paginación
    if (params.page) queryString.set('page', params.page.toString());
    if (params.pageSize) queryString.set('pageSize', params.pageSize.toString());
    if (params.sort) queryString.set('sort', params.sort);
    
    // Agregar filtros específicos para búsqueda parcial
    if (params.codigo) queryString.set('codigo', params.codigo);
    if (params.navieraId) queryString.set('navieraId', params.navieraId.toString());
    if (params.estado) queryString.set('estado', params.estado);
    if (params.tipo) queryString.set('tipo', params.tipo);
    
    // Filtros de fecha
    if (params.desde) queryString.set('desde', params.desde);
    if (params.hasta) queryString.set('hasta', params.hasta);
    if (params.desdeEtd) queryString.set('desdeEtd', params.desdeEtd);
    if (params.hastaEtd) queryString.set('hastaEtd', params.hastaEtd);
    
    // Búsqueda textual general
    if (params.search) queryString.set('search', params.search);
    
    const queryParams = queryString.toString();
    const url = queryParams ? `${this.baseUrl}?${queryParams}` : this.baseUrl;
    
    console.log('🔍 ContenedorService.list - URL:', url);
    console.log('🔍 ContenedorService.list - Params:', params);
    
    const response = await http.get<PagedResponse<Contenedor>>(url);
    console.log('✅ ContenedorService.list - Response:', response.data);
    return response.data;
  }

  /**
   * Obtener contenedor por ID con relaciones
   */
  async getById(id: number, includeRelations = true): Promise<Contenedor> {
    const url = `${this.baseUrl}/${id}${includeRelations ? '?include=naviera,gastos,ingresos' : ''}`;
    const response = await http.get<Contenedor>(url);
    return response.data;
  }

  /**
   * Crear nuevo contenedor - POST /contenedores
   * 
   * Implementación simplificada que delega validaciones al backend.
   * Solo realiza normalización básica en frontend.
   * 
   * @param data - Datos para crear el contenedor
   * @returns Promise<Contenedor> - Contenedor creado
   */
  async create(data: CreateContenedor): Promise<Contenedor> {
    try {
      console.log('🚀 ContenedorService.create - Data enviada:', data);
      console.log('🔧 ContenedorService.create - this.baseUrl:', this.baseUrl);
      console.log('🔧 ContenedorService.create - typeof this:', typeof this);
      console.log('🔧 ContenedorService.create - this instanceof ContenedorService:', this instanceof ContenedorService);
      
      // === VALIDACIÓN BÁSICA ===
      if (!data.codigo || data.codigo.trim() === '') {
        throw new Error('El código del contenedor es obligatorio');
      }
      
      // === PREPARAR PAYLOAD ===
      const payload: CreateContenedor = {
        ...data,
        codigo: data.codigo.toUpperCase().trim(),
        naviera: data.naviera?.trim() || undefined,
        buque: data.buque?.trim() || undefined,
        estado: data.estado?.toUpperCase().trim() || undefined,
      };
      
      // Remover campos vacíos
      Object.keys(payload).forEach(key => {
        const value = payload[key as keyof CreateContenedor];
        if (value === undefined || value === null || value === '') {
          delete payload[key as keyof CreateContenedor];
        }
      });
      
      console.log('📤 ContenedorService.create - Payload:', payload);
      console.log('🌐 ContenedorService.create - this.baseUrl:', this.baseUrl);
      console.log('🌐 ContenedorService.create - Using URL:', '/contenedores');
      
      // === LLAMADA A LA API ===
      // Usar URL hardcodeada temporalmente para debug
      const response = await http.post<Contenedor>('/contenedores', payload);
      
      console.log('✅ ContenedorService.create - Éxito:', response.data);
      return response.data;
      
    } catch (error: any) {
      console.error('❌ ContenedorService.create - Error:', error);
      
      if (error.response) {
        const { status, data: errorData } = error.response;
        const message = errorData?.message || errorData?.error || 'Error desconocido';
        
        switch (status) {
          case 400:
            throw new Error(`Error de validación: ${message}`);
          case 401:
            throw new Error('No autorizado. Inicia sesión nuevamente.');
          case 403:
            throw new Error('Sin permisos. Solo usuarios ADMIN pueden crear contenedores.');
          case 409:
            throw new Error(`Código duplicado: ${message}`);
          case 422:
            throw new Error(`Datos inválidos: ${message}`);
          case 500:
            throw new Error('Error del servidor. Intenta más tarde.');
          default:
            throw new Error(`Error ${status}: ${message}`);
        }
      }
      
      throw new Error(`Error: ${error.message}`);
    }
  }

  /**
   * Actualizar contenedor existente
   */
  async update(id: number, data: UpdateContenedorDto): Promise<Contenedor> {
    try {
      console.log(`🔄 ContenedorService.update - ID: ${id}`);
      const response = await http.put<Contenedor>(`${this.baseUrl}/${id}`, data);
      console.log('✅ ContenedorService.update - Éxito');
      return response.data;
    } catch (error: any) {
      console.error('❌ ContenedorService.update - Error:', error.message);
      
      if (error.response) {
        console.error('📋 Response Status:', error.response.status);
        console.error('📋 Response Data:', JSON.stringify(error.response.data, null, 2));
        
        // Log específico para error 400
        if (error.response.status === 400) {
          console.error('🚨 ERROR 400 - Bad Request:');
          console.error('  - Message:', error.response.data?.message);
          console.error('  - Error:', error.response.data?.error);
        }
      }
      
      throw error;
    }
  }

  /**
   * Eliminar contenedor
   */
  async delete(id: number): Promise<void> {
    try {
      const base = this.baseUrl || '/contenedores';
      const url = `${base}/${id}`;
      console.log('🚀 ContenedorService.delete - URL:', url);
      await http.delete(url);
      console.log('✅ ContenedorService.delete - Success');
    } catch (error) {
      console.error('❌ ContenedorService.delete - Error:', error);
      throw error;
    }
  }

  /**
   * Búsqueda avanzada con múltiples filtros
   */
  async search(query: string, filters: Partial<ContenedorListParams> = {}): Promise<PagedResponse<Contenedor>> {
    return this.list({
      ...filters,
      search: query
    });
  }

  /**
   * Obtener contenedores por estado específico
   */
  async getByEstado(estado: string, params: Partial<ContenedorListParams> = {}): Promise<PagedResponse<Contenedor>> {
    return this.list({
      ...params,
      estado
    });
  }

  /**
   * Buscar contenedor por código exacto (para validar unicidad)
   */
  async buscarPorCodigo(codigo: string): Promise<Contenedor | null> {
    try {
      console.log('🔍 ContenedorService.buscarPorCodigo - Código:', codigo);
      const response = await http.get<Contenedor>(`${this.baseUrl}/buscar/${codigo.trim()}`);
      console.log('✅ ContenedorService.buscarPorCodigo - Encontrado:', response.data);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.log('ℹ️ ContenedorService.buscarPorCodigo - No encontrado');
        return null; // Código no encontrado
      }
      console.error('❌ ContenedorService.buscarPorCodigo - Error:', error);
      throw error; // Otros errores
    }
  }

  /**
   * Cambiar estado de contenedor
   */
  async cambiarEstado(id: number, nuevoEstado: string, observaciones?: string): Promise<Contenedor> {
    const response = await http.patch<Contenedor>(`${this.baseUrl}/${id}/estado`, {
      estado: nuevoEstado,
      observaciones
    });
    return response.data;
  }

  /**
   * Exportar contenedores a CSV/Excel
   */
  async export(formato: 'csv' | 'excel', filtros: ContenedorListParams = {}): Promise<Blob> {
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
   * Obtener próximas llegadas (placeholder para compatibilidad)
   */
  async getProximasLlegadas(dias: number = 7): Promise<Contenedor[]> {
    try {
      const response = await http.get<Contenedor[]>(`${this.baseUrl}/proximas-llegadas?dias=${dias}`);
      return response.data;
    } catch (error) {
      console.error('❌ ContenedorService.getProximasLlegadas - Error:', error);
      // Retornar array vacío si el endpoint no existe
      return [];
    }
  }

  /**
   * Obtener estadísticas de contenedores (placeholder para compatibilidad)
   */
  async getEstadisticas(): Promise<any> {
    try {
      const response = await http.get(`${this.baseUrl}/estadisticas`);
      return response.data;
    } catch (error) {
      console.error('❌ ContenedorService.getEstadisticas - Error:', error);
      // Retornar estadísticas vacías si el endpoint no existe
      return {
        total: 0,
        porEstado: {},
        tendencias: {}
      };
    }
  }

  /**
   * Actualización masiva de estado (placeholder para compatibilidad)
   */
  async bulkUpdateEstado(ids: number[], estado: string): Promise<void> {
    try {
      await http.patch(`${this.baseUrl}/bulk/estado`, {
        ids,
        estado
      });
    } catch (error) {
      console.error('❌ ContenedorService.bulkUpdateEstado - Error:', error);
      throw error;
    }
  }
}

// Instancia única del servicio
export const contenedorService = new ContenedorService();
export default contenedorService;
export { ContenedorService };
