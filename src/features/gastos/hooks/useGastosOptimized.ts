import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo, useRef, useCallback } from 'react';
import { useDebounce } from '../../../lib/hooks/useDebounce';
import { useIntersectionObserver } from '../../../lib/hooks/useIntersectionObserver';
import { gastoService } from '../../../lib/services/gastoService';
import { GastoEntity, GastosFilters } from '../types/index';

// Tipos optimizados
export interface GastoBasico {
    id: number;
    descripcion: string;
    monto: number;
    fecha: string;
}

export interface GastoCompleto extends GastoEntity {
    // Propiedades completas del gasto
}

export interface UseGastosOptimizedParams {
    filters?: any; // Permitir cualquier filtro para flexibilidad
    pageSize?: number;
    enabled?: boolean;
    selectiveQuery?: boolean; // Solo campos básicos para la tabla
}

export interface InfiniteGastosParams extends UseGastosOptimizedParams {
    searchTerm?: string;
}

// Query keys para cache
export const gastosQueryKeys = {
    all: ['gastos'] as const,
    lists: () => [...gastosQueryKeys.all, 'list'] as const,
    list: (params: any) => [...gastosQueryKeys.lists(), params] as const,
    details: () => [...gastosQueryKeys.all, 'detail'] as const,
    detail: (id: number) => [...gastosQueryKeys.details(), id] as const,
    stats: () => [...gastosQueryKeys.all, 'stats'] as const,
    categorias: () => ['gastos-categorias'] as const,
    contenedores: () => ['gastos-contenedores'] as const,
    basic: () => [...gastosQueryKeys.all, 'basic'] as const,
    basicList: (params: any) => [...gastosQueryKeys.basic(), params] as const,
    infinite: () => [...gastosQueryKeys.all, 'infinite'] as const,
    infiniteList: (params: any) => [...gastosQueryKeys.infinite(), params] as const,
};

// Cache stale times
const CACHE_TIMES = {
    STATIC_DATA: 30 * 60 * 1000, // 30 minutos para datos estáticos
    DYNAMIC_DATA: 5 * 60 * 1000, // 5 minutos para datos dinámicos
    USER_DATA: 2 * 60 * 1000,    // 2 minutos para datos del usuario
    SEARCH_RESULTS: 1 * 60 * 1000, // 1 minuto para búsquedas
} as const;

// Hook principal optimizado con lazy loading
export const useGastosOptimized = (params: UseGastosOptimizedParams = {}) => {
    const {
        filters = {},
        pageSize = 20,
        enabled = true,
        selectiveQuery = true
    } = params;

    // Debounce para filtros de búsqueda
    const debouncedFilters = useDebounce(filters, 500);

    // Construir parámetros de consulta
    const queryParams = useMemo(() => ({
        page: 1,
        pageSize,
        ...debouncedFilters,
        sort: 'fecha,desc'
    }), [debouncedFilters, pageSize]);

    // Query key
    const queryKey = selectiveQuery 
        ? gastosQueryKeys.basicList(queryParams)
        : gastosQueryKeys.list(queryParams);

    // Función de fetch optimizada
    const queryFn = useCallback(async () => {
        if (selectiveQuery) {
            // Solo campos básicos para la tabla
            return gastoService.getGastosBasic(queryParams);
        }
        return gastoService.getGastos(queryParams);
    }, [queryParams, selectiveQuery]);

    return useQuery({
        queryKey,
        queryFn,
        enabled,
        staleTime: CACHE_TIMES.DYNAMIC_DATA,
        gcTime: 0, //  SIN CACHE
        placeholderData: (previousData) => previousData,
        retry: 3,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    });
};

// Hook con paginación infinita
export const useInfiniteGastos = (params: InfiniteGastosParams = {}) => {
    const {
        filters = {},
        pageSize = 20,
        enabled = true,
        selectiveQuery = true,
        searchTerm = ''
    } = params;

    // Debounce para búsquedas
    const debouncedSearchTerm = useDebounce(searchTerm, 500);
    const debouncedFilters = useDebounce(filters, 300);

    // Combinar filtros con término de búsqueda
    const combinedFilters = useMemo(() => ({
        ...debouncedFilters,
        ...(debouncedSearchTerm && { descripcion: debouncedSearchTerm }),
    }), [debouncedFilters, debouncedSearchTerm]);

    const queryKey = gastosQueryKeys.infiniteList({
        ...combinedFilters,
        pageSize,
        selectiveQuery
    });

    return useInfiniteQuery({
        queryKey,
        queryFn: async ({ pageParam = 1 }) => {
            const params = {
                page: pageParam,
                pageSize,
                ...combinedFilters,
                sort: 'fecha,desc'
            };

            if (selectiveQuery) {
                return gastoService.getGastosBasic(params);
            }
            return gastoService.getGastos(params);
        },
        getNextPageParam: (lastPage) => {
            const currentPage = lastPage.meta?.page || 1;
            const totalPages = lastPage.meta?.totalPages || 1;
            return currentPage < totalPages ? currentPage + 1 : undefined;
        },
        initialPageParam: 1,
        enabled,
        staleTime: CACHE_TIMES.SEARCH_RESULTS,
        gcTime: 0, //  SIN CACHE
        retry: 2,
        retryDelay: 1000,
    });
};

// Hook para obtener detalles de un gasto específico (modal)
export const useGastoDetail = (id: number | null, enabled = true) => {
    return useQuery({
        queryKey: gastosQueryKeys.detail(id!),
        queryFn: () => gastoService.getGasto(id!),
        enabled: enabled && !!id,
        staleTime: CACHE_TIMES.USER_DATA,
        gcTime: 0, //  SIN CACHE
        retry: 3,
    });
};

// Hook para catálogos (cache agresivo)
export const useGastoCatalogosOptimized = () => {
    const categorias = useQuery({
        queryKey: gastosQueryKeys.categorias(),
        queryFn: gastoService.getCategorias,
        staleTime: CACHE_TIMES.STATIC_DATA,
        gcTime: 0, //  SIN CACHE
        retry: 3,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });

    const contenedores = useQuery({
        queryKey: gastosQueryKeys.contenedores(),
        queryFn: gastoService.getContenedores,
        staleTime: CACHE_TIMES.STATIC_DATA,
        gcTime: 0, //  SIN CACHE
        retry: 3,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
    });

    return {
        categorias: categorias.data || [],
        contenedores: contenedores.data || [],
        isLoadingCategorias: categorias.isLoading,
        isLoadingContenedores: contenedores.isLoading,
        errorCategorias: categorias.error,
        errorContenedores: contenedores.error,
    };
};

// Hook para estadísticas (cache agresivo)
export const useGastosStats = (enabled = true) => {
    return useQuery({
        queryKey: gastosQueryKeys.stats(),
        queryFn: () => gastoService.getEstadisticas(),
        enabled,
        staleTime: CACHE_TIMES.DYNAMIC_DATA,
        gcTime: 0, //  SIN CACHE
        retry: 3,
        refetchOnWindowFocus: false,
    });
};

// Mutations optimizadas con invalidación inteligente
export const useCreateGastoOptimized = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: any) => gastoService.createGasto(data),
        onMutate: async (newGasto: any) => {
            // Cancelar queries en curso
            await queryClient.cancelQueries({ queryKey: gastosQueryKeys.all });

            // Actualización optimista
            const previousData = queryClient.getQueryData(gastosQueryKeys.lists());
            
            // Agregar el nuevo gasto de forma optimista
            queryClient.setQueriesData(
                { queryKey: gastosQueryKeys.lists(), type: 'active' },
                (oldData: any) => {
                    if (!oldData) return oldData;
                    
                    const optimisticGasto = {
                        ...newGasto,
                        id: Date.now(), // ID temporal
                        fecha: newGasto.fecha || new Date().toISOString(),
                    };

                    return {
                        ...oldData,
                        data: [optimisticGasto, ...(oldData.data || [])],
                        meta: {
                            ...oldData.meta,
                            total: (oldData.meta?.total || 0) + 1,
                        },
                    };
                }
            );

            return { previousData };
        },
        onError: (err, newGasto, context) => {
            // Revertir en caso de error
            if (context?.previousData) {
                queryClient.setQueryData(gastosQueryKeys.lists(), context.previousData);
            }
        },
        onSettled: () => {
            // Invalidar y refetch
            queryClient.invalidateQueries({ queryKey: gastosQueryKeys.all });
            queryClient.invalidateQueries({ queryKey: gastosQueryKeys.stats() });
        },
    });
};

export const useUpdateGastoOptimized = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => 
            gastoService.updateGasto(id, data),
        onMutate: async ({ id, data }) => {
            await queryClient.cancelQueries({ queryKey: gastosQueryKeys.all });

            // Actualizar optimistically
            queryClient.setQueriesData(
                { queryKey: gastosQueryKeys.lists(), type: 'active' },
                (oldData: any) => {
                    if (!oldData) return oldData;
                    
                    return {
                        ...oldData,
                        data: oldData.data?.map((item: any) => 
                            item.id === id ? { ...item, ...data } : item
                        ) || [],
                    };
                }
            );

            // Actualizar cache de detalle si existe
            queryClient.setQueryData(
                gastosQueryKeys.detail(id),
                (oldData: any) => oldData ? { ...oldData, ...data } : oldData
            );
        },
        onSettled: (data, error, { id }) => {
            queryClient.invalidateQueries({ queryKey: gastosQueryKeys.all });
            queryClient.invalidateQueries({ queryKey: gastosQueryKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: gastosQueryKeys.stats() });
        },
    });
};

export const useDeleteGastoOptimized = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => gastoService.deleteGasto(id),
        onMutate: async (id: number) => {
            await queryClient.cancelQueries({ queryKey: gastosQueryKeys.all });

            // Remover optimistically
            queryClient.setQueriesData(
                { queryKey: gastosQueryKeys.lists(), type: 'active' },
                (oldData: any) => {
                    if (!oldData) return oldData;
                    
                    return {
                        ...oldData,
                        data: oldData.data?.filter((item: any) => item.id !== id) || [],
                        meta: {
                            ...oldData.meta,
                            total: Math.max((oldData.meta?.total || 1) - 1, 0),
                        },
                    };
                }
            );
        },
        onSettled: (data, error, id: number) => {
            queryClient.invalidateQueries({ queryKey: gastosQueryKeys.all });
            queryClient.removeQueries({ queryKey: gastosQueryKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: gastosQueryKeys.stats() });
        },
    });
};

// Hook personalizado para lazy loading basado en visibilidad
export const useLazyGastos = (params: UseGastosOptimizedParams = {}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const isVisible = useIntersectionObserver(containerRef, {
        threshold: 0.1,
        triggerOnce: true,
    });

    const query = useGastosOptimized({
        ...params,
        enabled: params.enabled !== false && isVisible,
    });

    return {
        ...query,
        containerRef,
        isVisible,
    };
};

// Hook para precargar siguiente página
export const usePreloadNextPage = (currentPage: number, totalPages: number, filters: GastosFilters) => {
    const queryClient = useQueryClient();

    return useCallback(() => {
        const nextPage = currentPage + 1;
        if (nextPage <= totalPages) {
            const nextParams = {
                page: nextPage,
                pageSize: 20,
                // Convertir null a undefined para compatibilidad con GastoListParams
                ...(filters.descripcion && { descripcion: filters.descripcion }),
                ...(filters.categoriaId && { categoriaId: filters.categoriaId }),
                ...(filters.contenedorId && { contenedorId: filters.contenedorId }),
                ...(filters.fechaDesde && { fechaDesde: filters.fechaDesde }),
                ...(filters.fechaHasta && { fechaHasta: filters.fechaHasta }),
                ...(filters.montoMin !== null && { montoMin: filters.montoMin }),
                ...(filters.montoMax !== null && { montoMax: filters.montoMax }),
                sort: 'fecha,desc'
            };

            queryClient.prefetchQuery({
                queryKey: gastosQueryKeys.basicList(nextParams),
                queryFn: () => gastoService.getGastosBasic(nextParams),
                staleTime: CACHE_TIMES.SEARCH_RESULTS,
            });
        }
    }, [currentPage, totalPages, filters, queryClient]);
};
