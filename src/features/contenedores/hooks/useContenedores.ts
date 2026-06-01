import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { contenedorService, ContenedorListParams } from '../../../lib/services/contenedorService';
import { navieraService } from '../../../lib/services/navieraService';

// Hook principal para contenedores (SIN CACHE - MÁXIMA VELOCIDAD)
export function useContenedores(params: ContenedorListParams = {}) {
    return useQuery({
        queryKey: ['contenedores', params],
        queryFn: () => contenedorService.list(params),
        // 🚀 CONFIGURACIÓN SIN CACHE PARA VELOCIDAD MÁXIMA
        staleTime: 0,                    // ✅ Datos siempre obsoletos
        gcTime: 0,                       // ✅ Sin retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al cambiar ventana
        refetchOnMount: true,            // ✅ Siempre refrescar al montar
        refetchOnReconnect: true,        // ✅ Refrescar al reconectar
        refetchInterval: false,          // ✅ Sin polling (mejor performance)
        networkMode: 'always',          // ✅ Siempre usar red
        notifyOnChangeProps: 'all',     // ✅ Notificar todos los cambios
    });
}

// Hook para obtener un contenedor específico (SIN CACHE)
export function useContenedor(id: number) {
    return useQuery({
        queryKey: ['contenedor', id],
        queryFn: () => contenedorService.getById(id),
        enabled: !!id,
        // 🚀 SIN CACHE - SIEMPRE DATOS FRESCOS
        staleTime: 0,                    // ✅ Datos siempre obsoletos
        gcTime: 0,                       // ✅ Sin retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al cambiar ventana
        refetchOnMount: true,            // ✅ Siempre refrescar al montar
        networkMode: 'always',          // ✅ Siempre usar red
    });
}

// Hook para buscar contenedor por código específico (SIN CACHE)
export function useBuscarContenedorPorCodigo(codigo: string) {
    return useQuery({
        queryKey: ['contenedor', 'buscar', codigo],
        queryFn: () => contenedorService.buscarPorCodigo(codigo),
        enabled: !!codigo && codigo.length >= 3, // Solo buscar con al menos 3 caracteres
        // 🚀 SIN CACHE - BÚSQUEDAS SIEMPRE FRESCAS
        staleTime: 0,                    // ✅ Datos siempre obsoletos
        gcTime: 0,                       // ✅ Sin retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al cambiar ventana
        networkMode: 'always',          // ✅ Siempre usar red
    });
}

// Hook para crear contenedor (optimizado)
export function useCreateContenedor() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: (data: any) => contenedorService.create(data), // ✅ CORRECCIÓN: Arrow function para preservar contexto
        onSuccess: (newContenedor) => {
            console.log('🔄 useCreateContenedor - Invalidando caché después de creación exitosa');
            console.log('📦 Nuevo contenedor creado:', newContenedor);
            
            // 1. Invalidar TODAS las consultas de contenedores (sin restricciones)
            queryClient.invalidateQueries({ 
                queryKey: ['contenedores'],
                exact: false,
                refetchType: 'all' // ✅ CAMBIO: 'all' en lugar de 'active'
            });
            
            // 2. Forzar refetch inmediato de las consultas activas
            queryClient.refetchQueries({
                queryKey: ['contenedores'],
                exact: false,
                type: 'active'
            });
            
            // 3. Invalidar estadísticas relacionadas
            queryClient.invalidateQueries({ 
                queryKey: ['contenedores', 'estadisticas'],
                refetchType: 'all'
            });
            
            queryClient.invalidateQueries({ 
                queryKey: ['estadisticas'],
                refetchType: 'all'
            });
            
            // Agregar el nuevo contenedor al caché
            queryClient.setQueryData(['contenedor', newContenedor.id], newContenedor);
            
            console.log('✅ useCreateContenedor - Caché invalidado correctamente');
        },
        onError: (error) => {
            console.error('❌ useCreateContenedor - Error en creación:', error);
        }
    });
}

// Hook para actualizar contenedor (optimizado con optimistic updates)
export function useUpdateContenedor() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => 
            contenedorService.update(id, data),
        
        // Optimistic update - actualizar UI inmediatamente
        onMutate: async ({ id, data }) => {
            console.log('� useUpdateContenedor - Aplicando optimistic update');
            
            // Cancelar cualquier refetch en progreso
            await queryClient.cancelQueries({ queryKey: ['contenedores'] });
            await queryClient.cancelQueries({ queryKey: ['contenedor', id] });
            
            // Snapshot del estado anterior por si necesitamos rollback
            const previousContenedor = queryClient.getQueryData(['contenedor', id]);
            const previousContenedores = queryClient.getQueryData(['contenedores']);
            
            // Actualizar optimísticamente el contenedor individual
            queryClient.setQueryData(['contenedor', id], (old: any) => ({
                ...old,
                ...data,
                updatedAt: new Date().toISOString()
            }));
            
            // Actualizar optimísticamente las listas de contenedores
            queryClient.setQueriesData(
                { queryKey: ['contenedores'], exact: false },
                (old: any) => {
                    if (!old?.data) return old;
                    return {
                        ...old,
                        data: old.data.map((contenedor: any) => 
                            contenedor.id === id 
                                ? { ...contenedor, ...data, updatedAt: new Date().toISOString() }
                                : contenedor
                        )
                    };
                }
            );
            
            return { previousContenedor, previousContenedores };
        },
        
        onSuccess: (updatedContenedor, variables) => {
            console.log('🔄 useUpdateContenedor - Confirmando actualización del servidor');
            
            // Actualizar con los datos reales del servidor
            queryClient.setQueryData(['contenedor', variables.id], updatedContenedor);
            
            // Invalidar para asegurar consistencia total
            queryClient.invalidateQueries({ 
                queryKey: ['contenedores'],
                exact: false,
                refetchType: 'active'
            });
            
            queryClient.invalidateQueries({ 
                queryKey: ['contenedores', 'estadisticas'],
                refetchType: 'active'
            });
            
            queryClient.invalidateQueries({ 
                queryKey: ['estadisticas'],
                refetchType: 'active'
            });
            
            console.log('✅ useUpdateContenedor - Actualización confirmada');
        },
        
        onError: (error, variables, context) => {
            console.error('❌ useUpdateContenedor - Error, revirtiendo cambios optimistas');
            
            // Revertir cambios optimistas en caso de error
            if (context?.previousContenedor) {
                queryClient.setQueryData(['contenedor', variables.id], context.previousContenedor);
            }
            if (context?.previousContenedores) {
                queryClient.setQueryData(['contenedores'], context.previousContenedores);
            }
        }
    });
}

// Hook para eliminar contenedor
export function useDeleteContenedor() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: (id: number) => contenedorService.delete(id), // ✅ CORRECCIÓN: Arrow function para preservar contexto
        
        // Optimistic update - remove from UI immediately
        onMutate: async (deletedId) => {
            console.log('�️ useDeleteContenedor - Aplicando eliminación optimista para ID:', deletedId);
            
            // Cancel any outgoing queries for contenedores
            await queryClient.cancelQueries({ queryKey: ['contenedores'] });
            
            // Snapshot previous data for potential rollback
            const previousData = queryClient.getQueriesData({ queryKey: ['contenedores'] });
            
            // Optimistically remove the item from all contenedores queries
            queryClient.setQueriesData(
                { queryKey: ['contenedores'], exact: false },
                (old: any) => {
                    if (!old?.data) return old;
                    return {
                        ...old,
                        data: old.data.filter((item: any) => item.id !== deletedId),
                        meta: {
                            ...old.meta,
                            totalElements: Math.max((old.meta?.totalElements || 1) - 1, 0)
                        }
                    };
                }
            );
            
            console.log('✅ useDeleteContenedor - Eliminación optimista aplicada');
            return { previousData };
        },
        
        onSuccess: (_, deletedId) => {
            console.log('🔄 useDeleteContenedor - Confirmando eliminación del servidor');
            
            // Remove from individual cache
            queryClient.removeQueries({ queryKey: ['contenedor', deletedId] });
            
            // Invalidate all contenedores queries to ensure consistency
            queryClient.invalidateQueries({ 
                queryKey: ['contenedores'],
                exact: false,
                refetchType: 'active'
            });
            
            // Invalidate related statistics
            queryClient.invalidateQueries({ 
                queryKey: ['contenedores', 'estadisticas'],
                refetchType: 'active'
            });
            
            queryClient.invalidateQueries({ 
                queryKey: ['estadisticas'],
                refetchType: 'active'
            });
            
            console.log('✅ useDeleteContenedor - Eliminación confirmada y caché invalidado');
        },
        
        onError: (error, deletedId, context) => {
            console.error('❌ useDeleteContenedor - Error en eliminación, revirtiendo cambios optimistas:', error);
            
            // Rollback optimistic updates on error
            if (context?.previousData) {
                context.previousData.forEach(([queryKey, data]) => {
                    queryClient.setQueryData(queryKey, data);
                });
            }
        }
    });
}

// Hook para búsqueda (SIN CACHE)
export function useSearchContenedores(query: string, filters: Partial<ContenedorListParams> = {}) {
    return useQuery({
        queryKey: ['contenedores', 'search', query, filters],
        queryFn: () => contenedorService.search(query, filters),
        enabled: query.length >= 2,
        // 🚀 SIN CACHE - BÚSQUEDAS SIEMPRE ACTUALIZADAS
        staleTime: 0,                    // ✅ Datos siempre obsoletos
        gcTime: 0,                       // ✅ Sin retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al cambiar ventana
        networkMode: 'always',          // ✅ Siempre usar red
    });
}

// Hook para contenedores por estado (SIN CACHE)
export function useContenedoresByEstado(estado: string, params: Partial<ContenedorListParams> = {}) {
    return useQuery({
        queryKey: ['contenedores', 'estado', estado, params],
        queryFn: () => contenedorService.getByEstado(estado, params),
        enabled: !!estado,
        // 🚀 SIN CACHE - ESTADOS SIEMPRE ACTUALIZADOS
        staleTime: 0,                    // ✅ Datos siempre obsoletos
        gcTime: 0,                       // ✅ Sin retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al cambiar ventana
        networkMode: 'always',          // ✅ Siempre usar red
    });
}

// Hook para próximas llegadas (SIN CACHE)
export function useProximasLlegadas(dias = 7) {
    return useQuery({
        queryKey: ['contenedores', 'proximas-llegadas', dias],
        queryFn: () => contenedorService.getProximasLlegadas(dias),
        // 🚀 SIN CACHE - LLEGADAS SIEMPRE ACTUALIZADAS
        staleTime: 0,                    // ✅ Datos siempre obsoletos
        gcTime: 0,                       // ✅ Sin retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al cambiar ventana
        networkMode: 'always',          // ✅ Siempre usar red
    });
}

// Hook para estadísticas (SIN CACHE)
export function useEstadisticasContenedores(enabled: boolean = true) {
    return useQuery({
        queryKey: ['contenedores', 'estadisticas'],
        queryFn: () => contenedorService.getEstadisticas(),
        enabled: enabled,
        // 🚀 SIN CACHE - ESTADÍSTICAS SIEMPRE FRESCAS
        staleTime: 0,                    // ✅ Datos siempre obsoletos
        gcTime: 0,                       // ✅ Sin retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al cambiar ventana
        refetchOnMount: true,            // ✅ Siempre refrescar al montar
        networkMode: 'always',          // ✅ Siempre usar red
        retry: 1,                        // ✅ Solo un retry para evitar spam
    });
}

// Hook para cambiar estado
export function useCambiarEstadoContenedor() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ id, estado, observaciones }: { 
            id: number; 
            estado: string; 
            observaciones?: string 
        }) => contenedorService.cambiarEstado(id, estado, observaciones),
        onSuccess: (updatedContenedor, variables) => {
            console.log('🔄 useCambiarEstadoContenedor - Invalidando caché después de cambio de estado');
            
            // Actualizar caché específico del contenedor
            queryClient.setQueryData(['contenedor', variables.id], updatedContenedor);
            
            // Invalidar todas las consultas relacionadas de forma agresiva
            queryClient.invalidateQueries({ 
                queryKey: ['contenedores'],
                refetchType: 'active'
            });
            
            queryClient.invalidateQueries({ 
                queryKey: ['contenedores', 'estadisticas'],
                refetchType: 'active'
            });
            
            queryClient.invalidateQueries({ 
                queryKey: ['estadisticas'],
                refetchType: 'active'
            });
            
            console.log('✅ useCambiarEstadoContenedor - Caché invalidado correctamente');
        },
        onError: (error, variables) => {
            console.error('❌ useCambiarEstadoContenedor - Error en cambio de estado:', error);
        }
    });
}

// Hook para operaciones en lote
export function useBulkUpdateEstado() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ ids, estado }: { ids: number[]; estado: string }) => 
            contenedorService.bulkUpdateEstado(ids, estado),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['contenedores'] });
            queryClient.invalidateQueries({ queryKey: ['contenedores', 'estadisticas'] });
        }
    });
}

// Hook para obtener catálogos necesarios en formularios (SIN CACHE)
export function useContenedorCatalogos() {
    const navierasQuery = useQuery({
        queryKey: ['navieras', 'activas'],
        queryFn: () => navieraService.list({ activo: true }),
        // 🚀 SIN CACHE - CATÁLOGOS SIEMPRE ACTUALIZADOS
        staleTime: 0,                    // ✅ Datos siempre obsoletos
        gcTime: 0,                       // ✅ Sin retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al cambiar ventana
        networkMode: 'always',          // ✅ Siempre usar red
    });

    // Estados predefinidos para contenedores
    const estadosOptions = [
        { value: 'PROGRAMADO', label: 'Programado' },
        { value: 'EN PROCESO', label: 'En Proceso' },
        { value: 'EN_TRANSITO', label: 'En Tránsito' },
        { value: 'ARRIBADO', label: 'Arribado' },
        { value: 'DESCARGADO', label: 'Descargado' },
        { value: 'ENTREGADO', label: 'Entregado' },
        { value: 'DEVUELTO', label: 'Devuelto' },
    ];

    return {
        navieras: navierasQuery.data?.data || [],
        estadosOptions,
        isLoadingNavieras: navierasQuery.isLoading,
        errorNavieras: navierasQuery.error,
    };
}

// Hook utilidad para refrescar datos manualmente
export function useRefreshContenedores() {
    const queryClient = useQueryClient();
    
    return {
        refreshAll: () => {
            console.log('🔄 Refrescando todos los datos de contenedores manualmente');
            queryClient.invalidateQueries({ 
                queryKey: ['contenedores'],
                refetchType: 'active'
            });
            queryClient.invalidateQueries({ 
                queryKey: ['estadisticas'],
                refetchType: 'active'
            });
        },
        clearCache: () => {
            console.log('🧹 Limpiando caché de contenedores');
            queryClient.removeQueries({ queryKey: ['contenedores'] });
            queryClient.removeQueries({ queryKey: ['estadisticas'] });
        }
    };
}
