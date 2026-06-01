import React from 'react';
import { Button } from '@/components/ui';
import { useIngresoCatalogos } from '../hooks/useIngresoCatalogos';

export interface IngresosFilters {
    search: string;
    categoriaId: number | null;
    contenedorId: number | null;
    fechaDesde: string;
    fechaHasta: string;
    moneda: string;
}

interface IngresosFiltersProps {
    readonly filters: IngresosFilters;
    readonly onChange: (filters: IngresosFilters) => void;
    readonly onSearch: () => void;
    readonly onClear: () => void;
}

export default function IngresosFilters({ 
    filters, 
    onChange, 
    onSearch,
    onClear 
}: IngresosFiltersProps) {
    const { categorias, contenedores, isLoadingCategorias, isLoadingContenedores } = useIngresoCatalogos();

    const handleInputChange = (field: keyof IngresosFilters, value: any) => {
        onChange({
            ...filters,
            [field]: value,
        });
    };

    const handleClearFilters = () => {
        onClear();
    };

    const hasActiveFilters = () => {
        return (
            filters.search ||
            filters.categoriaId ||
            filters.contenedorId ||
            filters.fechaDesde ||
            filters.fechaHasta ||
            (filters.moneda && filters.moneda !== 'ALL')
        );
    };

    return (
        <div className="space-y-4 p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl border border-white/20 dark:border-gray-700/30 backdrop-blur-sm">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Filtros de Búsqueda
                </h3>
                {hasActiveFilters() && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClearFilters}
                        className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                    >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Limpiar
                    </Button>
                )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Búsqueda por concepto */}
                <div>
                    <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Buscar concepto
                    </label>
                    <input
                        type="text"
                        id="search"
                        value={filters.search}
                        onChange={(e) => handleInputChange('search', e.target.value)}
                        placeholder="Buscar en concepto..."
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                    />
                </div>

                {/* Categoría */}
                <div>
                    <label htmlFor="categoriaId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Categoría
                    </label>
                    <select
                        id="categoriaId"
                        value={filters.categoriaId || ''}
                        onChange={(e) => handleInputChange('categoriaId', e.target.value ? parseInt(e.target.value) : null)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        disabled={isLoadingCategorias}
                    >
                        <option value="">Todas las categorías</option>
                        {Array.isArray(categorias) && categorias.map((categoria) => (
                            <option key={categoria.id} value={categoria.id}>
                                {categoria.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Contenedor */}
                <div>
                    <label htmlFor="contenedorId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Contenedor
                    </label>
                    <select
                        id="contenedorId"
                        value={filters.contenedorId || ''}
                        onChange={(e) => handleInputChange('contenedorId', e.target.value ? parseInt(e.target.value) : null)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        disabled={isLoadingContenedores}
                    >
                        <option value="">Todos los contenedores</option>
                        {Array.isArray(contenedores) && contenedores.map((contenedor) => (
                            <option key={contenedor.id} value={contenedor.id}>
                                {contenedor.codigo}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Fecha Desde */}
                <div>
                    <label htmlFor="fechaDesde" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Fecha desde
                    </label>
                    <input
                        type="date"
                        id="fechaDesde"
                        value={filters.fechaDesde}
                        onChange={(e) => handleInputChange('fechaDesde', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                </div>

                {/* Fecha Hasta */}
                <div>
                    <label htmlFor="fechaHasta" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Fecha hasta
                    </label>
                    <input
                        type="date"
                        id="fechaHasta"
                        value={filters.fechaHasta}
                        onChange={(e) => handleInputChange('fechaHasta', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                </div>

                {/* Moneda */}
                <div>
                    <label htmlFor="moneda" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Moneda
                    </label>
                    <select
                        id="moneda"
                        value={filters.moneda}
                        onChange={(e) => handleInputChange('moneda', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                        <option value="ALL">Todas las monedas</option>
                        <option value="PEN">PEN (Soles)</option>
                        <option value="USD">USD (Dólares)</option>
                    </select>
                </div>
            </div>

            {/* Botón de búsqueda */}
            <div className="flex justify-end pt-2">
                <Button
                    variant="primary"
                    onClick={onSearch}
                    disabled={isLoadingCategorias || isLoadingContenedores}
                    className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    {isLoadingCategorias || isLoadingContenedores ? 'Cargando...' : 'Buscar'}
                </Button>
            </div>
        </div>
    );
}
