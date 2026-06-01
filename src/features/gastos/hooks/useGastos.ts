import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { gastoService } from '../../../lib/services/gastoService';
import { useProveedoresActivos } from '../../proveedores/hooks/useProveedores';
import { useItems } from '../../inventario/hooks/useItems';
import {
    UpdateGastoDto,
    GastoListParams
} from '../types';

// Hook principal para listar gastos con filtros y paginación
export function useGastos(params: GastoListParams = {}) {
    return useQuery({
        queryKey: ['gastos', params],
        queryFn: () => gastoService.list(params),
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        gcTime: 0,       // ⚡ SIN CACHE - liberación inmediata de memoria
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchInterval: false,
    });
}

// Hook para obtener un gasto específico por ID
export function useGasto(id: number) {
    return useQuery({
        queryKey: ['gasto', id],
        queryFn: () => gastoService.getById(id),
        enabled: !!id,
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        gcTime: 0,       // ⚡ SIN CACHE - liberación inmediata de memoria
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
    });
}

// Hook para crear gasto (optimizado)
export function useCreateGasto() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: gastoService.create,
        onSuccess: (newGasto) => {
            console.log('🔄 useCreateGasto - Invalidando caché después de creación exitosa');
            
            // Invalidar todas las consultas de gastos de forma agresiva
            queryClient.invalidateQueries({ 
                queryKey: ['gastos'],
                exact: false,
                refetchType: 'active'
            });
            
            // Invalidar estadísticas relacionadas
            queryClient.invalidateQueries({ 
                queryKey: ['gastos', 'estadisticas'],
                refetchType: 'active'
            });
            
            queryClient.invalidateQueries({ 
                queryKey: ['gastos', 'stats'],
                refetchType: 'active'
            });
            
            // Agregar el nuevo gasto al caché
            queryClient.setQueryData(['gasto', newGasto.id], newGasto);
            
            console.log('✅ useCreateGasto - Caché invalidado correctamente');
        },
        onError: (error) => {
            console.error('❌ useCreateGasto - Error en creación:', error);
        }
    });
}

// Hook para actualizar gasto (optimizado con optimistic updates)
export function useUpdateGasto() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: UpdateGastoDto }) =>
            gastoService.update(id, data),
        
        onMutate: async ({ id, data }) => {
            console.log(`🔄 useUpdateGasto - Aplicando cambios optimistas para ID: ${id}`);
            
            // Cancelar queries en curso para evitar conflictos
            await queryClient.cancelQueries({ queryKey: ['gasto', id] });
            await queryClient.cancelQueries({ queryKey: ['gastos'] });
            
            // Snapshot del estado anterior para rollback
            const previousGasto = queryClient.getQueryData(['gasto', id]);
            const previousGastos = queryClient.getQueriesData({ queryKey: ['gastos'], exact: false });
            
            // Actualizar optimísticamente el gasto individual
            queryClient.setQueryData(['gasto', id], (old: any) => ({
                ...old,
                ...data,
                updatedAt: new Date().toISOString()
            }));
            
            // Actualizar optimísticamente las listas de gastos
            queryClient.setQueriesData(
                { queryKey: ['gastos'], exact: false },
                (old: any) => {
                    if (!old?.data) return old;
                    return {
                        ...old,
                        data: old.data.map((gasto: any) => 
                            gasto.id === id 
                                ? { ...gasto, ...data, updatedAt: new Date().toISOString() }
                                : gasto
                        )
                    };
                }
            );
            
            return { previousGasto, previousGastos };
        },
        
        onSuccess: (updatedGasto, variables) => {
            console.log(`✅ useUpdateGasto - Actualización confirmada del servidor para ID: ${variables.id}`);
            
            // Asegurar que el caché tiene los datos más recientes
            queryClient.setQueryData(['gasto', variables.id], updatedGasto);
            
            // Invalidar queries relacionadas para mantener consistencia
            queryClient.invalidateQueries({ 
                queryKey: ['gastos', 'estadisticas'],
                refetchType: 'active'
            });
        },
        
        onError: (error, variables, context) => {
            console.error('❌ useUpdateGasto - Error, revirtiendo cambios optimistas');
            
            // Revertir cambios optimistas en caso de error
            if (context?.previousGasto) {
                queryClient.setQueryData(['gasto', variables.id], context.previousGasto);
            }
            if (context?.previousGastos) {
                context.previousGastos.forEach(([queryKey, data]) => {
                    queryClient.setQueryData(queryKey, data);
                });
            }
        }
    });
}

// Hook para eliminar gasto
export function useDeleteGasto() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: gastoService.delete,
        
        onMutate: async (deletedId) => {
            console.log(`🗑️ useDeleteGasto - Aplicando eliminación optimista para ID: ${deletedId}`);
            
            // Cancelar queries en curso
            await queryClient.cancelQueries({ queryKey: ['gastos'] });
            
            // Snapshot para rollback
            const previousData = queryClient.getQueriesData({ queryKey: ['gastos'], exact: false });
            
            // Aplicar eliminación optimista en todas las listas
            queryClient.setQueriesData(
                { queryKey: ['gastos'], exact: false },
                (old: any) => {
                    if (!old?.data) return old;
                    return {
                        ...old,
                        data: old.data.filter((item: any) => item.id !== deletedId),
                        meta: {
                            ...old.meta,
                            total: Math.max((old.meta?.total || 1) - 1, 0)
                        }
                    };
                }
            );
            
            console.log('✅ useDeleteGasto - Eliminación optimista aplicada');
            return { previousData };
        },
        
        onSuccess: (_, deletedId) => {
            console.log('🔄 useDeleteGasto - Confirmando eliminación del servidor');
            
            // Remover del caché individual
            queryClient.removeQueries({ queryKey: ['gasto', deletedId] });
            
            // Invalidar todas las queries de gastos para asegurar consistencia
            queryClient.invalidateQueries({ 
                queryKey: ['gastos'],
                exact: false,
                refetchType: 'active'
            });
            
            // Invalidar estadísticas relacionadas
            queryClient.invalidateQueries({ 
                queryKey: ['gastos', 'estadisticas'],
                refetchType: 'active'
            });
            
            queryClient.invalidateQueries({ 
                queryKey: ['gastos', 'stats'],
                refetchType: 'active'
            });
            
            console.log('✅ useDeleteGasto - Eliminación confirmada y caché actualizado');
        },
        
        onError: (error, deletedId, context) => {
            console.error('❌ useDeleteGasto - Error en eliminación:', error);
            
            // Revertir eliminación optimista
            if (context?.previousData) {
                context.previousData.forEach(([queryKey, data]) => {
                    queryClient.setQueryData(queryKey, data);
                });
            }
        }
    });
}

// Hook para estadísticas de gastos
export function useEstadisticasGastos(params: {
    desde?: string;
    hasta?: string;
    categoriaId?: number;
    contenedorId?: number;
} = {}, enabled: boolean = true) {
    return useQuery({
        queryKey: ['gastos', 'stats', params],
        queryFn: () => gastoService.getEstadisticas(params),
        enabled: enabled,
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        refetchOnWindowFocus: false,
        refetchInterval: false,
        retry: 1,
    });
}

// Hook para top gastos
export function useTopGastos(params: {
    limit?: number;
    desde?: string;
    hasta?: string;
} = {}) {
    return useQuery({
        queryKey: ['gastos', 'top', params],
        queryFn: () => gastoService.getTopGastos(params),
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        refetchOnWindowFocus: false,
    });
}

// Hook para gastos por categoría
export function useGastosPorCategoria(params: {
    desde?: string;
    hasta?: string;
} = {}) {
    return useQuery({
        queryKey: ['gastos', 'por-categoria', params],
        queryFn: () => gastoService.getGastosPorCategoria(params),
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        refetchOnWindowFocus: false,
    });
}

// Hook para gastos por contenedor
export function useGastosPorContenedor(params: {
    desde?: string;
    hasta?: string;
    limit?: number;
} = {}) {
    return useQuery({
        queryKey: ['gastos', 'por-contenedor', params],
        queryFn: () => gastoService.getGastosPorContenedor(params),
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        refetchOnWindowFocus: false,
    });
}

// Hook para búsqueda por rango de fechas
export function useGastosRangoFechas(params: {
    desde: string;
    hasta: string;
    page?: number;
    pageSize?: number;
}) {
    return useQuery({
        queryKey: ['gastos', 'rango-fechas', params],
        queryFn: () => gastoService.getRangoFechas(params),
        enabled: !!params.desde && !!params.hasta,
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
    });
}

// Hook para búsqueda por rango de montos
export function useGastosRangoMontos(params: {
    montoMin: number;
    montoMax: number;
    page?: number;
    pageSize?: number;
}) {
    return useQuery({
        queryKey: ['gastos', 'rango-montos', params],
        queryFn: () => gastoService.getRangoMontos(params),
        enabled: params.montoMin !== undefined && params.montoMax !== undefined,
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
    });
}

// Hook para lookup de gastos
export function useGastosLookup(field: 'concepto' | 'id' = 'concepto') {
    return useQuery({
        queryKey: ['gastos', 'lookup', field],
        queryFn: () => gastoService.getLookup(field),
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        refetchOnWindowFocus: false,
    });
}

// Hook para resumen por período
export function useResumenGastos(params: {
    periodo?: 'dia' | 'mes' | 'año';
    desde?: string;
    hasta?: string;
} = {}) {
    return useQuery({
        queryKey: ['gastos', 'resumen', params],
        queryFn: () => gastoService.getResumen(params),
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        refetchOnWindowFocus: false,
    });
}

// Hook para búsqueda avanzada
export function useSearchGastos(query: string, filters: Partial<GastoListParams> = {}) {
    return useQuery({
        queryKey: ['gastos', 'search', query, filters],
        queryFn: () => gastoService.search(query, filters),
        enabled: query.length >= 2,
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
    });
}

// Hook para obtener catálogos necesarios en formularios
export function useGastoCatalogos() {
    const categoriasQuery = useQuery({
        queryKey: ['catalogos', 'gasto-categorias'],
        queryFn: () => gastoService.getCategorias(),
        staleTime: 0, // ⚡ SIN CACHE
        gcTime: 0,    // ⚡ SIN CACHE
        retry: 2, // Reintentar 2 veces en caso de error
        retryDelay: 1000, // Esperar 1 segundo entre reintentos
    });

    const contenedoresQuery = useQuery({
        queryKey: ['contenedores', 'lookup-gastos'],
        queryFn: () => gastoService.getContenedores(),
        staleTime: 0, // ⚡ SIN CACHE
        gcTime: 0,    // ⚡ SIN CACHE
        retry: 2,
        retryDelay: 1000,
    });

    // Usar hooks existentes en lugar de duplicar lógica
    const proveedoresQuery = useProveedoresActivos();
    const itemsHook = useItems();
    
    // Para camales, usar el endpoint que funciona (/catalogos/camales)
    const camalesQuery = useQuery({
        queryKey: ['catalogos', 'camales-gastos'],
        queryFn: () => gastoService.getCamales(),
        staleTime: 0, // ⚡ SIN CACHE
        gcTime: 0,    // ⚡ SIN CACHE
        retry: 1,
        retryDelay: 500,
    });
    
    // Para items necesitamos llamar al método list()
    const itemsListQuery = itemsHook.list();

    // Memoizar arrays para evitar re-renders innecesarios
    const categorias = useMemo(() => 
        Array.isArray(categoriasQuery.data) ? categoriasQuery.data : [], 
        [categoriasQuery.data]
    );
    
    const contenedores = useMemo(() => 
        Array.isArray(contenedoresQuery.data) ? contenedoresQuery.data : [], 
        [contenedoresQuery.data]
    );

    const proveedores = useMemo(() => 
        Array.isArray(proveedoresQuery.data) ? proveedoresQuery.data : [], 
        [proveedoresQuery.data]
    );

    const items = useMemo(() => {
        // El hook useItems().list() devuelve una query con data
        const data = itemsListQuery.data;
        if (Array.isArray(data)) return data;
        if (data?.data && Array.isArray(data.data)) return data.data;
        return [];
    }, [itemsListQuery.data]);

    const camales = useMemo(() => {
        // Usar el endpoint /catalogos/camales que funciona
        const data = camalesQuery.data as any;
        if (Array.isArray(data)) return data;
        if (data?.data && Array.isArray(data.data)) return data.data;
        return [];
    }, [camalesQuery.data]);

    const monedasOptions = useMemo(() => [
        { value: 'PEN', label: 'Soles (PEN)' },
        { value: 'USD', label: 'Dólares (USD)' },
        { value: 'EUR', label: 'Euros (EUR)' }
    ], []);

    const isLoading = categoriasQuery.isLoading || 
                     contenedoresQuery.isLoading || 
                     proveedoresQuery.isLoading || 
                     itemsListQuery.isLoading || 
                     camalesQuery.isLoading;

    return {
        categorias,
        contenedores,
        proveedores,
        items,
        camales,
        monedasOptions,
        isLoading,
        isLoadingCategorias: categoriasQuery.isLoading,
        isLoadingContenedores: contenedoresQuery.isLoading,
        isLoadingProveedores: proveedoresQuery.isLoading,
        isLoadingItems: itemsListQuery.isLoading,
        isLoadingCamales: camalesQuery.isLoading,
        errorCategorias: categoriasQuery.error,
        errorContenedores: contenedoresQuery.error,
        errorProveedores: proveedoresQuery.error,
        errorItems: itemsListQuery.error,
        errorCamales: camalesQuery.error,
    };
}

// Hook utilidad para refrescar datos manualmente
export function useRefreshGastos() {
    const queryClient = useQueryClient();
    
    return () => {
        console.log('🔄 Refrescando datos de gastos...');
        queryClient.invalidateQueries({ 
            queryKey: ['gastos'],
            exact: false,
            refetchType: 'active'
        });
    };
}
