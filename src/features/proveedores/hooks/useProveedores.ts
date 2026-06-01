import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { proveedorService, ProveedorListParams } from '../../../lib/services/proveedorService';

// Hook principal para proveedores (SIN CACHE - MÁXIMA VELOCIDAD)
export function useProveedores(params: ProveedorListParams = {}) {
    return useQuery({
        queryKey: ['proveedores', params],
        queryFn: () => proveedorService.list(params),
        // 🚀 SIN CACHE - PROVEEDORES SIEMPRE ACTUALIZADOS
        staleTime: 0,                    // ⚡ SIN CACHE
        gcTime: 0,                       // ⚡ Sin retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al cambiar ventana
        refetchOnMount: true,            // ✅ Siempre refrescar al montar
        networkMode: 'always',          // ✅ Siempre usar red
    });
}

// Hook para obtener un proveedor específico (SIN CACHE)
export function useProveedor(id: number) {
    return useQuery({
        queryKey: ['proveedor', id],
        queryFn: () => proveedorService.getById(id),
        enabled: !!id,
        // 🚀 SIN CACHE - PROVEEDOR SIEMPRE FRESCO
        staleTime: 0,                    // ⚡ SIN CACHE
        gcTime: 0,                       // ⚡ Sin retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al cambiar ventana
        networkMode: 'always',          // ✅ Siempre usar red
    });
}

// Hook para crear proveedor
export function useCreateProveedor() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: proveedorService.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['proveedores'] });
        }
    });
}

// Hook para actualizar proveedor
export function useUpdateProveedor() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => 
            proveedorService.update(id, data),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['proveedores'] });
            queryClient.invalidateQueries({ queryKey: ['proveedor', variables.id] });
        }
    });
}

// Hook para eliminar proveedor
export function useDeleteProveedor() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: proveedorService.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['proveedores'] });
        }
    });
}

// Hook para búsqueda
export function useSearchProveedores(query: string, filtros: Partial<ProveedorListParams> = {}) {
    return useQuery({
        queryKey: ['proveedores', 'search', query, filtros],
        queryFn: () => proveedorService.search(query, filtros),
        enabled: query.length >= 2,
        staleTime: 0,                    // ⚡ SIN CACHE
        gcTime: 0,                       // ⚡ Sin retención en memoria
    });
}

// Hook para proveedores activos (para selects)
export function useProveedoresActivos() {
    return useQuery({
        queryKey: ['proveedores', 'activos'],
        queryFn: () => proveedorService.getActivos(),
        staleTime: 0,                    // ⚡ SIN CACHE
        gcTime: 0,                       // ⚡ Sin retención en memoria
    });
}

// Hook para obtener proveedores por tipo
export function useProveedoresByTipo(tipo: string, activos = true) {
    return useQuery({
        queryKey: ['proveedores', 'tipo', tipo, activos],
        queryFn: () => proveedorService.getByTipo(tipo, activos),
        enabled: !!tipo,
    });
}

// Hook para estadísticas de proveedor
export function useEstadisticasProveedor(id: number) {
    return useQuery({
        queryKey: ['proveedor', id, 'estadisticas'],
        queryFn: () => proveedorService.getEstadisticas(id),
        enabled: !!id,
        staleTime: 0,                    // ⚡ SIN CACHE
        gcTime: 0,                       // ⚡ Sin retención en memoria
    });
}

// Hook para top proveedores
export function useTopProveedores(limit = 10, filtros: {
    desde?: string;
    hasta?: string;
} = {}) {
    return useQuery({
        queryKey: ['proveedores', 'top', limit, filtros],
        queryFn: () => proveedorService.getTopProveedores(limit, filtros),
        staleTime: 0,                    // ⚡ SIN CACHE
        gcTime: 0,                       // ⚡ Sin retención en memoria
    });
}

// Hook para historial de gastos
export function useHistorialGastosProveedor(id: number, params: {
    page?: number;
    pageSize?: number;
    desde?: string;
    hasta?: string;
} = {}) {
    return useQuery({
        queryKey: ['proveedor', id, 'gastos', params],
        queryFn: () => proveedorService.getHistorialGastos(id, params),
        enabled: !!id,
    });
}

// Hook para activar/desactivar proveedor
export function useToggleActivoProveedor() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ id, activo }: { id: number; activo: boolean }) => 
            proveedorService.toggleActivo(id, activo),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['proveedores'] });
            queryClient.invalidateQueries({ queryKey: ['proveedor', variables.id] });
        }
    });
}

// Hook para validar RUC
export function useValidarRuc(ruc: string) {
    return useQuery({
        queryKey: ['proveedor', 'validar-ruc', ruc],
        queryFn: () => proveedorService.validarRuc(ruc),
        enabled: ruc.length === 11,
        staleTime: 0,                    // ⚡ SIN CACHE
        gcTime: 0,                       // ⚡ Sin retención en memoria
    });
}

// Hook para verificar disponibilidad de nombre
export function useVerificarNombreProveedor(nombre: string, excludeId?: number) {
    return useQuery({
        queryKey: ['proveedor', 'verificar-nombre', nombre, excludeId],
        queryFn: () => proveedorService.verificarNombre(nombre, excludeId),
        enabled: nombre.length >= 3,
        staleTime: 0,                    // ⚡ SIN CACHE
        gcTime: 0,                       // ⚡ Sin retención en memoria
    });
}
