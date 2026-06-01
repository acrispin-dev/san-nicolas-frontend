import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { IngresoBasico } from './useIngresoDetail';
import { CreateIngresoForm, UpdateIngresoForm } from '../types';
import httpClient from '@/lib/http';

/**
 * Hook para crear ingresos
 */
export function useCreateIngresoOptimized() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: async (data: CreateIngresoForm) => {
            const response = await httpClient.post('/ingresos', data);
            return response.data;
        },
        onSuccess: () => {
            // Invalidar cache de ingresos para refrescar la lista
            queryClient.invalidateQueries({ queryKey: ['ingresos'] });
            queryClient.invalidateQueries({ queryKey: ['ingreso-detail'] });
        },
        onError: (error) => {
            console.error('❌ Error al crear ingreso:', error);
        }
    });
}

/**
 * Hook para actualizar ingresos
 */
export function useUpdateIngresoOptimized() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: async ({ id, data }: { id: number; data: UpdateIngresoForm }) => {
            const response = await httpClient.put(`/ingresos/${id}`, data);
            return response.data;
        },
        onSuccess: (_, variables) => {
            // Invalidar cache específico y general
            queryClient.invalidateQueries({ queryKey: ['ingresos'] });
            queryClient.invalidateQueries({ queryKey: ['ingreso-detail', variables.id] });
        },
        onError: (error) => {
            console.error('❌ Error al actualizar ingreso:', error);
        }
    });
}

/**
 * Hook para eliminar ingresos
 */
export function useDeleteIngresoOptimized() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: async (id: number) => {
            await httpClient.delete(`/ingresos/${id}`);
        },
        onSuccess: (_, id) => {
            // Invalidar cache y remover entrada específica
            queryClient.invalidateQueries({ queryKey: ['ingresos'] });
            queryClient.removeQueries({ queryKey: ['ingreso-detail', id] });
        },
        onError: (error) => {
            console.error('❌ Error al eliminar ingreso:', error);
        }
    });
}

/**
 * Hook para manejar acciones de ingresos
 */
export const useIngresoActions = (
    closeModal: () => void,
    closeDeleteConfirm: () => void
) => {
    const createMutation = useCreateIngresoOptimized();
    const updateMutation = useUpdateIngresoOptimized();
    const deleteMutation = useDeleteIngresoOptimized();

    const handleFormSubmit = useCallback(async (
        data: CreateIngresoForm, 
        modalMode: 'create' | 'edit', 
        selectedItem: IngresoBasico | null
    ) => {
        try {
            if (modalMode === 'create') {
                await createMutation.mutateAsync(data);
                closeModal();
            } else if (modalMode === 'edit' && selectedItem?.id) {
                await updateMutation.mutateAsync({ id: selectedItem.id, data });
                closeModal();
            }
        } catch (error) {
            console.error('❌ useIngresoActions - Error submitting form:', error);
            // No cerramos el modal en caso de error para que el usuario pueda ver el mensaje
        }
    }, [createMutation, updateMutation, closeModal]);

    const confirmDelete = useCallback(async (itemToDelete: IngresoBasico | null) => {
        if (itemToDelete?.id) {
            deleteMutation.mutate(itemToDelete.id, {
                onSuccess: () => {
                    console.log('✅ Ingreso eliminado exitosamente');
                    closeDeleteConfirm();
                },
                onError: (error) => {
                    console.error('❌ Error deleting ingreso:', error);
                    closeDeleteConfirm();
                }
            });
        }
    }, [deleteMutation, closeDeleteConfirm]);

    const getInitialFormData = useCallback((selectedItem: IngresoBasico | null) => {
        if (!selectedItem) return undefined;
        
        // IngresoBasico solo tiene campos limitados
        // Para edición necesitamos usar useIngresoDetail en el componente padre
        // Por ahora retornamos lo que tenemos disponible
        return {
            concepto: selectedItem.concepto || '',
            monto: selectedItem.monto || 0,
            fecha: selectedItem.fecha ? selectedItem.fecha.split('T')[0] : new Date().toISOString().split('T')[0],
            moneda: selectedItem.moneda || 'PEN',
        };
    }, []);

    return {
        createMutation,
        updateMutation,
        deleteMutation,
        handleFormSubmit,
        confirmDelete,
        getInitialFormData,
    };
};

export default useIngresoActions;
