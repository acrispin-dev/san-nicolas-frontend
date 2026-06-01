import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

// Generic CRUD hook for any entity
export function useCRUD<T, CreateDTO, UpdateDTO = Partial<CreateDTO>>(
    entityName: string,
    api: {
        getAll: (params?: any) => Promise<{ data: T[]; totalCount: number }>;
        getById: (id: string | number) => Promise<T>;
        create: (data: CreateDTO) => Promise<T>;
        update: (id: string | number, data: UpdateDTO) => Promise<T>;
        delete: (id: string | number) => Promise<void>;
    }
) {
    const queryClient = useQueryClient();
    const [selectedItem, setSelectedItem] = useState<T | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');

    // Queries
    const useList = (params?: any) => 
        useQuery({
            queryKey: [entityName, 'list', params],
            queryFn: () => api.getAll(params),
        });

    const useItem = (id: string | number) =>
        useQuery({
            queryKey: [entityName, 'item', id],
            queryFn: () => api.getById(id),
            enabled: !!id,
        });

    // Mutations
    const createMutation = useMutation({
        mutationFn: api.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [entityName] });
            setIsModalOpen(false);
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string | number; data: UpdateDTO }) =>
            api.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [entityName] });
            setIsModalOpen(false);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: api.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [entityName] });
        },
    });

    // Modal handlers
    const openCreateModal = () => {
        setSelectedItem(null);
        setModalMode('create');
        setIsModalOpen(true);
    };

    const openEditModal = (item: T) => {
        setSelectedItem(item);
        setModalMode('edit');
        setIsModalOpen(true);
    };

    const openViewModal = (item: T) => {
        setSelectedItem(item);
        setModalMode('view');
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedItem(null);
    };

    return {
        // Queries
        useList,
        useItem,
        
        // Mutations
        createMutation,
        updateMutation,
        deleteMutation,
        
        // Modal state
        selectedItem,
        isModalOpen,
        modalMode,
        openCreateModal,
        openEditModal,
        openViewModal,
        closeModal,
        
        // Loading states
        isCreating: createMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
    };
}

// Pagination hook
export function usePagination(initialPage = 1, initialPageSize = 10) {
    const [page, setPage] = useState(initialPage);
    const [pageSize, setPageSize] = useState(initialPageSize);

    const reset = () => {
        setPage(1);
    };

    return {
        page,
        pageSize,
        setPage,
        setPageSize,
        reset,
        offset: (page - 1) * pageSize,
    };
}

// Table selection hook
export function useTableSelection<T extends { id: string | number }>() {
    const [selectedItems, setSelectedItems] = useState<T[]>([]);

    const isSelected = (item: T) => 
        selectedItems.some(selected => selected.id === item.id);

    const toggleItem = (item: T) => {
        setSelectedItems(prev => 
            isSelected(item)
                ? prev.filter(selected => selected.id !== item.id)
                : [...prev, item]
        );
    };

    const selectAll = (items: T[]) => {
        setSelectedItems(items);
    };

    const clearSelection = () => {
        setSelectedItems([]);
    };

    return {
        selectedItems,
        isSelected,
        toggleItem,
        selectAll,
        clearSelection,
        hasSelection: selectedItems.length > 0,
    };
}
