import React, { useState, useEffect } from 'react';
import { useProveedores, useContenedores } from '../hooks/useSelectOptions';

interface PagoModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSubmit: (data: any) => Promise<void>;
  readonly initialData?: any;
  readonly isLoading?: boolean;
  readonly mode: 'create' | 'edit';
}

export default function PagoProveedorModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  isLoading = false, 
  mode 
}: PagoModalProps) {
  const [formData, setFormData] = useState({
    proveedorId: '',
    fecha: new Date().toISOString().split('T')[0],
    monto: '',
    moneda: 'USD',
    estado: 'PENDIENTE',
    referencia: '',
    contenedorId: '',
  });

  const [searchProveedor, setSearchProveedor] = useState('');
  const [searchContenedor, setSearchContenedor] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: proveedoresData } = useProveedores(searchProveedor);
  const { data: contenedoresData } = useContenedores(searchContenedor);

  // Inicializar formulario cuando se abra o cambien los datos iniciales
  useEffect(() => {
    if (isOpen) {
      if (initialData && mode === 'edit') {
        setFormData({
          proveedorId: initialData.proveedorId?.toString() || '',
          fecha: initialData.fecha?.slice(0, 10) || new Date().toISOString().split('T')[0],
          monto: initialData.monto?.toString() || '',
          moneda: initialData.moneda || 'USD',
          estado: initialData.estado || 'PENDIENTE',
          referencia: initialData.referencia || '',
          contenedorId: initialData.contenedorId?.toString() || '',
        });
      } else {
        setFormData({
          proveedorId: '',
          fecha: new Date().toISOString().split('T')[0],
          monto: '',
          moneda: 'USD',
          estado: 'PENDIENTE',
          referencia: '',
          contenedorId: '',
        });
      }
      setErrors({});
      setSearchProveedor('');
      setSearchContenedor('');
    }
  }, [isOpen, initialData, mode]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.proveedorId) {
      newErrors.proveedorId = 'Debe seleccionar un proveedor';
    }
    if (!formData.fecha) {
      newErrors.fecha = 'La fecha es requerida';
    }
    if (!formData.monto || Number(formData.monto) <= 0) {
      newErrors.monto = 'El monto debe ser mayor a 0';
    }
    if (!formData.moneda) {
      newErrors.moneda = 'Debe seleccionar una moneda';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit({
        proveedorId: Number(formData.proveedorId),
        fecha: formData.fecha,
        monto: Number(formData.monto),
        moneda: formData.moneda,
        estado: formData.estado,
        referencia: formData.referencia || undefined,
        contenedorId: formData.contenedorId ? Number(formData.contenedorId) : undefined,
      });
      onClose();
    } catch (error) {
      console.error('Error submitting payment:', error);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (!isOpen) return null;

  const selectedProveedor = proveedoresData?.data?.find(p => p.id === Number(formData.proveedorId));
  const selectedContenedor = contenedoresData?.data?.find(c => c.id === Number(formData.contenedorId));

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white/90 backdrop-blur-md border border-white/30 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header del Modal */}
        <div className="px-6 py-4 border-b border-white/20 bg-gradient-to-r from-blue-50/80 to-indigo-50/80">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                {mode === 'create' ? '💰 Nuevo Pago a Proveedor' : '✏️ Editar Pago'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {mode === 'create' 
                  ? 'Registra un nuevo pago realizado o programado a un proveedor'
                  : 'Modifica los detalles del pago seleccionado'
                }
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              disabled={isLoading}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Contenido del Modal */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Información del Proveedor */}
          <div className="bg-blue-50/50 border border-blue-200/50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-blue-800 mb-3 flex items-center">
              🏢 Información del Proveedor
            </h3>
            
            <div className="space-y-3">
              <div>
                <label htmlFor="proveedor-search" className="block text-sm font-medium text-gray-700 mb-1">
                  Buscar Proveedor *
                </label>
                <input
                  id="proveedor-search"
                  type="text"
                  placeholder="Escriba para buscar proveedor..."
                  value={searchProveedor}
                  onChange={(e) => setSearchProveedor(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Lista de proveedores */}
              {searchProveedor && proveedoresData?.data && proveedoresData.data.length > 0 && (
                <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg bg-white">
                  {proveedoresData.data.slice(0, 5).map((proveedor: any) => (
                    <button
                      key={proveedor.id}
                      type="button"
                      onClick={() => {
                        updateField('proveedorId', proveedor.id.toString());
                        setSearchProveedor('');
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-blue-50 text-sm border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium text-gray-900">{proveedor.nombre}</div>
                      <div className="text-xs text-gray-500">ID: {proveedor.id}</div>
                    </button>
                  ))}
                </div>
              )}

              {/* Proveedor seleccionado */}
              {selectedProveedor && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-green-800">{selectedProveedor.nombre}</div>
                      <div className="text-sm text-green-600">ID: {selectedProveedor.id}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateField('proveedorId', '')}
                      className="text-green-600 hover:text-green-800 text-sm"
                    >
                      Cambiar
                    </button>
                  </div>
                </div>
              )}
              
              {errors.proveedorId && (
                <p className="text-red-500 text-sm">{errors.proveedorId}</p>
              )}
            </div>
          </div>

          {/* Detalles del Pago */}
          <div className="bg-green-50/50 border border-green-200/50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-green-800 mb-3 flex items-center">
              💳 Detalles del Pago
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fecha" className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha del Pago *
                </label>
                <input
                  id="fecha"
                  type="date"
                  value={formData.fecha}
                  onChange={(e) => updateField('fecha', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.fecha ? 'border-red-300' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.fecha && <p className="text-red-500 text-sm mt-1">{errors.fecha}</p>}
              </div>

              <div>
                <label htmlFor="estado" className="block text-sm font-medium text-gray-700 mb-1">
                  Estado del Pago
                </label>
                <select
                  id="estado"
                  value={formData.estado}
                  onChange={(e) => updateField('estado', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="PENDIENTE">🟡 Pendiente</option>
                  <option value="PAGADO">✅ Pagado</option>
                </select>
              </div>

              <div>
                <label htmlFor="monto" className="block text-sm font-medium text-gray-700 mb-1">
                  Monto *
                </label>
                <input
                  id="monto"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.monto}
                  onChange={(e) => updateField('monto', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.monto ? 'border-red-300' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.monto && <p className="text-red-500 text-sm mt-1">{errors.monto}</p>}
              </div>

              <div>
                <label htmlFor="moneda" className="block text-sm font-medium text-gray-700 mb-1">
                  Moneda *
                </label>
                <select
                  id="moneda"
                  value={formData.moneda}
                  onChange={(e) => updateField('moneda', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="USD">🇺🇸 USD - Dólar Americano</option>
                  <option value="PEN">🇵🇪 PEN - Sol Peruano</option>
                </select>
              </div>
            </div>
          </div>

          {/* Información Adicional */}
          <div className="bg-purple-50/50 border border-purple-200/50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-purple-800 mb-3 flex items-center">
              📋 Información Adicional
            </h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="referencia" className="block text-sm font-medium text-gray-700 mb-1">
                  Referencia / Descripción
                </label>
                <input
                  id="referencia"
                  type="text"
                  placeholder="Ej: Pago por servicios de transporte, Factura N° 001234..."
                  value={formData.referencia}
                  onChange={(e) => updateField('referencia', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Opcional: Agregue una descripción para identificar fácilmente este pago
                </p>
              </div>

              {/* Contenedor Opcional */}
              <div>
                <label htmlFor="contenedor-search" className="block text-sm font-medium text-gray-700 mb-1">
                  Contenedor Asociado (opcional)
                </label>
                <input
                  id="contenedor-search"
                  type="text"
                  placeholder="Buscar contenedor por código..."
                  value={searchContenedor}
                  onChange={(e) => setSearchContenedor(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Lista de contenedores */}
              {searchContenedor && contenedoresData?.data && contenedoresData.data.length > 0 && (
                <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg bg-white">
                  {contenedoresData.data.slice(0, 5).map((contenedor: any) => (
                    <button
                      key={contenedor.id}
                      type="button"
                      onClick={() => {
                        updateField('contenedorId', contenedor.id.toString());
                        setSearchContenedor('');
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-purple-50 text-sm border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium text-gray-900">{contenedor.codigo}</div>
                      <div className="text-xs text-gray-500">ID: {contenedor.id}</div>
                    </button>
                  ))}
                </div>
              )}

              {/* Contenedor seleccionado */}
              {selectedContenedor && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-purple-800">{selectedContenedor.codigo}</div>
                      <div className="text-sm text-purple-600">ID: {selectedContenedor.id}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateField('contenedorId', '')}
                      className="text-purple-600 hover:text-purple-800 text-sm"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Nota informativa */}
          <div className="bg-amber-50/50 border border-amber-200/50 rounded-xl p-4">
            <div className="flex items-start">
              <div className="text-amber-500 mr-3 mt-0.5">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-medium text-amber-800">Información importante</h4>
                <p className="text-sm text-amber-700 mt-1">
                  Este registro representa un pago independiente. Si necesita vincular automáticamente con un gasto, 
                  utilice la opción "Pago a Proveedor" desde la sección de Gastos.
                </p>
              </div>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 text-gray-600 bg-gray-100/80 backdrop-blur-sm border border-gray-300 rounded-lg hover:bg-gray-200/80 transition-all duration-200 font-medium"
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading || !formData.proveedorId}
              className="flex-1 px-4 py-3 bg-blue-500/90 text-white rounded-lg hover:bg-blue-600/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 backdrop-blur-sm font-medium"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  {mode === 'create' ? 'Creando...' : 'Actualizando...'}
                </div>
              ) : (
                <>
                  {mode === 'create' ? '💰 Crear Pago' : '✅ Actualizar Pago'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
