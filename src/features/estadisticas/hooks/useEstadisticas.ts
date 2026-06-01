import { useQuery } from '@tanstack/react-query';

// Base API URL for statistics endpoints  
const STATS_BASE_URL = 'http://localhost:8080/estadisticas';

// Generic statistics hook
export function useEstadisticas<T>(
    endpoint: string,
    filters?: Record<string, any>,
    options?: {
        enabled?: boolean;
        refetchInterval?: number;
        staleTime?: number;
    }
) {
    const queryKey = ['estadisticas', endpoint, filters];
    
    return useQuery<T>({
        queryKey,
        queryFn: async () => {
            const params = new URLSearchParams();
            
            // Add filters as query parameters
            if (filters) {
                Object.entries(filters).forEach(([key, value]) => {
                    if (value !== undefined && value !== null && value !== '') {
                        params.append(key, value.toString());
                    }
                });
            }
            
            const queryString = params.toString();
            const baseUrl = `${STATS_BASE_URL}${endpoint}`;
            const url = queryString ? `${baseUrl}?${queryString}` : baseUrl;
            
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'application/json',
                },
            });
            
            if (!response.ok) {
                throw new Error(`Error fetching statistics: ${response.statusText}`);
            }
            
            return response.json();
        },
        enabled: options?.enabled ?? true,
        staleTime: 0, // ⚡ SIN CACHE
        refetchInterval: options?.refetchInterval ?? false,
    });
}

// Dashboard statistics interface
export interface DashboardStats {
    gastos: {
        totalesPorMoneda: Record<string, number>;
        porCategoria: Record<string, number>;
        porProveedor: Record<string, number>;
        tendenciaMensual: Record<string, number>;
        resumen: {
            totalGastos: number;
            promedioMensual: number;
            gastoPrincipalCategoria: string;
            gastoPrincipalMonto: number;
            totalRegistros: number;
        };
    };
    pagos: {
        totalesPorMoneda: Record<string, number>;
        porEstado: Record<string, { cantidad: number; montoTotal: number }>;
        porProveedor: Record<string, number>;
        tendenciaMensual: Record<string, number>;
        resumen: {
            totalPendiente: number;
            totalPagado: number;
            cantidadPendiente: number;
            cantidadPagado: number;
            proveedorConMasPagos: string;
            totalRegistros: number;
        };
    };
    ingresos: {
        totalesPorMoneda: Record<string, number>;
        porCategoria: Record<string, number>;
        tendenciaMensual: Record<string, number>;
        resumen: {
            totalIngresos: number;
            promedioMensual: number;
            ingresoPrincipalCategoria: string;
            ingresoPrincipalMonto: number;
            totalRegistros: number;
        };
    };
    inventario: {
        stockPorItem: Record<string, {
            stockActual: number;
            nombreItem: string;
            codigoItem: string;
            estado: 'OK' | 'BAJO' | 'CRITICO' | 'AGOTADO';
        }>;
        stockPorCamal: Record<string, number>;
        movimientosRecientes: {
            RECIENTES: {
                entradas: number;
                salidas: number;
                transferencias: number;
            };
        };
        alertas: {
            stockBajo: number;
            stockCritico: number;
            agotados: number;
            itemsAfectados: string[];
        };
        resumen: {
            totalItems: number;
            totalStock: number;
            itemsMasMovimiento: string;
            camalConMasStock: string;
        };
    };
    financiero: {
        balanceGeneral: number;
        flujoEfectivo: number;
        cuentasPorPagar: number;
        proyeccionMensual: number;
    };
}

// Gastos statistics interface
export interface GastosStats {
    totalesPorMoneda: Record<string, number>;
    porCategoria: Record<string, number>;
    porProveedor: Record<string, number>;
    tendenciaMensual: Record<string, number>;
    resumen: {
        totalGastos: number;
        promedioMensual: number;
        gastoPrincipalCategoria: string;
        gastoPrincipalMonto: number;
        totalRegistros: number;
    };
}

// Pagos statistics interface
export interface PagosStats {
    totalesPorMoneda: Record<string, number>;
    porEstado: Record<string, { cantidad: number; montoTotal: number }>;
    porProveedor: Record<string, number>;
    tendenciaMensual: Record<string, number>;
    resumen: {
        totalPendiente: number;
        totalPagado: number;
        cantidadPendiente: number;
        cantidadPagado: number;
        proveedorConMasPagos: string;
        totalRegistros: number;
    };
}

// Ingresos statistics interface
export interface IngresosStats {
    totalesPorMoneda: Record<string, number>;
    porCategoria: Record<string, number>;
    tendenciaMensual: Record<string, number>;
    resumen: {
        totalIngresos: number;
        promedioMensual: number;
        ingresoPrincipalCategoria: string;
        ingresoPrincipalMonto: number;
        totalRegistros: number;
    };
}

// Inventario statistics interface
export interface InventarioStats {
    stockPorItem: Record<string, {
        stockActual: number;
        nombreItem: string;
        codigoItem: string;
        estado: 'OK' | 'BAJO' | 'CRITICO' | 'AGOTADO';
    }>;
    stockPorCamal: Record<string, number>;
    movimientosRecientes: {
        RECIENTES: {
            entradas: number;
            salidas: number;
            transferencias: number;
        };
    };
    alertas: {
        stockBajo: number;
        stockCritico: number;
        agotados: number;
        itemsAfectados: string[];
    };
    resumen: {
        totalItems: number;
        totalStock: number;
        itemsMasMovimiento: string;
        camalConMasStock: string;
    };
}

// Specific hooks for each module
export function useDashboardStats(filters?: {
    desde?: string;
    hasta?: string;
    proveedorId?: number;
    contenedorId?: number;
    categoriaId?: number;
    moneda?: string;
}) {
    return useEstadisticas<DashboardStats>('/dashboard', filters, {
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        refetchInterval: 5 * 60 * 1000, // Auto-refresh every 5 minutes
    });
}

export function useGastosStats(filters?: {
    desde?: string;
    hasta?: string;
    proveedorId?: number;
    contenedorId?: number;
    categoriaId?: number;
    moneda?: string;
}) {
    return useEstadisticas<GastosStats>('/gastos', filters);
}

export function usePagosStats(filters?: {
    desde?: string;
    hasta?: string;
    proveedorId?: number;
    contenedorId?: number;
    moneda?: string;
}) {
    return useEstadisticas<PagosStats>('/pagos', filters);
}

export function useIngresosStats(filters?: {
    desde?: string;
    hasta?: string;
    contenedorId?: number;
    categoriaId?: number;
    moneda?: string;
}) {
    return useEstadisticas<IngresosStats>('/ingresos', filters);
}

export function useInventarioStats() {
    return useEstadisticas<InventarioStats>('/inventario', undefined, {
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        refetchInterval: 2 * 60 * 1000, // Auto-refresh every 2 minutes
    });
}

// Quick endpoints for specific data
export function useGastosTotalesMoneda(filters?: {
    desde?: string;
    hasta?: string;
    proveedorId?: number;
    contenedorId?: number;
}) {
    return useEstadisticas<Record<string, number>>('/gastos/totales-moneda', filters);
}

export function usePagosEstados(filters?: {
    desde?: string;
    hasta?: string;
    proveedorId?: number;
}) {
    return useEstadisticas<Record<string, { cantidad: number; montoTotal: number }>>('/pagos/estados', filters);
}

export function useInventarioAlertas() {
    return useEstadisticas<{
        stockBajo: number;
        stockCritico: number;
        agotados: number;
        itemsAfectados: string[];
    }>('/inventario/alertas', undefined, {
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        refetchInterval: 60 * 1000, // Check every minute
    });
}
