import { http } from '../http';
import {
    GastoEntity,
    CreateGastoDto,
    UpdateGastoDto,
    GastoListParams,
    PagedResponse,
    EstadisticasGastos,
    TopGastos,
    GastosPorCategoria,
    GastosPorContenedor,
    GastosLookup,
    ResumenPorPeriodo,
    CategoriaGasto,
    ContenedorLookup
} from '../../features/gastos/types';

/**
 * Servicio para la gestión de gastos
 * Implementa todos los endpoints documentados de la API de gastos
 */
class GastoService {
    private readonly baseUrl = '/gastos';

    /**
     * 1. Listar gastos con filtros y paginación
     * GET /gastos
     */
    async list(params: GastoListParams = {}): Promise<PagedResponse<GastoEntity>> {
        const queryString = new URLSearchParams();
        
        // Paginación
        if (params.page) queryString.set('page', params.page.toString());
        if (params.pageSize) queryString.set('pageSize', params.pageSize.toString());
        if (params.sort) queryString.set('sort', params.sort);
        
        // Filtros de búsqueda
        if (params.descripcion) queryString.set('descripcion', params.descripcion);
        if (params.categoriaId) queryString.set('categoriaId', params.categoriaId.toString());
        if (params.contenedorId) queryString.set('contenedorId', params.contenedorId.toString());
        
        // Filtros de fecha - usando nombres correctos según documentación
        if (params.fechaDesde) queryString.set('fechaDesde', params.fechaDesde);
        if (params.fechaHasta) queryString.set('fechaHasta', params.fechaHasta);
        
        // Compatibilidad con nombres alternativos
        if (params.desde && !params.fechaDesde) queryString.set('fechaDesde', params.desde);
        if (params.hasta && !params.fechaHasta) queryString.set('fechaHasta', params.hasta);
        
        // Filtros de monto
        if (params.montoMin !== undefined) queryString.set('montoMin', params.montoMin.toString());
        if (params.montoMax !== undefined) queryString.set('montoMax', params.montoMax.toString());
        
        const queryParams = queryString.toString();
        const url = queryParams ? `${this.baseUrl}?${queryParams}` : this.baseUrl;
        
        console.log('🔍 GastoService.list - URL:', url);
        console.log('🔍 GastoService.list - Params:', params);
        
        const response = await http.get<PagedResponse<GastoEntity>>(url);
        console.log('✅ GastoService.list - Response:', response.data);
        return response.data;
    }

    /**
     * 2. Obtener gasto por ID
     * GET /gastos/{id}
     */
    async getById(id: number): Promise<GastoEntity> {
        console.log(`🔍 GastoService.getById - ID: ${id}`);
        const response = await http.get<GastoEntity>(`${this.baseUrl}/${id}`);
        console.log('✅ GastoService.getById - Response:', response.data);
        return response.data;
    }

    /**
     * 3. Crear gasto
     * POST /gastos
     */
    async create(data: CreateGastoDto): Promise<GastoEntity> {
        try {
            // 🧹 Limpiar campos undefined antes de enviar
            const cleanData = Object.fromEntries(
                Object.entries(data).filter(([_, value]) => value !== undefined)
            ) as CreateGastoDto;
            
            // 📅 Asegurar formato correcto de fecha (ISO string)
            if (cleanData.fecha && !cleanData.fecha.includes('T')) {
                cleanData.fecha = cleanData.fecha + 'T00:00:00';
            }
            
            console.log('🚀 GastoService.create - Original data:', data);
            console.log('🧹 GastoService.create - Clean data:', cleanData);
            
            const response = await http.post<GastoEntity>(this.baseUrl, cleanData);
            console.log('✅ GastoService.create - Success:', response.data);
            return response.data;
        } catch (error: any) {
            console.error('❌ GastoService.create - Error:', error);
            console.error('❌ GastoService.create - Response data:', error.response?.data);
            console.error('❌ GastoService.create - Status:', error.response?.status);
            throw error;
        }
    }

    /**
     * 4. Actualizar gasto
     * PUT /gastos/{id}
     */
    async update(id: number, data: UpdateGastoDto): Promise<GastoEntity> {
        try {
            console.log(`🔄 GastoService.update - ID: ${id}, Data:`, data);
            const response = await http.put<GastoEntity>(`${this.baseUrl}/${id}`, data);
            console.log('✅ GastoService.update - Success:', response.data);
            return response.data;
        } catch (error) {
            console.error('❌ GastoService.update - Error:', error);
            throw error;
        }
    }

    /**
     * 5. Eliminar gasto
     * DELETE /gastos/{id}
     */
    async delete(id: number): Promise<void> {
        try {
            console.log(`🗑️ GastoService.delete - ID: ${id}`);
            await http.delete(`${this.baseUrl}/${id}`);
            console.log('✅ GastoService.delete - Success');
        } catch (error) {
            console.error('❌ GastoService.delete - Error:', error);
            throw error;
        }
    }

    /**
     * 6. Estadísticas generales de gastos
     * GET /gastos/stats
     */
    async getEstadisticas(params: {
        desde?: string;
        hasta?: string;
        categoriaId?: number;
        contenedorId?: number;
    } = {}): Promise<EstadisticasGastos> {
        const queryString = new URLSearchParams();
        
        if (params.desde) queryString.set('desde', params.desde);
        if (params.hasta) queryString.set('hasta', params.hasta);
        if (params.categoriaId) queryString.set('categoriaId', params.categoriaId.toString());
        if (params.contenedorId) queryString.set('contenedorId', params.contenedorId.toString());
        
        const queryParams = queryString.toString();
        const url = queryParams ? `${this.baseUrl}/stats?${queryParams}` : `${this.baseUrl}/stats`;
        
        console.log('📊 GastoService.getEstadisticas - URL:', url);
        const response = await http.get<EstadisticasGastos>(url);
        console.log('✅ GastoService.getEstadisticas - Response:', response.data);
        return response.data;
    }

    /**
     * 7. Top gastos por monto
     * GET /gastos/top
     */
    async getTopGastos(params: {
        limit?: number;
        desde?: string;
        hasta?: string;
    } = {}): Promise<TopGastos> {
        const queryString = new URLSearchParams();
        
        if (params.limit) queryString.set('limit', params.limit.toString());
        if (params.desde) queryString.set('desde', params.desde);
        if (params.hasta) queryString.set('hasta', params.hasta);
        
        const queryParams = queryString.toString();
        const url = queryParams ? `${this.baseUrl}/top?${queryParams}` : `${this.baseUrl}/top`;
        
        console.log('🏆 GastoService.getTopGastos - URL:', url);
        const response = await http.get<TopGastos>(url);
        return response.data;
    }

    /**
     * 8. Gastos por categoría (agrupados)
     * GET /gastos/por-categoria
     */
    async getGastosPorCategoria(params: {
        desde?: string;
        hasta?: string;
    } = {}): Promise<GastosPorCategoria> {
        const queryString = new URLSearchParams();
        
        if (params.desde) queryString.set('desde', params.desde);
        if (params.hasta) queryString.set('hasta', params.hasta);
        
        const queryParams = queryString.toString();
        const url = queryParams ? `${this.baseUrl}/por-categoria?${queryParams}` : `${this.baseUrl}/por-categoria`;
        
        console.log('📊 GastoService.getGastosPorCategoria - URL:', url);
        const response = await http.get<GastosPorCategoria>(url);
        return response.data;
    }

    /**
     * 9. Gastos por contenedor (agrupados)
     * GET /gastos/por-contenedor
     */
    async getGastosPorContenedor(params: {
        desde?: string;
        hasta?: string;
        limit?: number;
    } = {}): Promise<GastosPorContenedor> {
        const queryString = new URLSearchParams();
        
        if (params.desde) queryString.set('desde', params.desde);
        if (params.hasta) queryString.set('hasta', params.hasta);
        if (params.limit) queryString.set('limit', params.limit.toString());
        
        const queryParams = queryString.toString();
        const url = queryParams ? `${this.baseUrl}/por-contenedor?${queryParams}` : `${this.baseUrl}/por-contenedor`;
        
        console.log('📦 GastoService.getGastosPorContenedor - URL:', url);
        const response = await http.get<GastosPorContenedor>(url);
        return response.data;
    }

    /**
     * 10. Búsqueda por rango de fechas
     * GET /gastos/rango-fechas
     */
    async getRangoFechas(params: {
        desde: string;
        hasta: string;
        page?: number;
        pageSize?: number;
    }): Promise<PagedResponse<GastoEntity>> {
        const queryString = new URLSearchParams();
        
        queryString.set('desde', params.desde);
        queryString.set('hasta', params.hasta);
        if (params.page) queryString.set('page', params.page.toString());
        if (params.pageSize) queryString.set('pageSize', params.pageSize.toString());
        
        const url = `${this.baseUrl}/rango-fechas?${queryString.toString()}`;
        
        console.log('📅 GastoService.getRangoFechas - URL:', url);
        const response = await http.get<PagedResponse<GastoEntity>>(url);
        return response.data;
    }

    /**
     * 11. Búsqueda por rango de montos
     * GET /gastos/rango-montos
     */
    async getRangoMontos(params: {
        montoMin: number;
        montoMax: number;
        page?: number;
        pageSize?: number;
    }): Promise<PagedResponse<GastoEntity>> {
        const queryString = new URLSearchParams();
        
        queryString.set('montoMin', params.montoMin.toString());
        queryString.set('montoMax', params.montoMax.toString());
        if (params.page) queryString.set('page', params.page.toString());
        if (params.pageSize) queryString.set('pageSize', params.pageSize.toString());
        
        const url = `${this.baseUrl}/rango-montos?${queryString.toString()}`;
        
        console.log('💰 GastoService.getRangoMontos - URL:', url);
        const response = await http.get<PagedResponse<GastoEntity>>(url);
        return response.data;
    }

    /**
     * 12. Lookup de gastos
     * GET /gastos/lookup
     */
    async getLookup(field: 'concepto' | 'id' = 'concepto'): Promise<GastosLookup> {
        const queryString = new URLSearchParams();
        queryString.set('field', field);
        
        const url = `${this.baseUrl}/lookup?${queryString.toString()}`;
        
        console.log('🔍 GastoService.getLookup - URL:', url);
        const response = await http.get<GastosLookup>(url);
        return response.data;
    }

    /**
     * 13. Resumen por período
     * GET /gastos/resumen
     */
    async getResumen(params: {
        periodo?: 'dia' | 'mes' | 'año';
        desde?: string;
        hasta?: string;
    } = {}): Promise<ResumenPorPeriodo> {
        const queryString = new URLSearchParams();
        
        if (params.periodo) queryString.set('periodo', params.periodo);
        if (params.desde) queryString.set('desde', params.desde);
        if (params.hasta) queryString.set('hasta', params.hasta);
        
        const queryParams = queryString.toString();
        const url = queryParams ? `${this.baseUrl}/resumen?${queryParams}` : `${this.baseUrl}/resumen`;
        
        console.log('📋 GastoService.getResumen - URL:', url);
        const response = await http.get<ResumenPorPeriodo>(url);
        return response.data;
    }

    // === Métodos para obtener catálogos relacionados ===

    /**
     * Obtener categorías de gasto
     * GET /catalogos/gasto-categorias
     */
    async getCategorias(): Promise<CategoriaGasto[]> {
        try {
            console.log('📋 GastoService.getCategorias - Obteniendo categorías...');
            const response = await http.get<any>('/catalogos/gasto-categorias');
            console.log('✅ GastoService.getCategorias - Success:', response.data);
            
            // La API devuelve formato paginado, extraemos el array de data
            if (response.data?.data && Array.isArray(response.data.data)) {
                return response.data.data.map((item: any) => ({
                    id: item.id,
                    nombre: item.nombre,
                    descripcion: item.descripcion
                }));
            }
            
            return [];
        } catch (error) {
            console.error('❌ GastoService.getCategorias - Error:', error);
            // En caso de error, devolver array vacío para evitar crashes
            return [];
        }
    }

    /**
     * Obtener contenedores para lookup
     * GET /contenedores (usando el endpoint principal)
     */
    async getContenedores(): Promise<ContenedorLookup[]> {
        try {
            console.log('📦 GastoService.getContenedores - Obteniendo contenedores...');
            const response = await http.get<any>('/contenedores?pageSize=100'); // Obtener hasta 100 contenedores
            console.log('✅ GastoService.getContenedores - Success:', response.data);
            
            // La API devuelve formato paginado, extraemos el array de data
            if (response.data?.data && Array.isArray(response.data.data)) {
                return response.data.data.map((item: any) => ({
                    id: item.id,
                    codigo: item.codigo,
                    naviera: typeof item.naviera === 'object' ? item.naviera?.nombre : item.naviera,
                    estado: item.estado
                }));
            }
            
            return [];
        } catch (error) {
            console.error('❌ GastoService.getContenedores - Error:', error);
            // En caso de error, devolver array vacío para evitar crashes
            return [];
        }
    }

    // === Métodos de utilidad ===

    /**
     * Búsqueda avanzada combinando múltiples filtros
     */
    async search(query: string, filters: Partial<GastoListParams> = {}): Promise<PagedResponse<GastoEntity>> {
        return this.list({
            ...filters,
            descripcion: query
        });
    }

    // === Métodos optimizados para performance ===

    /**
     * Obtener gastos con campos básicos únicamente (para tabla simplificada)
     * GET /gastos con projection selectiva
     */
    async getGastosBasic(params: GastoListParams = {}): Promise<PagedResponse<any>> {
        // Para implementar consultas selectivas, podríamos usar un parámetro fields
        // pero como el backend no lo soporta aún, usamos el endpoint regular
        // y transformamos la respuesta para incluir solo los campos necesarios
        const response = await this.list(params);
        
        // Transformar respuesta para incluir solo campos básicos
        const basicData = response.data.map(gasto => ({
            id: gasto.id,
            descripcion: gasto.descripcion, // Campo correcto en GastoEntity
            monto: gasto.monto,
            fecha: gasto.fecha,
        }));

        return {
            ...response,
            data: basicData
        };
    }

    /**
     * Obtener proveedores para formularios de gastos
     */
    async getProveedores(): Promise<any[]> {
        try {
            console.log('👥 GastoService.getProveedores - Obteniendo proveedores...');
            const response = await http.get('/proveedores', {
                headers: {
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                }
            });
            console.log('✅ GastoService.getProveedores - Success:', response.data);
            
            // Filtrar solo proveedores activos en el frontend si el endpoint no lo hace
            const proveedores = Array.isArray(response.data?.data) ? response.data.data : 
                               Array.isArray(response.data) ? response.data : [];
            
            return proveedores.filter((proveedor: any) => 
                proveedor.activo === true || proveedor.estado === 'ACTIVO' || proveedor.status === 'active'
            );
        } catch (error: any) {
            console.error('❌ GastoService.getProveedores - Error:', error);
            
            // Si el endpoint específico falla, intentar con el endpoint genérico
            if (error.response?.status === 500 || error.response?.status === 404) {
                console.log('⚠️ Intentando endpoint alternativo /proveedores...');
                try {
                    const response = await http.get('/proveedores', {
                        headers: {
                            'Cache-Control': 'no-cache, no-store, must-revalidate',
                            'Pragma': 'no-cache',
                            'Expires': '0'
                        }
                    });
                    
                    const proveedores = Array.isArray(response.data?.data) ? response.data.data : 
                                       Array.isArray(response.data) ? response.data : [];
                    
                    // Filtrar activos manualmente
                    const proveedoresActivos = proveedores.filter((proveedor: any) => 
                        proveedor.activo === true || proveedor.estado === 'ACTIVO' || proveedor.status === 'active'
                    );
                    
                    console.log('✅ GastoService.getProveedores - Success con endpoint alternativo:', proveedoresActivos);
                    return proveedoresActivos;
                } catch (fallbackError) {
                    console.log('⚠️ Endpoint proveedores no disponible, retornando array vacío');
                    return [];
                }
            }
            
            // Para otros errores, retornar array vacío
            console.log('⚠️ Error obteniendo proveedores, retornando array vacío');
            return [];
        }
    }

    /**
     * Obtener items de inventario para movimientos
     */
    async getItems(): Promise<any[]> {
        try {
            console.log('📦 GastoService.getItems - Obteniendo items...');
            const response = await http.get('/inventario/items', {
                headers: {
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                }
            });
            console.log('✅ GastoService.getItems - Success:', response.data);
            return response.data;
        } catch (error: any) {
            console.error('❌ GastoService.getItems - Error:', error);
            if (error.response?.status === 404) {
                console.log('⚠️ Endpoint inventario/items no encontrado, retornando array vacío');
                return [];
            }
            throw error;
        }
    }

    /**
     * Obtener camales para movimientos de inventario
     */
    async getCamales(): Promise<any[]> {
        try {
            console.log('🏭 GastoService.getCamales - Obteniendo camales...');
            const response = await http.get('/catalogos/camales', {
                headers: {
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                }
            });
            console.log('✅ GastoService.getCamales - Success:', response.data);
            return response.data;
        } catch (error: any) {
            console.error('❌ GastoService.getCamales - Error:', error);
            if (error.response?.status === 404) {
                console.log('⚠️ Endpoint catalogos/camales no encontrado, retornando array vacío');
                return [];
            }
            throw error;
        }
    }

    /**
     * Alias para compatibilidad con hooks optimizados
     */
    getGastos = this.list;
    getGasto = this.getById;
    createGasto = this.create;
    updateGasto = this.update;
    deleteGasto = this.delete;
    getGastosStats = this.getEstadisticas;

    /**
     * Exportar gastos (si está disponible en el backend)
     */
    async export(formato: 'csv' | 'excel', filtros: GastoListParams = {}): Promise<Blob> {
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
}

// Instancia única del servicio
export const gastoService = new GastoService();
export default gastoService;
