import { useState } from 'react';
import { Table } from '../../components/Table';
import { FilterContainer, SearchInput, FilterButton } from '../../components/Filters';
import { ActionButton, EditButton, DeleteButton, ViewButton, ActionGroup } from '../../components/ActionButton';
import { Proveedor, CreateProveedorDto } from '../../lib/services/proveedorService';
import { 
    useProveedores, 
    useCreateProveedor, 
    useUpdateProveedor, 
    useDeleteProveedor
} from './hooks/useProveedores';

const ProveedoresPage = () => {
  // Estados de filtros
  const [filters, setFilters] = useState({
    search: '',
    tipo: '',
    activo: true,
    page: 1,
    pageSize: 10
  });
  
  // Estados de modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedProveedor, setSelectedProveedor] = useState<Proveedor | null>(null);
  
  // Estados de formulario
  const [formData, setFormData] = useState<CreateProveedorDto>({
    nombre: '',
    ruc: '',
    telefono: '',
    email: '',
    tipo: 'OTROS' as const,
    categoria: 'OCASIONAL' as const,
    monedaCredito: 'PEN'
  });

  // Hooks de datos
  const { 
    data: proveedoresData, 
    isLoading, 
    error 
  } = useProveedores(filters);

  const createMutation = useCreateProveedor();
  const updateMutation = useUpdateProveedor();
  const deleteMutation = useDeleteProveedor();

  const proveedores = proveedoresData?.data || [];
  const totalCount = proveedoresData?.meta?.totalElements || 0;

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleCreate = () => {
    setSelectedProveedor(null);
    setFormData({
      nombre: '',
      ruc: '',
      telefono: '',
      email: '',
      tipo: 'OTROS' as const,
      categoria: 'OCASIONAL' as const,
      monedaCredito: 'PEN'
    });
    setModalMode('create');
    setIsModalOpen(true);
  };

  const handleEdit = (proveedor: Proveedor) => {
    setSelectedProveedor(proveedor);
    setFormData({
      nombre: proveedor.nombre,
      ruc: proveedor.ruc || '',
      telefono: proveedor.telefono || '',
      email: proveedor.email || '',
      tipo: proveedor.tipo,
      categoria: proveedor.categoria,
      monedaCredito: proveedor.monedaCredito,
      razonSocial: proveedor.razonSocial || '',
      observaciones: proveedor.observaciones || ''
    });
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleView = (proveedor: Proveedor) => {
    setSelectedProveedor(proveedor);
    setModalMode('view');
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (modalMode === 'edit' && selectedProveedor) {
        await updateMutation.mutateAsync({
          id: selectedProveedor.id,
          data: formData
        });
      } else {
        await createMutation.mutateAsync(formData);
      }
      
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving proveedor:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Está seguro de eliminar este proveedor?')) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (error) {
        console.error('Error deleting proveedor:', error);
      }
    }
  };

  const columns = [
    { 
      header: 'Nombre', 
      accessor: 'nombre' as keyof Proveedor 
    },
    { 
      header: 'RUC', 
      accessor: (proveedor: Proveedor) => proveedor.ruc || '—'
    },
    { 
      header: 'Tipo', 
      accessor: (proveedor: Proveedor) => (
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
          proveedor.tipo === 'TRANSPORTE' ? 'bg-blue-100 text-blue-800' :
          proveedor.tipo === 'ADUANA' ? 'bg-purple-100 text-purple-800' :
          proveedor.tipo === 'PUERTO' ? 'bg-cyan-100 text-cyan-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {proveedor.tipo}
        </span>
      )
    },
    { 
      header: 'Teléfono', 
      accessor: (proveedor: Proveedor) => proveedor.telefono || '—'
    },
    { 
      header: 'Email', 
      accessor: (proveedor: Proveedor) => proveedor.email || '—'
    },
    { 
      header: 'Estado',
      accessor: (proveedor: Proveedor) => (
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
          proveedor.activo 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {proveedor.activo ? 'Activo' : 'Inactivo'}
        </span>
      )
    },
    {
      header: 'Acciones',
      accessor: (proveedor: Proveedor) => (
        <ActionGroup>
          <ViewButton onClick={() => handleView(proveedor)} />
          <EditButton onClick={() => handleEdit(proveedor)} />
          <DeleteButton onClick={() => handleDelete(proveedor.id)} />
        </ActionGroup>
      )
    }
  ];

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-950 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-700">Error al cargar proveedores</p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Gestión de Proveedores
          </h1>
          <div className="flex gap-3">
            <ActionButton
              onClick={handleCreate}
              className="bg-blue-600 text-white hover:bg-blue-700"
            >
              ➕ Nuevo Proveedor
            </ActionButton>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{proveedores.length}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Activos</h3>
            <p className="text-2xl font-bold text-green-600">
              {proveedores.filter(p => p.activo).length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Con RUC</h3>
            <p className="text-2xl font-bold text-blue-600">
              {proveedores.filter(p => p.ruc && p.ruc.trim() !== '').length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Con Email</h3>
            <p className="text-2xl font-bold text-purple-600">
              {proveedores.filter(p => p.email && p.email.trim() !== '').length}
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 mb-6 shadow">
          <FilterContainer>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Buscar
              </label>
              <SearchInput
                value={filters.search}
                onChange={(value) => handleFilterChange('search', value)}
                placeholder="Buscar por nombre, RUC o email..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Tipo
              </label>
              <select
                value={filters.tipo}
                onChange={(e) => handleFilterChange('tipo', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Todos</option>
                <option value="TRANSPORTE">Transporte</option>
                <option value="ADUANA">Aduana</option>
                <option value="PUERTO">Puerto</option>
                <option value="ALMACEN">Almacén</option>
                <option value="DOCUMENTACION">Documentación</option>
                <option value="OTROS">Otros</option>
              </select>
            </div>

            <FilterButton onClick={() => window.location.reload()}>
              🔄 Actualizar
            </FilterButton>
          </FilterContainer>
        </div>

        {/* Tabla */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <Table
            data={proveedores}
            columns={columns}
            isLoading={isLoading}
            noDataMessage="No hay proveedores disponibles"
          />
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {modalMode === 'create' ? 'Nuevo Proveedor' : 
                   modalMode === 'edit' ? 'Editar Proveedor' : 'Ver Proveedor'}
                </h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    disabled={modalMode === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    RUC
                  </label>
                  <input
                    type="text"
                    value={formData.ruc || ''}
                    onChange={(e) => setFormData({ ...formData, ruc: e.target.value })}
                    disabled={modalMode === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Tipo
                  </label>
                  <select
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value as any })}
                    disabled={modalMode === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  >
                    <option value="TRANSPORTE">Transporte</option>
                    <option value="ADUANA">Aduana</option>
                    <option value="PUERTO">Puerto</option>
                    <option value="ALMACEN">Almacén</option>
                    <option value="DOCUMENTACION">Documentación</option>
                    <option value="OTROS">Otros</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Categoría
                  </label>
                  <select
                    value={formData.categoria}
                    onChange={(e) => setFormData({ ...formData, categoria: e.target.value as any })}
                    disabled={modalMode === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  >
                    <option value="PRINCIPAL">Principal</option>
                    <option value="SECUNDARIO">Secundario</option>
                    <option value="OCASIONAL">Ocasional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    value={formData.telefono || ''}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    disabled={modalMode === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    disabled={modalMode === 'view'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Observaciones
                  </label>
                  <textarea
                    value={formData.observaciones || ''}
                    onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                    disabled={modalMode === 'view'}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  {modalMode === 'view' ? 'Cerrar' : 'Cancelar'}
                </button>
                {modalMode !== 'view' && (
                  <button
                    onClick={handleSave}
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {createMutation.isPending || updateMutation.isPending ? 'Guardando...' : 
                     modalMode === 'edit' ? 'Actualizar' : 'Crear'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProveedoresPage;
