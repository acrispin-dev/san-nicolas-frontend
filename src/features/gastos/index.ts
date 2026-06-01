// Main page component
export { default as GastosPage } from './GastosPage';

// Components
export { GastoForm } from './components/GastoForm';
export { GastosFiltersComponent } from './components/GastosFilters';

// Hooks
export { 
    useGastos, 
    useGasto,
    useCreateGasto,
    useUpdateGasto,
    useDeleteGasto,
    useEstadisticasGastos,
    useTopGastos,
    useGastosPorCategoria,
    useGastosPorContenedor,
    useGastoCatalogos
} from './hooks/useGastos';

// Types
export * from './types';
