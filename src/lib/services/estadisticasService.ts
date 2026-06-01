import { http } from '../http';

// Interfaces para las respuestas optimizadas del backend
export interface DashboardData {
  fechaGeneracion: string;
  periodoConsultado: {
    desde: string;
    hasta: string;
  };
  resumenGeneral: {
    totalContenedores: number;
    contenedoresActivos: number;
    gastosTotal: Record<string, number>;
    ingresosTotal: Record<string, number>;
    margenTotal: Record<string, number>;
    pagosPendientes: number;
  };
  contenedores: {
    porEstado: Record<string, number>;
    llegadasProximas: Array<{
      codigo: string;
      eta: string;
      naviera: string;
    }>;
  };
  gastos: {
    porCategoria: Record<string, Record<string, number>>;
    tendenciaMensual: Array<{
      mes: string;
      PEN: number;
      USD: number;
    }>;
    topProveedores: Array<{
      id: number;
      nombre: string;
      totalPEN: number;
      totalUSD: number;
      cantidadFacturas: number;
    }>;
  };
  ingresos: {
    porCategoria: Record<string, Record<string, number>>;
    tendenciaMensual: Array<{
      mes: string;
      PEN: number;
      USD: number;
    }>;
  };
  pagos: {
    porEstado: Record<string, number>;
    montosPendientes: Record<string, number>;
    proximosVencimientos: Array<{
      id: number;
      proveedor: string;
      monto: number;
      moneda: string;
      fechaVencimiento: string;
    }>;
  };
  alertas: Array<{
    tipo: string;
    mensaje: string;
    prioridad: 'HIGH' | 'MEDIUM' | 'LOW';
    accion: string;
  }>;
  comparativaPeriodoAnterior?: {
    contenedores: {
      diferencia: number;
      porcentaje: number;
    };
    gastos: Record<string, {
      diferencia: number;
      porcentaje: number;
    }>;
  };
}

export interface DashboardParams {
  desde?: string;
  hasta?: string;
  compararCon?: string;
  incluirProyecciones?: boolean;
}

export interface TotalesMonedaParams {
  desde?: string;
  hasta?: string;
  proveedorId?: number;
  contenedorId?: number;
  categoriaId?: number;
}

export interface EstadosPagosResponse {
  PENDIENTE: number;
  PROGRAMADO: number;
  PROCESANDO: number;
  PAGADO: number;
  CANCELADO: number;
  RECHAZADO: number;
  montosPorEstado: Record<string, Record<string, number>>;
  alertasCriticas: {
    pagosVencidos: number;
    montoVencido: Record<string, number>;
  };
}

class EstadisticasService {
  private readonly cache = new Map<string, { data: any; timestamp: number }>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos
  private readonly CACHE_DURATION_SHORT = 30 * 1000; // 30 segundos para datos críticos

  /**
   * Obtiene el dashboard completo optimizado - UN SOLO REQUEST
   */
  async getDashboard(params: DashboardParams = {}): Promise<DashboardData> {
    const cacheKey = this.buildCacheKey('dashboard', params);
    
    // Verificar cache local
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      console.log('📦 Dashboard cargado desde cache local');
      return cached.data;
    }

    console.log('🚀 Cargando dashboard desde API optimizada...');
    
    // Construir query string
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.set(key, value.toString());
      }
    });

    const url = `/estadisticas/dashboard?${searchParams.toString()}`;
    const response = await http.get<DashboardData>(url);
    
    // Guardar en cache
    this.cache.set(cacheKey, {
      data: response.data,
      timestamp: Date.now()
    });

    console.log('✅ Dashboard cargado exitosamente');
    return response.data;
  }

  /**
   * Obtiene totales por moneda ultra-rápido (< 50ms)
   */
  async getTotalesGastosPorMoneda(params: TotalesMonedaParams = {}): Promise<Record<string, number>> {
    const cacheKey = this.buildCacheKey('totales-gastos', params);
    
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION_SHORT) {
      return cached.data;
    }

    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.set(key, value.toString());
      }
    });

    const url = `/gastos/totales-moneda?${searchParams.toString()}`;
    const response = await http.get<Record<string, number>>(url);
    
    this.cache.set(cacheKey, {
      data: response.data,
      timestamp: Date.now()
    });

    return response.data;
  }

  /**
   * Obtiene contadores de pagos tiempo real
   */
  async getEstadosPagos(): Promise<EstadosPagosResponse> {
    const cacheKey = 'estados-pagos';
    const cached = this.cache.get(cacheKey);
    
    // Cache muy corto para datos críticos (30 segundos)
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION_SHORT) {
      return cached.data;
    }

    const response = await http.get<EstadosPagosResponse>('/pagos/estados-contadores');
    
    this.cache.set(cacheKey, {
      data: response.data,
      timestamp: Date.now()
    });

    return response.data;
  }

  /**
   * Búsqueda avanzada multi-entidad
   */
  async busquedaAvanzada(criteria: {
    textoBusqueda?: string;
    entidades?: string[];
    filtros?: any;
    agregaciones?: string[];
    incluirRelacionados?: boolean;
    ordenamiento?: string;
  }): Promise<any> {
    const response = await http.post('/busqueda/avanzada', criteria);
    return response.data;
  }

  /**
   * Autocompletado rápido para formularios
   */
  async autocompletado(
    tipo: 'proveedores' | 'contenedores' | 'categorias',
    query: string,
    limit: number = 10
  ): Promise<Array<{
    id: number;
    texto: string;
    subtexto: string;
    tipo: string;
    relevancia: number;
  }>> {
    if (query.length < 2) return [];
    
    const params = new URLSearchParams({
      q: query,
      limit: limit.toString()
    });

    const response = await http.get(`/busqueda/rapida/${tipo}?${params}`);
    return response.data.sugerencias;
  }

  /**
   * Invalidar cache específico o completo
   */
  invalidateCache(pattern?: string): void {
    if (pattern) {
      // Invalidar caches que coincidan con el patrón
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      // Limpiar cache completo
      this.cache.clear();
    }
    console.log(`🗑️ Cache invalidado: ${pattern || 'completo'}`);
  }

  /**
   * Forzar recarga sin cache
   */
  async forceReload<T>(endpoint: string, params?: any): Promise<T> {
    this.invalidateCache(endpoint);
    
    // Llamar directamente al método correspondiente
    if (endpoint.includes('dashboard')) {
      return this.getDashboard(params) as Promise<T>;
    } else if (endpoint.includes('totales-moneda')) {
      return this.getTotalesGastosPorMoneda(params) as Promise<T>;
    } else if (endpoint.includes('estados-pagos')) {
      return this.getEstadosPagos() as Promise<T>;
    }
    
    throw new Error(`Endpoint no soportado: ${endpoint}`);
  }

  /**
   * Obtener información del cache
   */
  getCacheInfo(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }

  private buildCacheKey(endpoint: string, params: any): string {
    return `${endpoint}_${JSON.stringify(params)}`;
  }
}

// Instancia singleton
export const estadisticasService = new EstadisticasService();
