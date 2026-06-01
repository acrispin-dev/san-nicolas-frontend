import { useState, useCallback } from 'react';
import { IngresoBasico } from '../hooks/useIngresoDetail';

// Custom hook para manejar el estado de modales de ingresos
export const useIngresosModalState = () => {
    const [selectedItem, setSelectedItem] = useState<IngresoBasico | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
    
    // Estado para modal de detalles
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [detailIngresoId, setDetailIngresoId] = useState<number | null>(null);
    
    // Estado para confirmación de eliminación
    const [itemToDelete, setItemToDelete] = useState<IngresoBasico | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const openCreateModal = useCallback(() => {
        setSelectedItem(null);
        setModalMode('create');
        setIsModalOpen(true);
    }, []);

    const openEditModal = useCallback((item: IngresoBasico) => {
        setSelectedItem(item);
        setModalMode('edit');
        setIsModalOpen(true);
    }, []);

    const closeModal = useCallback(() => {
        setIsModalOpen(false);
        setSelectedItem(null);
    }, []);

    const openDetailModal = useCallback((item: IngresoBasico) => {
        setDetailIngresoId(item.id);
        setSelectedItem(item);
        setShowDetailModal(true);
    }, []);

    const closeDetailModal = useCallback(() => {
        setShowDetailModal(false);
        setDetailIngresoId(null);
        setSelectedItem(null);
    }, []);

    const openDeleteConfirm = useCallback((item: IngresoBasico) => {
        setItemToDelete(item);
        setShowDeleteConfirm(true);
    }, []);

    const closeDeleteConfirm = useCallback(() => {
        setShowDeleteConfirm(false);
        setItemToDelete(null);
    }, []);

    return {
        // Estado del modal principal
        selectedItem,
        isModalOpen,
        modalMode,
        
        // Estado del modal de detalles
        showDetailModal,
        detailIngresoId,
        
        // Estado de confirmación de eliminación
        itemToDelete,
        showDeleteConfirm,
        
        // Funciones para modal principal
        openCreateModal,
        openEditModal,
        closeModal,
        
        // Funciones para modal de detalles
        openDetailModal,
        closeDetailModal,
        
        // Funciones para confirmación de eliminación
        openDeleteConfirm,
        closeDeleteConfirm,
    };
};

export default useIngresosModalState;
