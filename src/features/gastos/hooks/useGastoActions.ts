import { useCallback } from 'react';
import {
    useCreateGastoOptimized,
    useUpdateGastoOptimized,
    useDeleteGastoOptimized,
    GastoBasico
} from './useGastosOptimized';

export const useGastoActions = (
    closeModal: () => void,
    closeDeleteConfirm: () => void
) => {
    const createMutation = useCreateGastoOptimized();
    const updateMutation = useUpdateGastoOptimized();
    const deleteMutation = useDeleteGastoOptimized();

    const handleFormSubmit = useCallback(async (data: any, modalMode: 'create' | 'edit', selectedItem: GastoBasico | null) => {
        try {
            if (modalMode === 'create') {
                await createMutation.mutateAsync(data);
                closeModal();
            } else if (modalMode === 'edit' && selectedItem?.id) {
                await updateMutation.mutateAsync({ id: selectedItem.id, data });
                closeModal();
            }
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    }, [createMutation, updateMutation, closeModal]);

    const confirmDelete = useCallback(async (itemToDelete: GastoBasico | null) => {
        if (itemToDelete?.id) {
            deleteMutation.mutate(itemToDelete.id, {
                onSuccess: () => {
                    console.log('✅ Gasto eliminado exitosamente');
                    closeDeleteConfirm();
                },
                onError: (error) => {
                    console.error('❌ Error deleting gasto:', error);
                    closeDeleteConfirm();
                }
            });
        }
    }, [deleteMutation, closeDeleteConfirm]);

    const getInitialFormData = useCallback((selectedItem: GastoBasico | null) => {
        if (!selectedItem) return undefined;
        
        // � IMPORTANTE: GastoBasico solo tiene campos limitados
        // Para edición necesitamos usar useGastoDetail en el componente padre
        // Por ahora retornamos lo que tenemos disponible
        return {
            descripcion: selectedItem.descripcion || '',
            monto: selectedItem.monto || 0,
            fecha: selectedItem.fecha ? selectedItem.fecha.split('T')[0] : new Date().toISOString().split('T')[0],
            // Los demás campos se cargarán con useGastoDetail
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
