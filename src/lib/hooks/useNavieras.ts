import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { navieraService } from '../services/navieraService';

// Hook para listar navieras
export function useNavieras(params: {
    page?: number;
    pageSize?: number;
    activo?: boolean;
    search?: string;
} = {}) {
    return useQuery({
        queryKey: ['navieras', params],
        queryFn: () => navieraService.list(params),
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
    });
}

// Hook para obtener una naviera específica
export function useNaviera(id: number) {
    return useQuery({
        queryKey: ['naviera', id],
        queryFn: () => navieraService.getById(id),
        enabled: !!id,
    });
}

// Hook para navieras activas (para selects)
export function useNavierasActivas() {
    return useQuery({
        queryKey: ['navieras', 'activas'],
        queryFn: () => navieraService.getActivas(),
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
    });
}

// Hook para crear naviera
export function useCreateNaviera() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: navieraService.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['navieras'] });
        }
    });
}

// Hook para actualizar naviera
export function useUpdateNaviera() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => 
            navieraService.update(id, data),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['navieras'] });
            queryClient.invalidateQueries({ queryKey: ['naviera', variables.id] });
        }
    });
}

// Hook para eliminar naviera
export function useDeleteNaviera() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: navieraService.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['navieras'] });
        }
    });
}

// Hook para búsqueda de navieras
export function useSearchNavieras(query: string) {
    return useQuery({
        queryKey: ['navieras', 'search', query],
        queryFn: () => navieraService.search(query),
        enabled: query.length >= 2,
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
    });
}
