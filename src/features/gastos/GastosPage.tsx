import React, { useState, useMemo, useEffect } from 'react';
import { Table, Pagination } from '../../components/Table';
import { ActionGroup, EditButton, DeleteButton } from '../../components/ActionButton';
import { Button, Modal, Alert } from '../../components/ui';
import { GastosFilters, defaultFilters } from './types';
import { useGastoCatalogosOptimized, GastoBasico, useGastoDetail } from './hooks/useGastosOptimized';
import { useGastosModalState, useGastosFiltersState } from './hooks/useGastosModalState';
import { useGastoActions } from './hooks/useGastoActions';
import { useGastosData } from './hooks/useGastosData';
import { GastoForm } from './components/GastoForm';
import { GastosFiltersForm } from './components/GastosFilters';
import { GastoDetailModal } from './components/GastoDetailModal';

// Componente para mostrar acciones en tabla simplificada
const RenderActions = ({ 
    item, 
    onEdit, 
    onDelete,
    onView 
}: { 
    item: GastoBasico;
    onEdit: (item: GastoBasico) => void;
    onDelete: (item: GastoBasico) => void;
    onView: (item: GastoBasico) => void;
}) => (
    <ActionGroup>
        <Button
            variant="ghost"
            size="sm"
            onClick={() => onView(item)}
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
        </Button>
        <EditButton onClick={() => onEdit(item)} />
        <DeleteButton onClick={() => onDelete(item)} />
    </ActionGroup>
);

export default function GastosOptimizedPage() {
    // Estados principales
    const [filters, setFilters] = useState<GastosFilters>(defaultFilters);
    const [appliedFilters, setAppliedFilters] = useState<GastosFilters>(defaultFilters);

    // 🔍 Debug: Monitorear cambios en appliedFilters
    useEffect(() => {
        console.log('🔄 GastosPage - appliedFilters cambió:', appliedFilters);
    }, [appliedFilters]);

    // Hooks personalizados para separar responsabilidades
    const modalState = useGastosModalState();
    const filtersState = useGastosFiltersState();
    const gastosData = useGastosData(appliedFilters, filtersState.currentPage, filtersState.pageSize, filtersState.viewMode);
    const gastoActions = useGastoActions(modalState.closeModal, modalState.closeDeleteConfirm);

    // 🔧 CORRECCIÓN: Obtener datos completos para edición
    const gastoCompleto = useGastoDetail(
        modalState.selectedItem?.id || null, 
        modalState.isModalOpen && modalState.modalMode === 'edit'
    );

    // Hooks de catálogos con cache agresivo (se usan en el modal de detalles)
    useGastoCatalogosOptimized();

    // Handlers para acciones simplificadas
    const handleEdit = (item: GastoBasico) => modalState.openEditModal(item);
    const handleView = (item: GastoBasico) => modalState.openDetailModal(item);
    const handleDelete = (item: GastoBasico) => modalState.openDeleteConfirm(item);

    const handleFormSubmit = async (data: any) => {
        await gastoActions.handleFormSubmit(data, modalState.modalMode, modalState.selectedItem);
    };

    // ⚡ OPTIMIZACIÓN: Memoizar datos iniciales para evitar renders infinitos
    const formInitialData = useMemo(() => {
        if (modalState.modalMode === 'create') {
            return undefined; // Formulario vacío para crear
        }

        // Para edición, usar datos completos si están disponibles
        if (gastoCompleto.data) {
            return {
                descripcion: gastoCompleto.data.descripcion || '',
                monto: gastoCompleto.data.monto || 0,
                fecha: gastoCompleto.data.fecha ? gastoCompleto.data.fecha.split('T')[0] : new Date().toISOString().split('T')[0],
                categoriaId: gastoCompleto.data.categoriaId || undefined,
                moneda: gastoCompleto.data.moneda || 'PEN',
                proveedorId: gastoCompleto.data.proveedorId || undefined,
                contenedorId: gastoCompleto.data.contenedorId || undefined,
            };
        }

        // Fallback a datos básicos mientras se cargan los completos
        return gastoActions.getInitialFormData(modalState.selectedItem);
    }, [modalState.modalMode, gastoCompleto.data, gastoActions, modalState.selectedItem]);

    const confirmDelete = () => {
        gastoActions.confirmDelete(modalState.itemToDelete);
    };

    const handleSearch = () => {
        console.log('🔍 GastosPage.handleSearch - Aplicando filtros:', filters);
        setAppliedFilters(filters);
        filtersState.resetToFirstPage();
        console.log('✅ GastosPage.handleSearch - Filtros aplicados y página reseteada');
    };

    const handleClearFilters = () => {
        setFilters(defaultFilters);
        setAppliedFilters(defaultFilters);
        filtersState.resetToFirstPage();
    };

    const handlePageChange = (page: number) => {
        filtersState.handlePageChange(page);
        setTimeout(gastosData.preloadNextPage, 100);
    };

    // Función para renderizar acciones
    const renderActionsColumn = (item: GastoBasico) => (
        <RenderActions 
            item={item} 
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={handleView}
        />
    );

    // Verificar si hay filtros activos
    const hasActiveFilters = Object.values(appliedFilters).some(value => 
        value !== null && value !== undefined && value !== ''
    );

    if (gastosData.error) {
        return (
            <div className="p-6">
                <Alert type="error" title="Error">
                    Error al cargar gastos: {gastosData.error.message}
                </Alert>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6" ref={gastosData.containerRef}>
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold bg-gradient-to-r from-gray-900 to-blue-600 dark:from-white dark:to-blue-400 bg-clip-text text-transparent">
                        Gastos Optimizados
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Gestión optimizada con lazy loading, debounce y cache inteligente
                    </p>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                        Total: {gastosData.totalCount} registros
                    </div>
                    {!gastosData.isVisible && (
                        <div className="text-xs text-yellow-600 dark:text-yellow-400">
                            Lazy Loading Activado
                        </div>
                    )}
                </div>
            </div>

            {/* Contenedor principal con glassmorphism */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-2xl overflow-hidden">
                {/* Filtros y acciones */}
                <div className="p-6 border-b border-white/20 dark:border-white/10 bg-gradient-to-r from-white/50 to-blue-50/30 dark:from-gray-800/50 dark:to-blue-900/20">
                    <div className="flex gap-4 items-center justify-between">
                        <div className="flex gap-4 items-center">
                            <Button
                                variant="outline"
                                onClick={() => filtersState.setShowFilters(!filtersState.showFilters)}
                                className={hasActiveFilters ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : ''}
                            >
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
                                </svg>
                                {filtersState.showFilters ? 'Ocultar filtros' : 'Mostrar filtros'}
                                {hasActiveFilters && (
                                    <span className="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50 rounded-full">
                                        Activos
                                    </span>
                                )}
                            </Button>

                            {/* Toggle de vista */}
                            <div className="flex items-center space-x-2">
                                <Button
                                    variant={filtersState.viewMode === 'normal' ? 'primary' : 'outline'}
                                    size="sm"
                                    onClick={() => filtersState.setViewMode('normal')}
                                >
                                    Paginado
                                </Button>
                                <Button
                                    variant={filtersState.viewMode === 'infinite' ? 'primary' : 'outline'}
                                    size="sm"
                                    onClick={() => filtersState.setViewMode('infinite')}
                                >
                                    Infinito
                                </Button>
                            </div>
                        </div>

                        <Button
                            variant="primary"
                            onClick={modalState.openCreateModal}
                            className="shadow-lg"
                        >
                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Nuevo Gasto
                        </Button>
                    </div>

                    {/* Mostrar filtros activos */}
                    {hasActiveFilters && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {appliedFilters.descripcion && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                    Descripción: {appliedFilters.descripcion}
                                </span>
                            )}
                            {appliedFilters.fechaDesde && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                    Desde: {appliedFilters.fechaDesde}
                                </span>
                            )}
                            {appliedFilters.fechaHasta && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                    Hasta: {appliedFilters.fechaHasta}
                                </span>
                            )}
                            <button
                                onClick={handleClearFilters}
                                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50"
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    )}
                </div>

                {/* Panel de filtros colapsible */}
                {filtersState.showFilters && (
                    <div className="p-6 border-b border-white/20 dark:border-white/10 bg-gray-50/50 dark:bg-gray-800/30">
                        <GastosFiltersForm
                            filters={filters}
                            onFiltersChange={setFilters}
                            onSearch={handleSearch}
                            onClearFilters={handleClearFilters}
                        />
                    </div>
                )}

                {/* Tabla simplificada */}
                <div className="overflow-hidden">
                    <Table
                        data={gastosData.gastos}
                        columns={[
                            { header: 'ID', accessor: (it: GastoBasico) => it.id || '-' },
                            { header: 'Descripción', accessor: (it: GastoBasico) => it.descripcion || '-' },
                            { header: 'Monto', accessor: (it: GastoBasico) => typeof it.monto === 'number' ? it.monto.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-' },
                            { header: 'Fecha', accessor: (it: GastoBasico) => gastosData.formatFecha(it) },
                            { header: 'Opciones', accessor: renderActionsColumn },
                        ]}
                        isLoading={gastosData.isLoading}
                        noDataMessage={
                            hasActiveFilters 
                                ? "No se encontraron gastos con los filtros aplicados"
                                : "No hay gastos disponibles"
                        }
                    />
                </div>

                {/* Vista infinita - Botón cargar más */}
                {filtersState.viewMode === 'infinite' && gastosData.infiniteQuery.hasNextPage && (
                    <div className="p-4 text-center border-t border-white/20 dark:border-white/10">
                        <Button
                            variant="outline"
                            onClick={gastosData.loadMore}
                            disabled={gastosData.infiniteQuery.isFetchingNextPage}
                        >
                            {gastosData.infiniteQuery.isFetchingNextPage ? 'Cargando...' : 'Cargar más'}
                        </Button>
                    </div>
                )}
                
                {/* Paginación normal */}
                {filtersState.viewMode === 'normal' && gastosData.totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-white/20 dark:border-white/10 bg-gradient-to-r from-gray-50/50 to-white/30 dark:from-gray-800/30 dark:to-gray-900/20">
                        <Pagination
                            currentPage={filtersState.currentPage}
                            totalPages={gastosData.totalPages}
                            onPageChange={handlePageChange}
                        />
                    </div>
                )}
            </div>

            {/* Modal para crear/editar */}
            <Modal
                isOpen={modalState.isModalOpen}
                onClose={modalState.closeModal}
                size="lg"
            >
                <GastoForm
                    key={`${modalState.modalMode}-${modalState.selectedItem?.id || 'new'}`}
                    initialData={formInitialData}
                    onSubmit={handleFormSubmit}
                    onCancel={modalState.closeModal}
                    isLoading={gastoActions.createMutation.isPending || gastoActions.updateMutation.isPending || gastoCompleto.isLoading}
                    mode={modalState.modalMode}
                />
            </Modal>

            {/* Modal de detalles */}
            <GastoDetailModal
                isOpen={modalState.showDetailModal}
                onClose={modalState.closeDetailModal}
                gastoId={modalState.detailGastoId}
                gastoBasico={modalState.selectedItem || undefined}
            />

            {/* Modal de confirmación de eliminación */}
            <Modal
                isOpen={modalState.showDeleteConfirm}
                onClose={modalState.closeDeleteConfirm}
                size="sm"
            >
                <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                            <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                Confirmar eliminación
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                ¿Estás seguro de que deseas eliminar este gasto?
                            </p>
                        </div>
                    </div>
                    
                    {modalState.itemToDelete && (
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                {modalState.itemToDelete.descripcion}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Monto: {modalState.itemToDelete.monto?.toLocaleString('es-ES', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </p>
                        </div>
                    )}
                    
                    <div className="flex justify-end space-x-3">
                        <Button
                            variant="outline"
                            onClick={modalState.closeDeleteConfirm}
                            disabled={gastoActions.deleteMutation.isPending}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="danger"
                            onClick={confirmDelete}
                            disabled={gastoActions.deleteMutation.isPending}
                        >
                            {gastoActions.deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
