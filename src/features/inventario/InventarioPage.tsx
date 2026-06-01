import { useState } from 'react';
import { InventarioStockControllerApi, MovimientoControllerApi } from '@/api';
import { globalApiConfig } from '@/api/config';
import { formatDate } from '@/lib/helpers';
import { Table, Pagination } from '@/components/Table';
import { ActionGroup, EditButton, DeleteButton } from '@/components/ActionButton';
import { Button, Input, Modal } from '@/components/ui';
import { useItems, type ItemEntity } from './hooks/useItems';
import { useMovimientos } from './hooks/useMovimientos';
import MovimientoModal from './components/MovimientoModal';
import TransferenciaModal from './components/TransferenciaModal';

const stockApi = new InventarioStockControllerApi(globalApiConfig);
const movimientoApi = new MovimientoControllerApi(globalApiConfig);

export default function InventarioPage() {
    const [itemToDelete, setItemToDelete] = useState<ItemEntity | null>(null);
    const [activeTab, setActiveTab] = useState<'items' | 'movimientos' | 'transferencias'>('items');
    
    // Estados para los modales
    const [movimientoModalOpen, setMovimientoModalOpen] = useState(false);
    const [transferenciaModalOpen, setTransferenciaModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<{ id: number; nombre: string } | null>(null);
    
    // Filtros para items
    const [prodexpId, setProdexpId] = useState('');
    const [empaqueCatId, setEmpaqueCatId] = useState('');
    const [searchItems, setSearchItems] = useState('');
    
    // Filtros para movimientos
    const [movimientoFilters, setMovimientoFilters] = useState({
        itemId: '',
        camalId: '',
        tipo: '',
        desde: '',
        hasta: ''
    });

    const itemsCrud = useItems();
    
    // Query para items del inventario
    const { data: itemsData, isLoading: itemsLoading, error: itemsError } = itemsCrud.list({
        prodexpId: prodexpId ? parseInt(prodexpId) : undefined,
        empaqueCatId: empaqueCatId ? parseInt(empaqueCatId) : undefined,
    });

    // Query para movimientos usando el hook personalizado
    const { data: movimientosData, isLoading: movimientosLoading } = useMovimientos({
        itemId: movimientoFilters.itemId ? parseInt(movimientoFilters.itemId) : undefined,
        camalId: movimientoFilters.camalId ? parseInt(movimientoFilters.camalId) : undefined,
        tipo: movimientoFilters.tipo as any || undefined,
        desde: movimientoFilters.desde || undefined,
        hasta: movimientoFilters.hasta || undefined,
        page: 0,
        pageSize: 50
    });

    const isLoading = itemsLoading || movimientosLoading;
    const error = itemsError;

    if (isLoading && !itemsData) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 dark:border-blue-400"></div>
        </div>
    );
    
    if (error) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
                <div className="text-gray-900 dark:text-white">Error al cargar inventario</div>
            </div>
        </div>
    );

    const items = itemsData?.data || [];
    const movimientos = movimientosData?.data || [];
    const totalPages = Math.ceil((itemsData?.totalCount || 0) / itemsCrud.pagination.pageSize);

    // Calcular estadísticas del inventario
    const stockCentral = items.reduce((sum, item) => sum + (item.stock || 0), 0);
    const itemsConStockBajo = items.filter(item => (item.stock || 0) < 10).length;
    const itemsSinStock = items.filter(item => (item.stock || 0) === 0).length;

    // Funciones para abrir modales
    const openMovimientoModal = (item?: { id: number; nombre: string }) => {
        setSelectedItem(item || null);
        setMovimientoModalOpen(true);
    };

    const openTransferenciaModal = (item?: { id: number; nombre: string }) => {
        setSelectedItem(item || null);
        setTransferenciaModalOpen(true);
    };

    const renderItemActions = (item: ItemEntity) => (
        <ActionGroup>
            <EditButton onClick={() => itemsCrud.openEditModal(item)} />
            <DeleteButton onClick={() => setItemToDelete(item)} />
            <button
                onClick={() => openMovimientoModal({ id: item.id!, nombre: item.nombre || 'Sin nombre' })}
                className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded hover:bg-blue-200 transition-colors"
                title="Nuevo movimiento"
            >
                Movimiento
            </button>
            <button
                onClick={() => openTransferenciaModal({ id: item.id!, nombre: item.nombre || 'Sin nombre' })}
                className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded hover:bg-green-200 transition-colors"
                title="Transferir stock"
            >
                Transferir
            </button>
        </ActionGroup>
    );
    
    const renderStockCentral = (item: ItemEntity) => {
        const stock = item.stock || 0;
        let colorClass;
        if (stock === 0) {
            colorClass = 'text-red-600 dark:text-red-400';
        } else if (stock < 10) {
            colorClass = 'text-orange-600 dark:text-orange-400';
        } else {
            colorClass = 'text-green-600 dark:text-green-400';
        }
        
        return (
            <div className="flex items-center gap-2">
                <span className={`font-medium ${colorClass}`}>
                    {stock}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">CENTRAL</span>
            </div>
        );
    };

    const renderMovimientoActions = (movimiento: any) => (
        <ActionGroup>
            <button
                className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded hover:bg-gray-200 transition-colors"
                title="Ver detalles"
            >
                Ver
            </button>
        </ActionGroup>
    );

    const renderMovimientoTipo = (movimiento: any) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            movimiento.tipo === 'ENTRADA' 
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
        }`}>
            {movimiento.tipo}
        </span>
    );

    return (
        <div className="p-6 space-y-6">
            {/* Header estándar */}
            <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-display font-bold bg-gradient-to-r from-gray-900 to-blue-600 dark:from-white dark:to-blue-400 bg-clip-text text-transparent">
                            Gestión de Inventario
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">
                            Control de stock central, movimientos y transferencias de inventario
                        </p>
                    </div>
                    
                    <div className="flex gap-3">
                        <Button 
                            onClick={() => openMovimientoModal()}
                            variant="gradient"
                            className="shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                            📦 Nuevo Movimiento
                        </Button>
                        <Button 
                            onClick={() => openTransferenciaModal()}
                            variant="gradient"
                            className="shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                            🔄 Transferir Stock
                        </Button>
                    </div>
                </div>

                {/* Estadísticas del inventario */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-md">
                                <span className="text-white font-bold text-xs">#</span>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Items</div>
                                <div className="text-lg font-bold text-gray-900 dark:text-white">
                                    {items.length}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                                <span className="text-white font-bold text-xs">📦</span>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Stock Central</div>
                                <div className="text-lg font-bold text-gray-900 dark:text-white">
                                    {stockCentral.toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-md">
                                <span className="text-white font-bold text-xs">⚠️</span>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Stock Bajo</div>
                                <div className="text-lg font-bold text-gray-900 dark:text-white">
                                    {itemsConStockBajo}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-md">
                                <span className="text-white font-bold text-xs">❌</span>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Sin Stock</div>
                                <div className="text-lg font-bold text-gray-900 dark:text-white">
                                    {itemsSinStock}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md">
                                <span className="text-white font-bold text-xs">📊</span>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Movimientos</div>
                                <div className="text-lg font-bold text-gray-900 dark:text-white">
                                    {movimientos.length}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Contenedor principal con glassmorphism consistente */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-2xl overflow-hidden">
                {/* Tabs para diferentes vistas */}
                <div className="p-6 border-b border-white/20 dark:border-white/10 bg-gradient-to-r from-white/50 to-blue-50/30 dark:from-gray-800/50 dark:to-blue-900/20">
                    <nav className="flex space-x-8">
                        <button
                            onClick={() => setActiveTab('items')}
                            className={`px-4 py-2 font-medium text-sm transition-all duration-200 border-b-2 ${
                                activeTab === 'items'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' 
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                            }`}
                        >
                            📦 Items de Inventario
                        </button>
                        <button
                            onClick={() => setActiveTab('movimientos')}
                            className={`px-4 py-2 font-medium text-sm transition-all duration-200 border-b-2 ${
                                activeTab === 'movimientos'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' 
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                            }`}
                        >
                            📋 Movimientos
                        </button>
                        <button
                            onClick={() => setActiveTab('transferencias')}
                            className={`px-4 py-2 font-medium text-sm transition-all duration-200 border-b-2 ${
                                activeTab === 'transferencias'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400' 
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                            }`}
                        >
                            🔄 Transferencias
                        </button>
                    </nav>
                </div>

                {/* Tab: Items de Inventario */}
                {activeTab === 'items' && (
                    <>
                        {/* Filtros para items */}
                        <div className="p-6 border-b border-white/20 dark:border-white/10">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div>
                                    <label htmlFor="search-items" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Buscar items
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <svg className="w-4 h-4 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                            </svg>
                                        </div>
                                        <input 
                                            id="search-items"
                                            type="text" 
                                            placeholder="Buscar por nombre, SKU..." 
                                            className="w-full pl-10 pr-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                            value={searchItems}
                                            onChange={(e) => setSearchItems(e.target.value)}
                                        />
                                    </div>
                                </div>
                                
                                <div>
                                    <label htmlFor="prodexp-id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Producto de Exportación
                                    </label>
                                    <input 
                                        id="prodexp-id"
                                        type="number" 
                                        placeholder="ID del producto..." 
                                        className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                        value={prodexpId}
                                        onChange={(e) => setProdexpId(e.target.value)}
                                    />
                                </div>
                                
                                <div>
                                    <label htmlFor="empaque-cat-id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Categoría de Empaque
                                    </label>
                                    <input 
                                        id="empaque-cat-id"
                                        type="number" 
                                        placeholder="ID de empaque..." 
                                        className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                        value={empaqueCatId}
                                        onChange={(e) => setEmpaqueCatId(e.target.value)}
                                    />
                                </div>
                                
                                <div className="flex items-end">
                                    <Button 
                                        onClick={itemsCrud.openCreateModal}
                                        variant="gradient"
                                        className="w-full shadow-lg hover:shadow-xl transition-all duration-200"
                                    >
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        </svg>
                                        Nuevo Item
                                    </Button>
                                </div>
                            </div>
                        </div>
                        
                        {/* Tabla de Items */}
                        <div className="overflow-hidden">
                            <Table
                                data={items}
                                columns={[
                                    { header: 'ID', accessor: 'id', className: 'w-16' },
                                    { header: 'Nombre', accessor: 'nombre', className: 'min-w-48' },
                                    { header: 'SKU', accessor: (item) => item.sku || '-', className: 'w-32' },
                                    { header: 'Unidad', accessor: (item) => item.unidad || '-', className: 'w-24' },
                                    { 
                                        header: 'Stock Central', 
                                        accessor: renderStockCentral,
                                        className: 'w-32'
                                    },
                                    { 
                                        header: 'Producto Exp. ID', 
                                        accessor: (item) => item.prodexpId?.toString() || '-',
                                        className: 'w-32'
                                    },
                                    { 
                                        header: 'Empaque Cat. ID', 
                                        accessor: (item) => item.empaqueCatId?.toString() || '-',
                                        className: 'w-32'
                                    },
                                    { 
                                        header: 'Creado', 
                                        accessor: (item) => formatDate(item.createdAt),
                                        className: 'w-32'
                                    },
                                    {
                                        header: 'Acciones',
                                        accessor: renderItemActions,
                                        className: 'w-60'
                                    }
                                ]}
                                isLoading={itemsLoading}
                                noDataMessage="No hay items disponibles"
                            />
                        </div>
                        
                        {/* Paginación */}
                        {totalPages > 1 && (
                            <div className="px-6 py-4 border-t border-white/20 dark:border-white/10 bg-gradient-to-r from-gray-50/50 to-white/30 dark:from-gray-800/30 dark:to-gray-900/20">
                                <Pagination
                                    currentPage={itemsCrud.pagination.page}
                                    totalPages={totalPages}
                                    onPageChange={itemsCrud.pagination.setPage}
                                />
                            </div>
                        )}
                    </>
                )}

                {/* Tab: Movimientos */}
                {activeTab === 'movimientos' && (
                    <>
                        {/* Filtros para movimientos */}
                        <div className="p-6 border-b border-white/20 dark:border-white/10">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                                <div>
                                    <label htmlFor="filter-item-id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Item ID</label>
                                    <input 
                                        id="filter-item-id"
                                        type="number" 
                                        placeholder="ID del item"
                                        className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                        value={movimientoFilters.itemId} 
                                        onChange={(e) => setMovimientoFilters(f => ({ ...f, itemId: e.target.value }))} 
                                    />
                                </div>
                                <div>
                                    <label htmlFor="filter-camal-id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Camal ID</label>
                                    <input 
                                        id="filter-camal-id"
                                        type="number" 
                                        placeholder="ID camal (vacío = CENTRAL)"
                                        className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                        value={movimientoFilters.camalId} 
                                        onChange={(e) => setMovimientoFilters(f => ({ ...f, camalId: e.target.value }))} 
                                    />
                                </div>
                                <div>
                                    <label htmlFor="filter-tipo" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tipo</label>
                                    <select 
                                        id="filter-tipo"
                                        className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                        value={movimientoFilters.tipo} 
                                        onChange={(e) => setMovimientoFilters(f => ({ ...f, tipo: e.target.value }))}
                                    >
                                        <option value="">Todos</option>
                                        <option value="ENTRADA">ENTRADA</option>
                                        <option value="SALIDA">SALIDA</option>
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="filter-desde" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Desde</label>
                                    <input 
                                        id="filter-desde"
                                        type="date"
                                        className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                        value={movimientoFilters.desde} 
                                        onChange={(e) => setMovimientoFilters(f => ({ ...f, desde: e.target.value }))} 
                                    />
                                </div>
                                <div>
                                    <label htmlFor="filter-hasta" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Hasta</label>
                                    <input 
                                        id="filter-hasta"
                                        type="date"
                                        className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200"
                                        value={movimientoFilters.hasta} 
                                        onChange={(e) => setMovimientoFilters(f => ({ ...f, hasta: e.target.value }))} 
                                    />
                                </div>
                                <div className="flex items-end">
                                    <Button 
                                        onClick={() => openMovimientoModal()}
                                        variant="gradient"
                                        className="w-full shadow-lg hover:shadow-xl transition-all duration-200"
                                    >
                                        Nuevo Movimiento
                                    </Button>
                                </div>
                            </div>
                        </div>
                        
                        {/* Tabla de Movimientos */}
                        <div className="overflow-hidden">
                            <Table
                                data={movimientos}
                                columns={[
                                    { header: 'ID', accessor: 'id', className: 'w-16' },
                                    { header: 'Fecha', accessor: (m) => formatDate(m.fecha), className: 'w-32' },
                                    { 
                                        header: 'Tipo', 
                                        accessor: renderMovimientoTipo,
                                        className: 'w-24'
                                    },
                                    { header: 'Item ID', accessor: (m) => m.itemId, className: 'w-20' },
                                    { header: 'Cantidad', accessor: (m) => m.cantidad?.toLocaleString() || 0, className: 'w-24' },
                                    { 
                                        header: 'Ubicación', 
                                        accessor: (m) => m.camalId ? `Camal ${m.camalId}` : 'CENTRAL',
                                        className: 'w-32'
                                    },
                                    { header: 'Referencia', accessor: (m) => m.referencia || '-', className: 'min-w-32' },
                                    {
                                        header: 'Acciones',
                                        accessor: renderMovimientoActions,
                                        className: 'w-24'
                                    }
                                ]}
                                isLoading={movimientosLoading}
                                noDataMessage="No hay movimientos registrados"
                            />
                        </div>
                    </>
                )}

                {/* Tab: Transferencias */}
                {activeTab === 'transferencias' && (
                    <div className="p-6">
                        <div className="text-center py-12">
                            <div className="text-4xl mb-4">🔄</div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                Transferencias entre Camales
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 mb-6">
                                Transfiere stock entre inventario central y camales específicos
                            </p>
                            <Button 
                                onClick={() => openTransferenciaModal()}
                                variant="gradient" 
                                className="shadow-lg"
                            >
                                🔄 Nueva Transferencia
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modales */}
            <MovimientoModal
                isOpen={movimientoModalOpen}
                onClose={() => {
                    setMovimientoModalOpen(false);
                    setSelectedItem(null);
                }}
                itemId={selectedItem?.id}
                itemName={selectedItem?.nombre}
            />

            <TransferenciaModal
                isOpen={transferenciaModalOpen}
                onClose={() => {
                    setTransferenciaModalOpen(false);
                    setSelectedItem(null);
                }}
                itemId={selectedItem?.id}
                itemName={selectedItem?.nombre}
            />

            {/* Modal crear/editar item */}
            <Modal isOpen={itemsCrud.isModalOpen} onClose={itemsCrud.closeModal} title={itemsCrud.modalMode === 'create' ? 'Nuevo Item' : 'Editar Item'}>
                <ItemForm
                    initialData={itemsCrud.selectedItem || undefined}
                    onSubmit={async (form) => {
                        if (itemsCrud.modalMode === 'create') await itemsCrud.createMutation.mutateAsync(form);
                        else if (itemsCrud.selectedItem?.id) await itemsCrud.updateMutation.mutateAsync({ id: itemsCrud.selectedItem.id, data: form });
                    }}
                    onCancel={itemsCrud.closeModal}
                    isLoading={itemsCrud.isCreating || itemsCrud.isUpdating}
                    mode={itemsCrud.modalMode === 'create' ? 'create' : 'edit'}
                />
            </Modal>

            {/* Confirmación eliminar item */}
            <Modal isOpen={!!itemToDelete} onClose={() => setItemToDelete(null)} title="Confirmar eliminación">
                <div className="space-y-4">
                    <p>¿Seguro que deseas eliminar el item "{itemToDelete?.nombre}"?</p>
                    <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => setItemToDelete(null)} disabled={itemsCrud.isDeleting}>Cancelar</Button>
                        <Button 
                            variant="danger" 
                            loading={itemsCrud.isDeleting}
                            onClick={async () => {
                                if (itemToDelete?.id) {
                                    await itemsCrud.deleteMutation.mutateAsync(itemToDelete.id);
                                    setItemToDelete(null);
                                }
                            }}
                        >
                            Eliminar
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

function ItemForm({ initialData, onSubmit, onCancel, isLoading, mode }: Readonly<{ 
    initialData?: any; 
    onSubmit: (d: any) => Promise<void>; 
    onCancel: () => void; 
    isLoading?: boolean; 
    mode: 'create' | 'edit'; 
}>) {
    const [form, setForm] = useState<any>({
        nombre: initialData?.nombre || '',
        unidad: initialData?.unidad || '',
        sku: initialData?.sku || '',
        prodexpId: initialData?.prodexpId || '',
        empaqueCatId: initialData?.empaqueCatId || '',
    });
    
    return (
        <form className="space-y-4" onSubmit={(e) => { 
            e.preventDefault(); 
            onSubmit({
                nombre: form.nombre,
                unidad: form.unidad,
                sku: form.sku || undefined,
                prodexpId: form.prodexpId ? Number(form.prodexpId) : undefined,
                empaqueCatId: form.empaqueCatId ? Number(form.empaqueCatId) : undefined,
            }); 
        }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
                <Input label="Unidad" value={form.unidad} onChange={(e) => setForm({ ...form, unidad: e.target.value })} required />
                <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
                <Input label="Prodexp ID" type="number" value={form.prodexpId} onChange={(e) => setForm({ ...form, prodexpId: e.target.value })} />
                <Input label="Empaque Cat ID" type="number" value={form.empaqueCatId} onChange={(e) => setForm({ ...form, empaqueCatId: e.target.value })} />
            </div>
            <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>Cancelar</Button>
                <Button type="submit" loading={isLoading}>{mode === 'create' ? 'Crear' : 'Actualizar'}</Button>
            </div>
        </form>
    );
}
