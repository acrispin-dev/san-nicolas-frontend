import React, { useMemo, useState } from 'react';
import { Table, Pagination } from '../../components/Table';
import { ActionGroup, EditButton, DeleteButton } from '../../components/ActionButton';
import { Button, Modal } from '../../components/ui';
import { useIngresos, IngresoEntity } from './hooks/useIngresos';
import IngresoForm from './components/IngresoForm';
import IngresoDetailModal from './components/IngresoDetailModal';
import IngresosFilters, { IngresosFilters as IIngresosFilters } from './components/IngresosFilters';
import { IngresoBasico, useIngresoDetail } from './hooks/useIngresoDetail';
import { useIngresosModalState } from './hooks/useIngresosModalState';
import { useIngresoActions } from './hooks/useIngresoActions';

// Componente para mostrar acciones en tabla simplificada
const RenderActions = ({ 
    item, 
    onEdit, 
    onDelete,
    onView 
}: { 
    item: IngresoEntity;
    onEdit: (item: IngresoEntity) => void;
    onDelete: (item: IngresoEntity) => void;
    onView: (item: IngresoEntity) => void;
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

export default function IngresosPage() {
    // Estados de filtros y búsqueda
    const [searchTerm, setSearchTerm] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [searchParams, setSearchParams] = useState<{
        search?: string;
        categoriaId?: number;
        contenedorId?: number;
        desde?: string;
        hasta?: string;
        page?: number;
        pageSize?: number;
    }>({
        page: 1,
        pageSize: 20
    });

    const [filters, setFilters] = useState<IIngresosFilters>({
        search: '',
        categoriaId: null,
        contenedorId: null,
        fechaDesde: '',
        fechaHasta: '',
        moneda: 'ALL'
    });

    // Estados usando hooks optimizados
    const modalState = useIngresosModalState();
    const ingresoActions = useIngresoActions(modalState.closeModal, modalState.closeDeleteConfirm);

    // Hook principal de ingresos con parámetros de búsqueda
    const {
        ingresos,
        isLoading,
        error,
        totalPages,
        totalCount,
    } = useIngresos(searchParams);

    // Hook para obtener datos completos del ingreso para edición
    const ingresoCompleto = useIngresoDetail(
        modalState.selectedItem?.id || null, 
        modalState.isModalOpen && modalState.modalMode === 'edit'
    );

    // Simple pagination helper
    const pagination = {
        page: searchParams.page || 1,
        setPage: (newPage: number) => {
            setSearchParams(prev => ({
                ...prev,
                page: newPage
            }));
        }
    };

    // Handlers para búsqueda y filtros
    const handleQuickSearch = () => {
        if (searchTerm.trim()) {
            setSearchParams(prev => ({
                ...prev,
                search: searchTerm.trim(),
                page: 1 // Reset to first page when searching
            }));
        } else {
            // Clear search if empty
            setSearchParams(prev => {
                const { search, ...rest } = prev;
                return {
                    ...rest,
                    page: 1
                };
            });
        }
    };

    const handleClearQuickSearch = () => {
        setSearchTerm('');
        setSearchParams(prev => {
            const { search, ...rest } = prev;
            return {
                ...rest,
                page: 1
            };
        });
    };

    const handleAdvancedSearch = () => {
        const newSearchParams: any = {
            page: 1,
            pageSize: 20
        };

        if (filters.search.trim()) {
            newSearchParams.search = filters.search.trim();
        }
        if (filters.categoriaId) {
            newSearchParams.categoriaId = filters.categoriaId;
        }
        if (filters.contenedorId) {
            newSearchParams.contenedorId = filters.contenedorId;
        }
        if (filters.fechaDesde) {
            newSearchParams.desde = `${filters.fechaDesde}T00:00:00`;
        }
        if (filters.fechaHasta) {
            newSearchParams.hasta = `${filters.fechaHasta}T23:59:59`;
        }

        setSearchParams(newSearchParams);
        setShowFilters(false); // Hide filters after search
    };

    const handleClearFilters = () => {
        setFilters({
            search: '',
            categoriaId: null,
            contenedorId: null,
            fechaDesde: '',
            fechaHasta: '',
            moneda: 'ALL'
        });
        setSearchParams({
            page: 1,
            pageSize: 20
        });
    };

    // Funciones de formateo
    const formatMonto = (monto?: number, moneda?: string) => {
        if (!monto) return '-';
        return monto.toLocaleString('es-ES', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    const formatFecha = (fecha?: string) => {
        if (!fecha) return '-';
        return new Date(fecha).toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    // Handlers para acciones
    const handleEdit = (item: IngresoEntity) => {
        const ingresoBasico: IngresoBasico = {
            id: item.id!,
            fecha: item.fecha!,
            concepto: item.concepto!,
            monto: item.monto!,
            moneda: item.moneda
        };
        modalState.openEditModal(ingresoBasico);
    };

    const handleView = (item: IngresoEntity) => {
        const ingresoBasico: IngresoBasico = {
            id: item.id!,
            fecha: item.fecha!,
            concepto: item.concepto!,
            monto: item.monto!,
            moneda: item.moneda
        };
        modalState.openDetailModal(ingresoBasico);
    };

    const handleDelete = (item: IngresoEntity) => {
        const ingresoBasico: IngresoBasico = {
            id: item.id!,
            fecha: item.fecha!,
            concepto: item.concepto!,
            monto: item.monto!,
            moneda: item.moneda
        };
        modalState.openDeleteConfirm(ingresoBasico);
    };

    const handleFormSubmit = async (data: any) => {
        await ingresoActions.handleFormSubmit(data, modalState.modalMode, modalState.selectedItem);
    };

    // Función para crear las acciones de cada fila
    const createActionComponent = (item: IngresoEntity) => (
        <RenderActions 
            item={item} 
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={handleView}
        />
    );

    // Datos iniciales para el formulario
    const formInitialData = useMemo(() => {
        if (modalState.modalMode === 'create') {
            return undefined; // Formulario vacío para crear
        }

        // Para edición, usar datos completos si están disponibles
        if (ingresoCompleto.data) {
            return {
                concepto: ingresoCompleto.data.concepto || '',
                monto: ingresoCompleto.data.monto || 0,
                fecha: ingresoCompleto.data.fecha ? ingresoCompleto.data.fecha.split('T')[0] : new Date().toISOString().split('T')[0],
                categoriaId: ingresoCompleto.data.categoriaId || undefined,
                moneda: ingresoCompleto.data.moneda || 'PEN',
                contenedorId: ingresoCompleto.data.contenedorId || undefined,
            };
        }

        // Fallback a datos básicos mientras se cargan los completos
        return ingresoActions.getInitialFormData(modalState.selectedItem);
    }, [modalState.modalMode, ingresoCompleto.data, ingresoActions, modalState.selectedItem]);

    const confirmDelete = () => {
        ingresoActions.confirmDelete(modalState.itemToDelete);
    };

    // Check if we have active filters/search
    const hasActiveFilters = () => {
        return (
            searchParams.search ||
            searchParams.categoriaId ||
            searchParams.contenedorId ||
            searchParams.desde ||
            searchParams.hasta
        );
    };

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-96">
                <div className="text-red-600 dark:text-red-400">
                    Error al cargar ingresos: {error.message}
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold bg-gradient-to-r from-gray-900 to-green-600 dark:from-white dark:to-green-400 bg-clip-text text-transparent">
                        Ingresos
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Gestión de ingresos y registros financieros
                    </p>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                    Total: {totalCount} registros
                </div>
            </div>

            {/* Contenedor principal con glassmorphism */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-2xl overflow-hidden">
                {/* Filtros y acciones */}
                <div className="p-6 border-b border-white/20 dark:border-white/10 bg-gradient-to-r from-white/50 to-green-50/30 dark:from-gray-800/50 dark:to-green-900/20">
                    <div className="flex gap-4 items-center mb-4">
                        <div className="flex-1 relative">
                            <input 
                                type="text" 
                                placeholder="Búsqueda rápida por concepto..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full max-w-sm px-4 py-3 rounded-xl bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                onKeyDown={(e) => e.key === 'Enter' && handleQuickSearch()}
                            />
                            {searchParams.search && (
                                <button
                                    onClick={handleClearQuickSearch}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                    title="Limpiar búsqueda"
                                >
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            )}
                        </div>
                        <Button 
                            onClick={handleQuickSearch} 
                            variant="secondary" 
                            size="md"
                            disabled={isLoading}
                        >
                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                            </svg>
                            {isLoading ? 'Buscando...' : 'Buscar'}
                        </Button>
                        <Button 
                            onClick={() => setShowFilters(!showFilters)} 
                            variant="outline" 
                            size="md"
                            className={showFilters ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : ''}
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
                            </svg>
                            Filtros Avanzados
                        </Button>
                        <Button
                            variant="gradient"
                            onClick={modalState.openCreateModal}
                            className="shadow-lg"
                        >
                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Nuevo Ingreso
                        </Button>
                    </div>
                    
                    {/* Filtros avanzados colapsables */}
                    {showFilters && (
                        <div className="mb-4">
                            <IngresosFilters
                                filters={filters}
                                onChange={setFilters}
                                onSearch={handleAdvancedSearch}
                                onClear={handleClearFilters}
                            />
                        </div>
                    )}
                    
                    {/* Mostrar filtros activos */}
                    {hasActiveFilters() && (
                        <div className="flex flex-wrap gap-2">
                            {searchParams.search && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                    Concepto: {searchParams.search}
                                    <button
                                        onClick={handleClearQuickSearch}
                                        className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full text-green-400 hover:bg-green-200 dark:hover:bg-green-800 hover:text-green-600 dark:hover:text-green-200"
                                    >
                                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                            {(searchParams.categoriaId || searchParams.contenedorId || searchParams.desde || searchParams.hasta) && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                    Filtros avanzados activos
                                    <button
                                        onClick={handleClearFilters}
                                        className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800 hover:text-blue-600 dark:hover:text-blue-200"
                                    >
                                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                        </div>
                    )}
                </div>
                {/* Tabla */}
                <div className="overflow-hidden">
                    <Table
                        data={ingresos}
                        columns={[
                            { header: 'ID', accessor: (item: IngresoEntity) => item.id || '-' },
                            { header: 'Concepto', accessor: (item: IngresoEntity) => item.concepto || '-' },
                            { 
                                header: 'Monto', 
                                accessor: (item: IngresoEntity) => formatMonto(item.monto, item.moneda),
                            },
                            { 
                                header: 'Fecha', 
                                accessor: (item: IngresoEntity) => formatFecha(item.fecha),
                            },
                            { 
                                header: 'Opciones', 
                                accessor: createActionComponent,
                            },
                        ]}
                        isLoading={isLoading}
                        noDataMessage={
                            hasActiveFilters()
                                ? "No se encontraron ingresos con los filtros aplicados"
                                : "No hay ingresos disponibles"
                        }
                    />
                </div>

                {/* Paginación */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-white/20 dark:border-white/10 bg-gradient-to-r from-gray-50/50 to-white/30 dark:from-gray-800/30 dark:to-gray-900/20">
                        <Pagination
                            currentPage={pagination.page}
                            totalPages={totalPages}
                            onPageChange={pagination.setPage}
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
                <IngresoForm
                    key={`${modalState.modalMode}-${modalState.selectedItem?.id || 'new'}`}
                    initialData={formInitialData}
                    onSubmit={handleFormSubmit}
                    onCancel={modalState.closeModal}
                    isLoading={ingresoActions.createMutation.isPending || ingresoActions.updateMutation.isPending || ingresoCompleto.isLoading}
                    mode={modalState.modalMode}
                />
            </Modal>

            {/* Modal de detalles optimizado */}
            <IngresoDetailModal
                isOpen={modalState.showDetailModal}
                onClose={modalState.closeDetailModal}
                ingresoId={modalState.detailIngresoId}
                ingresoBasico={modalState.selectedItem || undefined}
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
                                ¿Estás seguro de que deseas eliminar este ingreso?
                            </p>
                        </div>
                    </div>
                    
                    {modalState.itemToDelete && (
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                {modalState.itemToDelete.concepto}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Monto: {formatMonto(modalState.itemToDelete.monto, modalState.itemToDelete.moneda)}
                            </p>
                        </div>
                    )}
                    
                    <div className="flex justify-end space-x-3">
                        <Button
                            variant="outline"
                            onClick={modalState.closeDeleteConfirm}
                            disabled={ingresoActions.deleteMutation.isPending}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="danger"
                            onClick={confirmDelete}
                            disabled={ingresoActions.deleteMutation.isPending}
                        >
                            {ingresoActions.deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
