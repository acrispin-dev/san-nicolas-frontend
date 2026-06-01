import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { CatalogosControllerApi, ContenedorControllerApi } from '@/api';
import { globalApiConfig } from '@/api/config';
import httpClient from '@/lib/http';
import { CategoriaIngreso, ContenedorLookup } from '../types';

const catalogosApi = new CatalogosControllerApi(globalApiConfig);
const contenedorApi = new ContenedorControllerApi(globalApiConfig);

// Opciones de monedas estándar
export const monedasOptions = [
    { value: 'PEN', label: 'PEN - Soles' },
    { value: 'USD', label: 'USD - Dólares' },
    { value: 'EUR', label: 'EUR - Euros' },
];

/**
 * Hook principal para obtener todos los catálogos necesarios para ingresos
 * OPTIMIZADO para evitar múltiples llamados
 */
export function useIngresoCatalogos() {
    // Categorías de ingreso
    const { 
        data: categoriasData, 
        isLoading: isLoadingCategorias,
        error: errorCategorias 
    } = useQuery({
        queryKey: ['catalogos', 'ingreso-categorias'],
        queryFn: async () => {
            try {
                const paginationQuery = { page: 1, pageSize: 100 };
                const response = await catalogosApi.ingresoCategorias(paginationQuery);
                return response.data;
            } catch (error) {
                console.error('❌ Error al cargar categorías de ingreso:', error);
                // Fallback con HTTP directo si la API generada falla
                try {
                    const response = await httpClient.get('/catalogos/ingreso-categorias?page=1&pageSize=100');
                    return response.data;
                } catch (fallbackError) {
                    console.error('❌ Error en fallback de categorías:', fallbackError);
                    return { data: [] };
                }
            }
        },
        staleTime: 15 * 60 * 1000, // 15 minutos - MÁS cache para evitar refetches
        gcTime: 60 * 60 * 1000, // 1 hora - MÁS retención en memoria
        refetchOnWindowFocus: false, // NO refetch al cambiar foco
        refetchOnReconnect: false, // NO refetch al reconectar
    });

    // Contenedores
    const { 
        data: contenedoresData, 
        isLoading: isLoadingContenedores,
        error: errorContenedores 
    } = useQuery({
        queryKey: ['catalogos', 'contenedores'],
        queryFn: async () => {
            try {
                const paginationQuery = { page: 1, pageSize: 100 };
                const response = await contenedorApi.list6(paginationQuery);
                return response.data;
            } catch (error) {
                console.error('❌ Error al cargar contenedores:', error);
                return { data: [] };
            }
        },
        staleTime: 10 * 60 * 1000, // 10 minutos - MÁS cache
        gcTime: 30 * 60 * 1000, // 30 minutos - MÁS retención
        refetchOnWindowFocus: false, // NO refetch al cambiar foco
        refetchOnReconnect: false, // NO refetch al reconectar
    });

    // Procesar datos de categorías con useMemo para evitar re-renders
    const categorias: CategoriaIngreso[] = useMemo(() => {
        if (!Array.isArray(categoriasData?.data)) return [];
        
        return categoriasData.data.map((item: any) => ({
            id: item.id,
            nombre: item.nombre,
            codigo: item.codigo,
            descripcion: item.descripcion
        }));
    }, [categoriasData?.data]);

    // Procesar datos de contenedores con useMemo para evitar re-renders
    const contenedores: ContenedorLookup[] = useMemo(() => {
        if (!Array.isArray(contenedoresData?.data)) return [];
        
        return contenedoresData.data.map((item: any) => ({
            id: item.id,
            codigo: item.codigo,
            naviera: typeof item.naviera === 'object' ? item.naviera?.nombre : item.naviera,
            estado: item.estado
        }));
    }, [contenedoresData?.data]);

    const isLoading = isLoadingCategorias || isLoadingContenedores;
    const hasError = errorCategorias || errorContenedores;

    return {
        // Datos procesados
        categorias,
        contenedores,
        monedasOptions,
        
        // Estados de carga
        isLoading,
        isLoadingCategorias,
        isLoadingContenedores,
        
        // Errores
        hasError,
        errorCategorias,
        errorContenedores,
        
        // Datos raw por si se necesitan
        categoriasData,
        contenedoresData,
    };
}

/**
 * Hook optimizado solo para categorías de ingreso
 */
export function useCategoriasIngreso() {
    return useQuery({
        queryKey: ['catalogos', 'ingreso-categorias'],
        queryFn: async () => {
            try {
                const paginationQuery = { page: 1, pageSize: 100 };
                const response = await catalogosApi.ingresoCategorias(paginationQuery);
                return response.data?.data || [];
            } catch (error) {
                console.error('❌ Error al cargar categorías de ingreso:', error);
                const response = await httpClient.get('/catalogos/ingreso-categorias?page=1&pageSize=100');
                return response.data?.data || [];
            }
        },
        staleTime: 10 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
    });
}

/**
 * Hook optimizado solo para contenedores
 */
export function useContenedores() {
    return useQuery({
        queryKey: ['catalogos', 'contenedores'],
        queryFn: async () => {
            try {
                const paginationQuery = { page: 1, pageSize: 100 };
                const response = await contenedorApi.list6(paginationQuery);
                return response.data?.data || [];
            } catch (error) {
                console.error('❌ Error al cargar contenedores:', error);
                return [];
            }
        },
        staleTime: 5 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });
}
