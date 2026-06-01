import React, { useState } from 'react';
import { Table } from '../../components/Table';
import { ActionButton } from '../../components/ActionButton';
import { PagosStatsWidget, PagosPorEstado, PagosPorProveedor } from '../estadisticas';
import { usePagos, PagoProveedorEntity } from './hooks/usePagos';
import { useProveedores } from '../proveedores/hooks/useProveedores';

interface PagoProveedor extends PagoProveedorEntity {
  fechaCreacion?: string;
  concepto?: string;
  metodoPago?: string;
  observaciones?: string;
}

interface Proveedor {
  id: number;
  nombre: string;
}

interface Filters {
  desde: string;
  hasta: string;
  proveedorId: string;
  estado: string;
}

// Componente de carga
const LoadingSpinner = () => (
  <div className="p-6 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
      <p className="mt-4 text-gray-600">Cargando pagos...</p>
    </div>
  </div>
);

// Funciones de utilidad
const formatFecha = (fecha?: string) => {
  if (!fecha) return '-';
  return new Date(fecha).toLocaleDateString('es-ES');
};

// Componentes para las celdas de la tabla
const EstadoBadge = ({ estado }: { estado: 'PENDIENTE' | 'PAGADO' }) => {
  const getEstadoClass = (estado: 'PENDIENTE' | 'PAGADO') => {
    if (estado === 'PAGADO') return 'bg-green-100 text-green-800';
    if (estado === 'PENDIENTE') return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <span className={`px-2 py-1 rounded text-xs font-medium ${getEstadoClass(estado)}`}>
      {estado}
    </span>
  );
};

const ProveedorCell = ({ pago, proveedores }: { pago: PagoProveedorEntity; proveedores: any[] }) => {
  const proveedor = proveedores.find((p: any) => p.id === pago.proveedorId);
  return <span>{proveedor?.nombre || 'Desconocido'} (ID: {pago.proveedorId})</span>;
};

const MontoCell = ({ pago }: { pago: PagoProveedorEntity }) => (
  <span>{pago.moneda || 'PEN'} {pago.monto?.toLocaleString()}</span>
);

const FechaCell = ({ fecha }: { fecha?: string }) => (
  <span>{formatFecha(fecha)}</span>
);

const AccionesPago = ({ 
  pago, 
  onUpdateEstado, 
  onDelete 
}: { 
  pago: PagoProveedor;
  onUpdateEstado: (id: number, estado: 'PENDIENTE' | 'PAGADO') => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) => (
  <div className="flex gap-2">
    {pago.estado === 'PENDIENTE' && (
      <ActionButton
        onClick={() => onUpdateEstado(pago.id!, 'PAGADO')}
        variant="success"
        size="sm"
      >
        Marcar Pagado
      </ActionButton>
    )}
    <ActionButton
      onClick={() => onDelete(pago.id!)}
      variant="danger"
      size="sm"
    >
      Eliminar
    </ActionButton>
  </div>
);

type ActiveTab = 'lista' | 'estadisticas';

export function PagosPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('lista');
  
  const [filters, setFilters] = useState<Filters>({
    desde: '',
    hasta: '',
    proveedorId: '',
    estado: ''
  });

  // Hooks para datos
  const pagosQuery = usePagos();

  // Obtener los datos
  const pagosResult = pagosQuery.list({
    desde: filters.desde || undefined,
    hasta: filters.hasta || undefined,
    proveedorId: filters.proveedorId ? Number(filters.proveedorId) : undefined,
    estado: filters.estado as 'PENDIENTE' | 'PAGADO' || undefined,
  });

  const proveedoresResult = useProveedores();

  // Estados derivados
  const pagos = pagosResult.data?.data || [];
  const proveedores = proveedoresResult.data?.data || [];
  const loading = pagosResult.isLoading || proveedoresResult.isLoading;
  const error = pagosResult.error || proveedoresResult.error;

  const filteredPagos = pagos;

  const handleUpdateEstado = async (id: number, nuevoEstado: 'PENDIENTE' | 'PAGADO') => {
    try {
      // Obtener el pago actual para mantener los otros campos
      const pagoActual = pagos.find(p => p.id === id);
      if (!pagoActual) return;

      await pagosQuery.updateMutation.mutateAsync({ 
        id, 
        data: { 
          estado: nuevoEstado,
          fecha: pagoActual.fecha,
          monto: pagoActual.monto,
          moneda: pagoActual.moneda || 'PEN'
        } 
      });
    } catch (err) {
      console.error('Error al actualizar estado:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este pago?')) return;
    
    try {
      await pagosQuery.deleteMutation.mutateAsync(id);
    } catch (err) {
      console.error('Error al eliminar pago:', err);
    }
  };

  // Funciones para las celdas (fuera del render)
  const renderProveedor = (pago: PagoProveedorEntity) => (
    <ProveedorCell pago={pago} proveedores={proveedores} />
  );

  const renderMonto = (pago: PagoProveedorEntity) => <MontoCell pago={pago} />;

  const renderEstado = (pago: PagoProveedorEntity) => <EstadoBadge estado={pago.estado} />;

  const renderFecha = (pago: PagoProveedorEntity) => <FechaCell fecha={pago.fecha} />;

  const renderAcciones = (pago: PagoProveedorEntity) => (
    <AccionesPago
      pago={pago as PagoProveedor}
      onUpdateEstado={handleUpdateEstado}
      onDelete={handleDelete}
    />
  );

  const columns = [
    { 
      header: 'ID', 
      accessor: 'id' as keyof PagoProveedorEntity
    },
    { 
      header: 'Proveedor',
      accessor: renderProveedor
    },
    { 
      header: 'Monto',
      accessor: renderMonto
    },
    { 
      header: 'Referencia', 
      accessor: 'referencia' as keyof PagoProveedorEntity
    },
    { 
      header: 'Estado',
      accessor: renderEstado
    },
    { 
      header: 'Fecha', 
      accessor: renderFecha
    },
    {
      header: 'Acciones',
      accessor: renderAcciones
    }
  ];

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error: {error instanceof Error ? error.message : 'Error desconocido'}</p>
          <button 
            onClick={() => {
              pagosResult.refetch();
              proveedoresResult.refetch();
            }}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header mejorado */}
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div>
            <h1 className="text-3xl font-display font-bold bg-gradient-to-r from-gray-900 to-blue-600 dark:from-white dark:to-blue-400 bg-clip-text text-transparent">
              💰 Pagos a Proveedores
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2 max-w-2xl">
              Visualiza y gestiona los pagos a proveedores. Los pagos se crean automáticamente desde la sección de Gastos 
              al seleccionar gastos con categoría "PAGO_PROVEEDOR".
            </p>
            
            {/* Información del flujo centralizado */}
            <div className="mt-3 p-3 bg-green-50/50 border border-green-200/50 rounded-lg max-w-2xl">
              <div className="flex items-start gap-2">
                <div className="text-green-500 mt-0.5">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="text-sm text-green-700">
                  <strong>✅ Flujo simplificado:</strong> Para crear nuevos pagos, ve a la sección 
                  "Gastos" → crear gasto → seleccionar categoría "PAGO_PROVEEDOR". El pago aparecerá aquí automáticamente.
                </div>
              </div>
            </div>
            
            {/* Botón de acceso directo a gastos */}
            <div className="mt-3">
              <button
                onClick={() => window.location.href = '/gastos'}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/90 hover:bg-blue-600/90 text-white text-sm font-medium rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Ir a Gastos para crear nuevo pago
              </button>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-3">
            <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Total: {pagos.length} pagos registrados
            </div>
          </div>
        </div>

        {/* Estadísticas de pagos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-xs">✓</span>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Pagados</div>
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {pagos.filter(p => p.estado === 'PAGADO').length}
                </div>
              </div>
            </div>
          </div>
          
          <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-xs">⏳</span>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Pendientes</div>
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {pagos.filter(p => p.estado === 'PENDIENTE').length}
                </div>
              </div>
            </div>
          </div>
          
          <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-xs">$</span>
              </div>
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Monto</div>
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {pagos.reduce((sum, p) => sum + (p.monto || 0), 0).toLocaleString()}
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
                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Registros</div>
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {pagos.length}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navegación de Tabs */}
      <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl overflow-hidden">
        <div className="flex border-b border-white/20 dark:border-white/10">
          <button
            onClick={() => setActiveTab('lista')}
            className={`px-6 py-4 text-sm font-medium transition-all duration-200 ${
              activeTab === 'lista'
                ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400 border-b-2 border-blue-500'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-white/10'
            }`}
          >
            📋 Lista de Pagos
          </button>
          <button
            onClick={() => setActiveTab('estadisticas')}
            className={`px-6 py-4 text-sm font-medium transition-all duration-200 ${
              activeTab === 'estadisticas'
                ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400 border-b-2 border-blue-500'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-white/10'
            }`}
          >
            📊 Estadísticas Avanzadas
          </button>
        </div>

        {/* Contenido condicional */}
        {activeTab === 'lista' && (
          <div className="p-6">
            {/* Filtros */}
            <div className="mb-6 p-6 bg-gradient-to-r from-white/50 to-blue-50/30 dark:from-gray-800/50 dark:to-blue-900/20 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="desde" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Fecha desde</label>
                  <input 
                    id="desde" 
                    type="date" 
                    className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200" 
                    value={filters.desde} 
                    onChange={(e) => setFilters((f) => ({ ...f, desde: e.target.value }))} 
                  />
                </div>
                <div>
                  <label htmlFor="hasta" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Fecha hasta</label>
                  <input 
                    id="hasta" 
                    type="date" 
                    className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200" 
                    value={filters.hasta} 
                    onChange={(e) => setFilters((f) => ({ ...f, hasta: e.target.value }))} 
                  />
                </div>
                <div>
                  <label htmlFor="proveedorId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Proveedor ID</label>
                  <input 
                    id="proveedorId" 
                    type="number" 
                    placeholder="ID del proveedor" 
                    className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200" 
                    value={filters.proveedorId} 
                    onChange={(e) => setFilters((f) => ({ ...f, proveedorId: e.target.value }))} 
                  />
                </div>
                <div>
                  <label htmlFor="estado" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Estado</label>
                  <select 
                    id="estado"
                    className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-white/30 dark:border-gray-600/30 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200" 
                    value={filters.estado} 
                    onChange={(e) => setFilters((f) => ({ ...f, estado: e.target.value }))}
                  >
                    <option value="">Todos los estados</option>
                    <option value="PENDIENTE">Pendiente</option>
                    <option value="PAGADO">Pagado</option>
                    <option value="CANCELADO">Cancelado</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex justify-between items-center">
                <button
                  onClick={() => setFilters({ desde: '', hasta: '', proveedorId: '', estado: '' })}
                  className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors duration-200"
                >
                  🗑️ Limpiar filtros
                </button>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Mostrando {filteredPagos.length} de {pagos.length} pagos
                </div>
              </div>
            </div>

            {/* Tabla */}
            <Table
              data={filteredPagos}
              columns={columns}
              noDataMessage="No se encontraron pagos"
            />
          </div>
        )}

        {activeTab === 'estadisticas' && (
          <div className="p-6">
            <div className="space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <PagosStatsWidget />
                <PagosPorEstado />
              </div>
              <div className="grid grid-cols-1 gap-6">
                <PagosPorProveedor />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PagosPage;