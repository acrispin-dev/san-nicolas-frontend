import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CatalogosControllerApi, NavieraEntity } from '@/api';
import { calculateTotalPages, createPaginationQuery } from '@/lib/helpers';
import { Table, Pagination } from '@/components/Table';
import { ActionGroup, EditButton, DeleteButton } from '@/components/ActionButton';

const api = new CatalogosControllerApi();

// Componente movido fuera del componente padre para evitar recreaciones
interface RenderActionsProps {
    item: NavieraEntity;
    onEdit: (id: number) => void;
    onDelete: (id: number) => void;
}

const RenderActions = ({ item, onEdit, onDelete }: RenderActionsProps) => (
    <ActionGroup>
        <EditButton onClick={() => onEdit(item.id!)} />
        <DeleteButton onClick={() => onDelete(item.id!)} />
    </ActionGroup>
);

export default function NavierasPage() {
    const [page, setPage] = useState(1);
    const [pageSize] = useState(20);
    const [search, setSearch] = useState('');
    
    const { data, isLoading, error } = useQuery({
        queryKey: ['navieras', { page, pageSize, search }],
        queryFn: () => api.navieras(createPaginationQuery(page, pageSize), search || undefined),
    });

    // Funciones de manejo movidas al componente principal
    const handleEdit = (id: number) => {
        console.log('Editar naviera:', id);
        // Aquí se puede abrir un modal de edición o navegar a una página de edición
    };

    const handleDelete = (id: number) => {
        console.log('Eliminar naviera:', id);
        // Aquí se puede mostrar un modal de confirmación y luego eliminar
    };

    // Función para renderizar acciones
    const renderNavieraActions = (item: NavieraEntity) => (
        <RenderActions 
            item={item} 
            onEdit={handleEdit}
            onDelete={handleDelete}
        />
    );

    if (isLoading) return <div>Cargando...</div>;
    if (error) return <div>Error al cargar navieras</div>;

    const navieras = data?.data?.data || [];
    const totalPages = calculateTotalPages(data?.data?.meta);

    return (
        <div className="p-6 space-y-6">
            {/* Header estándar */}
            <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-display font-bold bg-gradient-to-r from-gray-900 to-blue-600 dark:from-white dark:to-blue-400 bg-clip-text text-transparent">
                            Gestión de Navieras
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">
                            Administra catálogo de navieras del sistema
                        </p>
                    </div>
                    
                    <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                        Total: {navieras.length} registros
                    </div>
                </div>

                {/* Estadísticas de navieras */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-md">
                                <span className="text-white font-bold text-xs">🚢</span>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Navieras</div>
                                <div className="text-lg font-bold text-gray-900 dark:text-white">
                                    {navieras.length}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                                <span className="text-white font-bold text-xs">✓</span>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Activas</div>
                                <div className="text-lg font-bold text-gray-900 dark:text-white">
                                    {navieras.length}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md">
                                <span className="text-white font-bold text-xs">#</span>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Registros</div>
                                <div className="text-lg font-bold text-gray-900 dark:text-white">
                                    {navieras.length}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Contenedor principal con glassmorphism consistente */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-2xl overflow-hidden">
                {/* Filtros con fondo sutil y consistente */}
                <div className="p-6 border-b border-white/20 dark:border-white/10 bg-gradient-to-r from-white/50 to-blue-50/30 dark:from-gray-800/50 dark:to-blue-900/20">
                    <div className="space-y-6">
                        {/* Barra de filtros */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <label htmlFor="search-navieras" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Buscar navieras
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <svg className="w-4 h-4 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                    </div>
                                    <input 
                                        id="search-navieras"
                                        type="text" 
                                        placeholder="Buscar por nombre..." 
                                        className="w-full pl-10 pr-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>
                            </div>
                            
                            <div className="flex items-end">
                                <button className="w-full px-4 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white hover:bg-white/80 dark:hover:bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200 flex items-center justify-center">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
                                    </svg>
                                    Buscar
                                </button>
                            </div>
                            
                            <div className="flex items-end">
                                <button className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                    Nueva Naviera
                                </button>
                            </div>
                        </div>
                        
                        {/* Información */}
                        <div className="flex justify-between items-center pt-4 border-t border-white/20 dark:border-white/10">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                {isLoading ? (
                                    <div className="flex items-center">
                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent mr-2"></div>
                                        Cargando navieras...
                                    </div>
                                ) : (
                                    `Mostrando ${navieras.length} navieras`
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Tabla con diseño consistente */}
                <div className="overflow-hidden">
                    <Table
                        data={navieras}
                        columns={[
                            { 
                                header: 'ID', 
                                accessor: (item) => String(item.id || ''),
                                className: 'w-20'
                            },
                            { 
                                header: 'Nombre', 
                                accessor: 'nombre',
                                className: 'min-w-64'
                            },
                            {
                                header: 'Acciones',
                                accessor: renderNavieraActions,
                                className: 'w-32'
                            }
                        ]}
                        isLoading={isLoading}
                        noDataMessage="No hay navieras disponibles"
                    />
                </div>
                
                {/* Paginación */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-white/20 dark:border-white/10 bg-gradient-to-r from-gray-50/50 to-white/30 dark:from-gray-800/30 dark:to-gray-900/20">
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={setPage}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
