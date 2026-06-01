import { useMemo, useCallback } from 'react';
import { GastosFilters } from '../types/index';
import { useLazyGastos, useInfiniteGastos, usePreloadNextPage, GastoBasico } from './useGastosOptimized';

export const useGastosData = (
    appliedFilters: GastosFilters,
    currentPage: number,
    pageSize: number,
    viewMode: 'normal' | 'infinite'
) => {
    // Construir parámetros para la consulta
    const queryParams = useMemo(() => {
        const params = {
            ...(appliedFilters.descripcion && { descripcion: appliedFilters.descripcion }),
            ...(appliedFilters.categoriaId && { categoriaId: appliedFilters.categoriaId }),
            ...(appliedFilters.contenedorId && { contenedorId: appliedFilters.contenedorId }),
            ...(appliedFilters.fechaDesde && { fechaDesde: appliedFilters.fechaDesde }),
            ...(appliedFilters.fechaHasta && { fechaHasta: appliedFilters.fechaHasta }),
            ...(appliedFilters.montoMin !== null && { montoMin: appliedFilters.montoMin }),
            ...(appliedFilters.montoMax !== null && { montoMax: appliedFilters.montoMax }),
        };
        console.log('🎯 useGastosData - Query params construidos:', params);
        console.log('🎯 useGastosData - Applied filters:', appliedFilters);
        return params;
    }, [appliedFilters]);

    // Hooks de datos - usar lazy loading
    const { 
        data: gastosData, 
        isLoading, 
        error, 
        containerRef,
        isVisible 
    } = useLazyGastos({
        filters: { ...queryParams, page: currentPage, pageSize },
        selectiveQuery: true,
    });

    // Hook para paginación infinita (alternativo)
    const infiniteQuery = useInfiniteGastos({
        filters: queryParams,
        selectiveQuery: true,
        enabled: viewMode === 'infinite',
    });

    // Hook para precargar siguiente página
    const preloadNextPage = usePreloadNextPage(
        currentPage, 
        gastosData?.meta?.totalPages || 1, 
        appliedFilters
    );

    // Datos para la UI según el modo de vista
    const gastos = viewMode === 'normal' 
        ? gastosData?.data || []
        : infiniteQuery.data?.pages.flatMap(page => page.data) || [];
    
    const totalCount = viewMode === 'normal'
        ? gastosData?.meta?.total || 0
        : infiniteQuery.data?.pages[0]?.meta?.total || 0;
    
    const totalPages = viewMode === 'normal'
        ? gastosData?.meta?.totalPages || 1
        : Math.ceil(totalCount / pageSize);

    // Funciones de formato
    const formatMonto = useCallback((gasto: GastoBasico) => {
        return `$${gasto.monto.toLocaleString('es-ES', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    }, []);

    const formatFecha = useCallback((gasto: GastoBasico) => {
        if (!gasto.fecha) return '-';
        return new Date(gasto.fecha).toLocaleDateString('es-ES');
    }, []);

    // Cargar más datos para vista infinita
    const loadMore = useCallback(() => {
        if (infiniteQuery.hasNextPage && !infiniteQuery.isFetchingNextPage) {
            infiniteQuery.fetchNextPage();
        }
    }, [infiniteQuery]);

    return {
        // Data
        gastos,
        totalCount,
        totalPages,
        isLoading: viewMode === 'normal' ? isLoading : infiniteQuery.isLoading,
        error,
        containerRef,
        isVisible,
        
        // Infinite query
        infiniteQuery,
        loadMore,
        
        // Utils
        formatMonto,
        formatFecha,
        preloadNextPage,
    };
};
