import React, { useState } from 'react';
import { Table, Pagination } from '@/components/Table';
import { ActionGroup, EditButton, DeleteButton } from '@/components/ActionButton';
import { Button, Modal, Alert } from '@/components/ui';
import { ContenedorEntity } from './types';
import { useContenedores, useCreateContenedor, useUpdateContenedor, useDeleteContenedor } from './hooks/useContenedores';
import { ContenedorForm } from './components/ContenedorForm';
import { formatDateTime } from '@/lib/helpers';

// Componente para mostrar acciones, definido fuera del render para evitar recreaciones
const RenderActions = ({ 
    item, 
    onEdit, 
    onDelete 
}: { 
    item: ContenedorEntity;
    onEdit: (item: ContenedorEntity) => void;
    onDelete: (item: ContenedorEntity) => void;
}) => (
    <ActionGroup>
        <EditButton onClick={() => onEdit(item)} />
        <DeleteButton onClick={() => onDelete(item)} />
    </ActionGroup>
);

// Funciones para formatear datos en las columnas
const formatEta = (item: ContenedorEntity) => formatDateTime(item.eta);
const formatEtd = (item: ContenedorEntity) => formatDateTime(item.etd);
const getNaviera = (item: ContenedorEntity) => {
    const n = item.naviera;
    if (!n) return '-';
    if (typeof n === 'string') return n;
    return (n as any).nombre || '-';
};

export default function ContenedoresPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [searchParams, setSearchParams] = useState<{
        codigo?: string;
        navieraId?: number;
        estado?: string;
        page?: number;
        pageSize?: number;
    }>({
        page: 1,
        pageSize: 20
    });
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<ContenedorEntity | null>(null);
    
    // useContenedores returns a React Query result with .data containing the paged response
    const contenedoresQuery = useContenedores(searchParams);
    const isLoading = contenedoresQuery.isLoading;
    const error = contenedoresQuery.error as any;
    const contenedoresData = contenedoresQuery.data;

    const contenedores = contenedoresData?.data || [];
    const totalCount = contenedoresData?.meta?.totalElements || 0;
    const totalPages = contenedoresData?.meta?.totalPages || 1;

    // Local modal & selection state (use the generic hooks if needed)
    const [selectedItem, setSelectedItem] = useState<ContenedorEntity | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');

    // Simple pagination helper (keep minimal API compatibility)
    const pagination = {
        page: searchParams.page || 1,
        setPage: (newPage: number) => {
            setSearchParams(prev => ({
                ...prev,
                page: newPage
            }));
        }
    };

    // Mutation hooks from custom hooks file
    const createMutation = useCreateContenedor();
    const updateMutation = useUpdateContenedor();
    const deleteMutation = useDeleteContenedor();

    const openCreateModal = () => { setSelectedItem(null); setModalMode('create'); setIsModalOpen(true); };
    const openEditModal = (item: ContenedorEntity) => { setSelectedItem(item); setModalMode('edit'); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setSelectedItem(null); };

    const handleSearch = () => {
        // Implement search functionality
        console.log('Searching for:', searchTerm);
        
        if (searchTerm.trim()) {
            setSearchParams(prev => ({
                ...prev,
                codigo: searchTerm.trim(),
                page: 1 // Reset to first page when searching
            }));
        } else {
            // Clear search if empty
            setSearchParams(prev => {
                const { codigo, ...rest } = prev;
                return {
                    ...rest,
                    page: 1
                };
            });
        }
    };

    const handleClearSearch = () => {
        setSearchTerm('');
        setSearchParams(prev => {
            const { codigo, ...rest } = prev;
            return {
                ...rest,
                page: 1
            };
        });
    };

    const handleEdit = (item: ContenedorEntity) => {
        openEditModal(item);
    };

    const handleDelete = (item: ContenedorEntity) => {
        setItemToDelete(item);
        setShowDeleteConfirm(true);
    };

    // Función para renderizar acciones con los handlers
    const renderActionsColumn = (item: ContenedorEntity) => (
        <RenderActions 
            item={item} 
            onEdit={handleEdit}
            onDelete={handleDelete}
        />
    );

    const confirmDelete = async () => {
        if (itemToDelete?.id) {
            // Use mutation.mutate for better React Query integration
            deleteMutation.mutate(itemToDelete.id, {
                onSuccess: () => {
                    console.log('✅ Contenedor eliminado exitosamente');
                    setShowDeleteConfirm(false);
                    setItemToDelete(null);
                },
                onError: (error) => {
                    console.error('❌ Error deleting contenedor:', error);
                    // TODO: Show user-friendly error message
                    setShowDeleteConfirm(false);
                    setItemToDelete(null);
                }
            });
        }
    };

    const handleFormSubmit = async (data: any) => {
        try {
            if (modalMode === 'create') {
                await createMutation.mutateAsync(data);
            } else if (modalMode === 'edit' && selectedItem?.id) {
                await updateMutation.mutateAsync({ id: selectedItem.id, data });
            }
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    };

    // Convert selectedItem to form data format
    const getInitialFormData = () => {
        if (!selectedItem) return undefined;
        return {
            codigo: selectedItem.codigo || '',
            navieraId: selectedItem.navieraId,
            naviera: selectedItem.naviera && typeof selectedItem.naviera === 'object' ? (selectedItem.naviera.nombre || '') : String(selectedItem.naviera ?? ''),
            buque: selectedItem.buque,
            eta: selectedItem.eta, // Ya se manejará la conversión en el formulario
            etd: selectedItem.etd, // Ya se manejará la conversión en el formulario
            estado: selectedItem.estado as any, // Type assertion for enum compatibility
        };
    };

    if (error) {
        return (
            <div className="p-6">
                <Alert type="error" title="Error">
                    Error al cargar contenedores: {error.message}
                </Alert>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-display font-bold bg-gradient-to-r from-gray-900 to-blue-600 dark:from-white dark:to-blue-400 bg-clip-text text-transparent">
                        Contenedores
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Gestiona los contenedores y su información de envío
                    </p>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                    Total: {totalCount} registros
                </div>
            </div>
            
            {/* Contenedor principal con glassmorphism */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-2xl overflow-hidden">
                {/* Filtros y acciones */}
                <div className="p-6 border-b border-white/20 dark:border-white/10 bg-gradient-to-r from-white/50 to-blue-50/30 dark:from-gray-800/50 dark:to-blue-900/20">
                    <div className="flex gap-4 items-center">
                        <div className="flex-1 relative">
                            <input 
                                type="text" 
                                placeholder="Buscar por código de contenedor..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full max-w-sm px-4 py-3 rounded-xl bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                            {searchParams.codigo && (
                                <button
                                    onClick={handleClearSearch}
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
                            onClick={handleSearch} 
                            variant="secondary" 
                            size="md"
                            disabled={isLoading}
                        >
                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                            </svg>
                            {isLoading ? 'Buscando...' : 'Buscar'}
                        </Button>
                        <Button onClick={openCreateModal} variant="gradient" size="md">
                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Nuevo Contenedor
                        </Button>
                    </div>
                    
                    {/* Mostrar filtros activos */}
                    {searchParams.codigo && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                Código: {searchParams.codigo}
                                <button
                                    onClick={handleClearSearch}
                                    className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800 hover:text-blue-600 dark:hover:text-blue-200"
                                >
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </span>
                        </div>
                    )}
                </div>
                
                {/* Tabla con fondo moderno */}
                <div className="overflow-hidden">
                    <Table
                        data={contenedores}
                        columns={[
                            { header: 'Código', accessor: (it: any) => it.codigo },
                            { header: 'Naviera', accessor: (it: any) => getNaviera(it) },
                            { header: 'Buque', accessor: (it: any) => it.buque },
                            { header: 'Estado', accessor: (it: any) => it.estado },
                            { header: 'ETA', accessor: (it: any) => formatEta(it) },
                            { header: 'ETD', accessor: (it: any) => formatEtd(it) },
                            { header: 'Acciones', accessor: (it: any) => renderActionsColumn(it) },
                        ]}
                        isLoading={isLoading}
                        noDataMessage={
                            searchParams.codigo 
                                ? `No se encontraron contenedores con el código "${searchParams.codigo}"`
                                : "No hay contenedores disponibles"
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
                isOpen={isModalOpen}
                onClose={closeModal}
                size="lg"
            >
                <ContenedorForm
                    initialData={getInitialFormData()}
                    onSubmit={handleFormSubmit}
                    onCancel={closeModal}
                    isLoading={(createMutation as any).isPending || (updateMutation as any).isPending}
                    mode={modalMode === 'create' ? 'create' : 'edit'}
                />
            </Modal>

            {/* Modal de confirmación para eliminar */}
            <Modal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                title="Confirmar eliminación"
                size="sm"
            >
                <div className="space-y-4">
                    <p>¿Estás seguro de que deseas eliminar el contenedor <strong>{itemToDelete?.codigo}</strong>?</p>
                    <p className="text-sm text-gray-600">Esta acción no se puede deshacer.</p>
                    
                    <div className="flex justify-end space-x-3">
                        <Button
                            variant="outline"
                            onClick={() => setShowDeleteConfirm(false)}
                            disabled={(deleteMutation as any).isPending}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="danger"
                            onClick={confirmDelete}
                            loading={(deleteMutation as any).isPending}
                        >
                            Eliminar
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
