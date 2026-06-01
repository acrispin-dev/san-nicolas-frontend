import { useState } from 'react';

export interface FiltersState {
    showFilters: boolean;
    setShowFilters: (show: boolean) => void;
    currentPage: number;
    setCurrentPage: (page: number) => void;
    pageSize: number;
    setPageSize: (size: number) => void;
    viewMode: 'normal' | 'infinite';
    setViewMode: (mode: 'normal' | 'infinite') => void;
    resetToFirstPage: () => void;
    handlePageChange: (page: number) => void;
}

export function useGastosFiltersState(): FiltersState {
    const [showFilters, setShowFilters] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [viewMode, setViewMode] = useState<'normal' | 'infinite'>('normal');

    const resetToFirstPage = () => {
        setCurrentPage(1);
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    return {
        showFilters,
        setShowFilters,
        currentPage,
        setCurrentPage,
        pageSize,
        setPageSize,
        viewMode,
        setViewMode,
        resetToFirstPage,
        handlePageChange,
    };
}
