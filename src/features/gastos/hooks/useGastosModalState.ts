import { useState, useCallback } from 'react';
import { GastoBasico } from '../hooks/useGastosOptimized';

// Custom hook para manejar el estado de modales
export const useGastosModalState = () => {
    const [selectedItem, setSelectedItem] = useState<GastoBasico | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
    
    // Estado para modal de detalles
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [detailGastoId, setDetailGastoId] = useState<number | null>(null);
    
    // Estado para confirmación de eliminación
    const [itemToDelete, setItemToDelete] = useState<GastoBasico | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const openCreateModal = useCallback(() => {
        setSelectedItem(null);
        setModalMode('create');
        setIsModalOpen(true);
    }, []);

    const openEditModal = useCallback((item: GastoBasico) => {
        setSelectedItem(item);
        setModalMode('edit');
        setIsModalOpen(true);
    }, []);

    const closeModal = useCallback(() => {
        setIsModalOpen(false);
        setSelectedItem(null);
    }, []);

    const openDetailModal = useCallback((item: GastoBasico) => {
        setDetailGastoId(item.id);
        setSelectedItem(item);
        setShowDetailModal(true);
    }, []);

    const closeDetailModal = useCallback(() => {
        setShowDetailModal(false);
        setDetailGastoId(null);
        setSelectedItem(null);
    }, []);

    const openDeleteConfirm = useCallback((item: GastoBasico) => {
        setItemToDelete(item);
        setShowDeleteConfirm(true);
    }, []);

    const closeDeleteConfirm = useCallback(() => {
        setShowDeleteConfirm(false);
        setItemToDelete(null);
    }, []);

    return {
        // State
        selectedItem,
        isModalOpen,
        modalMode,
        showDetailModal,
        detailGastoId,
        itemToDelete,
        showDeleteConfirm,
        
        // Actions
        openCreateModal,
        openEditModal,
        closeModal,
        openDetailModal,
        closeDetailModal,
        openDeleteConfirm,
        closeDeleteConfirm,
    };
};

// Custom hook para manejar filtros y paginación
export const useGastosFiltersState = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(20);
    const [showFilters, setShowFilters] = useState(false);
    const [viewMode, setViewMode] = useState<'normal' | 'infinite'>('normal');

    const handlePageChange = useCallback((page: number) => {
        setCurrentPage(page);
    }, []);

    const resetToFirstPage = useCallback(() => {
        setCurrentPage(1);
    }, []);

    return {
        currentPage,
        pageSize,
        showFilters,
        viewMode,
        setCurrentPage,
        setShowFilters,
        setViewMode,
        handlePageChange,
        resetToFirstPage,
    };
};
