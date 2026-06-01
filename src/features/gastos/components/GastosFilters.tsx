import React, { useMemo } from 'react';
import { Button } from '../../../components/ui';
import { useGastoCatalogos } from '../hooks/useGastos';
import { GastosFilters } from '../types';

interface GastosFiltersProps {
    filters: GastosFilters;
    onFiltersChange: (filters: GastosFilters) => void;
    onSearch: () => void;
    onClearFilters: () => void;
}

// Exportar el componente principal
export const GastosFiltersComponent = ({ filters, onFiltersChange, onSearch, onClearFilters }: GastosFiltersProps) => {
    const { categorias, contenedores, isLoadingCategorias, isLoadingContenedores } = useGastoCatalogos();

    // 🎯 Log optimizado con useMemo para evitar spam
    useMemo(() => {
        console.log('🔄 GastosFilters - Categorias cargadas:', { 
            length: categorias?.length || 0,
            isLoading: isLoadingCategorias 
        });
    }, [categorias?.length, isLoadingCategorias]);

    useMemo(() => {
        console.log('🔄 GastosFilters - Contenedores cargados:', { 
            length: contenedores?.length || 0,
            isLoading: isLoadingContenedores 
        });
    }, [contenedores?.length, isLoadingContenedores]);

    const handleInputChange = (field: keyof GastosFilters, value: any) => {
        onFiltersChange({
            ...filters,
            [field]: value
        });
    };

    const hasActiveFilters = Object.values(filters).some(value => 
        value !== null && value !== undefined && value !== ''
    );

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Filtros
                </h3>
                {hasActiveFilters && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onClearFilters}
                    >
                        Limpiar filtros
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Descripción */}
                <div>
                    <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Descripción
                    </label>
                    <input
                        type="text"
                        id="descripcion"
                        value={filters.descripcion}
                        onChange={(e) => handleInputChange('descripcion', e.target.value)}
                        placeholder="Buscar en descripción..."
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        disabled={isLoadingContenedores}
                    >
                        <option value="">Todos los contenedores</option>
                        {Array.isArray(contenedores) && contenedores.map((contenedor) => (
                            <option key={contenedor.id} value={contenedor.id}>
                                {contenedor.codigo} {contenedor.naviera ? `- ${contenedor.naviera}` : ''}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Fecha desde */}
                <div>
                    <label htmlFor="fechaDesde" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Fecha desde
                    </label>
                    <input
                        type="date"
                        id="fechaDesde"
                        value={filters.fechaDesde}
                        onChange={(e) => handleInputChange('fechaDesde', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                {/* Fecha hasta */}
                <div>
                    <label htmlFor="fechaHasta" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Fecha hasta
                    </label>
                    <input
                        type="date"
                        id="fechaHasta"
                        value={filters.fechaHasta}
                        onChange={(e) => handleInputChange('fechaHasta', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                {/* Monto mínimo */}
                <div>
                    <label htmlFor="montoMin" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Monto mínimo
                    </label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 text-sm">
                            $
                        </span>
                        <input
                            type="number"
                            id="montoMin"
                            value={filters.montoMin || ''}
                            onChange={(e) => handleInputChange('montoMin', e.target.value ? parseFloat(e.target.value) : null)}
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                </div>

                {/* Monto máximo */}
                <div>
                    <label htmlFor="montoMax" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Monto máximo
                    </label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 text-sm">
                            $
                        </span>
                        <input
                            type="number"
                            id="montoMax"
                            value={filters.montoMax || ''}
                            onChange={(e) => handleInputChange('montoMax', e.target.value ? parseFloat(e.target.value) : null)}
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                </div>
            </div>

            {/* Botón de búsqueda */}
            <div className="flex justify-end">
                <Button
                    variant="primary"
                    onClick={onSearch}
                    disabled={isLoadingCategorias || isLoadingContenedores}
                >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    Buscar gastos
                </Button>
            </div>
        </div>
    );
};

// Memoizar el componente para evitar re-renders innecesarios
export const GastosFiltersForm = React.memo(GastosFiltersComponent);
GastosFiltersForm.displayName = 'GastosFiltersForm';
