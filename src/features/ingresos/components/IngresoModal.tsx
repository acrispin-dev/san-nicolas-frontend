import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CatalogosControllerApi } from '../../../api';
import { openapi } from '../../../lib/openapi';
import { Modal, Button } from '../../../components/ui';

const catalogosApi = new CatalogosControllerApi(undefined, '', openapi);

interface IngresoModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSubmit: (data: any) => Promise<void>;
  readonly initialData?: any;
  readonly isLoading?: boolean;
  readonly mode: 'create' | 'edit';
}

export function IngresoModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  isLoading = false, 
  mode 
}: IngresoModalProps) {
  const [formData, setFormData] = useState({
    fecha: '',
    categoriaId: '',
    concepto: '',
    monto: '',
    moneda: 'USD',
    contenedorCodigo: '', // API acepta código directamente
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Query para categorías de ingreso
  const { data: categoriasData, isLoading: loadingCategorias } = useQuery({
    queryKey: ['catalogos', 'ingreso-categorias'],
    queryFn: async () => {
      try {
        console.log('📂 Cargando categorías de ingreso...');
        const paginationQuery = { page: 1, pageSize: 100 };
        const response = await catalogosApi.ingresoCategorias(paginationQuery);
        console.log('✅ Categorías cargadas:', response.data);
        return response.data;
      } catch (error) {
        console.error('❌ Error al cargar categorías:', error);
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000,
  });

  // Cargar datos iniciales
  useEffect(() => {
    if (initialData) {
      setFormData({
        fecha: initialData.fecha ? new Date(initialData.fecha).toISOString().split('T')[0] : '',
        categoriaId: initialData.categoriaId?.toString() || '',
        concepto: initialData.concepto || '',
        monto: initialData.monto?.toString() || '',
        moneda: initialData.moneda || 'USD',
        contenedorCodigo: initialData.contenedorCodigo || '',
      });
    } else {
      // Datos por defecto para crear
      const today = new Date().toISOString().split('T')[0];
      setFormData({
        fecha: today,
        categoriaId: '',
        concepto: '',
        monto: '',
        moneda: 'USD',
        contenedorCodigo: '',
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fecha) newErrors.fecha = 'La fecha es requerida';
    if (!formData.categoriaId) newErrors.categoriaId = 'La categoría es requerida';
    if (!formData.concepto.trim()) newErrors.concepto = 'El concepto es requerido';
    if (!formData.monto || Number(formData.monto) <= 0) newErrors.monto = 'El monto debe ser mayor a 0';
    if (!formData.moneda) newErrors.moneda = 'La moneda es requerida';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const submitData = {
        fecha: new Date(formData.fecha).toISOString(),
        categoriaId: Number(formData.categoriaId),
        concepto: formData.concepto.trim(),
        monto: Number(formData.monto),
        moneda: formData.moneda,
        // Solo incluir contenedorCodigo si tiene valor
        ...(formData.contenedorCodigo.trim() && {
          contenedorCodigo: formData.contenedorCodigo.trim()
        })
      };

      console.log('📤 Enviando ingreso:', submitData);
      await onSubmit(submitData);
      onClose();
    } catch (error) {
      console.error('❌ Error al enviar ingreso:', error);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (!isOpen) return null;

  const categorias = categoriasData?.data || [];

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={mode === 'create' ? 'Nuevo Ingreso' : 'Editar Ingreso'} 
      size="xl"
    >
      <div className="relative bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 rounded-2xl border border-white/20 dark:border-gray-700/50 backdrop-blur-xl overflow-hidden">
        {/* Header con gradiente */}
        <div className="relative px-8 py-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 text-white">
          <div className="absolute inset-0 bg-black/10 backdrop-blur-sm"></div>
          <div className="relative z-10">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
              {mode === 'create' ? '💰 Nuevo Ingreso' : '✏️ Editar Ingreso'}
            </h2>
            <p className="text-blue-100 mt-1">
              {mode === 'create' 
                ? 'Registra un nuevo ingreso en el sistema' 
                : 'Modifica los datos del ingreso'
              }
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Fecha */}
            <div className="space-y-2">
              <label htmlFor="fecha" className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Fecha *
              </label>
              <input
                id="fecha"
                type="date"
                value={formData.fecha}
                onChange={(e) => updateField('fecha', e.target.value)}
                className={`w-full px-4 py-3 border rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.fecha 
                    ? 'border-red-300 dark:border-red-600' 
                    : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              {errors.fecha && (
                <p className="text-sm text-red-600 dark:text-red-400">{errors.fecha}</p>
              )}
            </div>

            {/* Categoría */}
            <div className="space-y-2">
              <label htmlFor="categoria" className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.99 1.99 0 013 12V7a4 4 0 014-4z" />
                </svg>
                Categoría *
              </label>
              <select
                id="categoria"
                value={formData.categoriaId}
                onChange={(e) => updateField('categoriaId', e.target.value)}
                disabled={loadingCategorias}
                className={`w-full px-4 py-3 border rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  errors.categoriaId 
                    ? 'border-red-300 dark:border-red-600' 
                    : 'border-gray-300 dark:border-gray-600'
                }`}
              >
                <option value="">
                  {loadingCategorias ? 'Cargando...' : 'Seleccionar categoría'}
                </option>
                {categorias.map((categoria: any) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
              {errors.categoriaId && (
                <p className="text-sm text-red-600 dark:text-red-400">{errors.categoriaId}</p>
              )}
            </div>
          </div>

          {/* Concepto */}
          <div className="space-y-2">
            <label htmlFor="concepto" className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
              <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Concepto *
            </label>
            <input
              id="concepto"
              type="text"
              placeholder="Ej: Venta de mercadería, Pago de cliente..."
              value={formData.concepto}
              onChange={(e) => updateField('concepto', e.target.value)}
              className={`w-full px-4 py-3 border rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.concepto 
                  ? 'border-red-300 dark:border-red-600' 
                  : 'border-gray-300 dark:border-gray-600'
              }`}
            />
            {errors.concepto && (
              <p className="text-sm text-red-600 dark:text-red-400">{errors.concepto}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Monto */}
            <div className="space-y-2">
              <label htmlFor="monto" className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                <svg className="w-4 h-4 mr-2 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
                Monto *
              </label>
              <input
                id="monto"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={formData.monto}
                onChange={(e) => updateField('monto', e.target.value)}
                className={`w-full px-4 py-3 border rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent ${
                  errors.monto 
                    ? 'border-red-300 dark:border-red-600' 
                    : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              {errors.monto && (
                <p className="text-sm text-red-600 dark:text-red-400">{errors.monto}</p>
              )}
            </div>

            {/* Moneda */}
            <div className="space-y-2">
              <label htmlFor="moneda" className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                <svg className="w-4 h-4 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                Moneda *
              </label>
              <select
                id="moneda"
                value={formData.moneda}
                onChange={(e) => updateField('moneda', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="USD">USD - Dólar Americano</option>
                <option value="PEN">PEN - Sol Peruano</option>
              </select>
            </div>
          </div>

          {/* Contenedor (Opcional) */}
          <div className="space-y-2">
            <label htmlFor="contenedorCodigo" className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
              <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              Código de Contenedor
              <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">(opcional)</span>
            </label>
            <input
              id="contenedorCodigo"
              type="text"
              placeholder="Ej: TCLU1234567, MSKU9876543..."
              value={formData.contenedorCodigo}
              onChange={(e) => updateField('contenedorCodigo', e.target.value.toUpperCase())}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Ingrese el código ISO del contenedor si este ingreso está asociado a un contenedor específico
            </p>
          </div>

          {/* Botones de acción */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-white/20 dark:border-gray-700/50">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-6 py-3"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Guardando...
                </div>
              ) : (
                <>
                  {mode === 'create' ? 'Crear Ingreso' : 'Actualizar Ingreso'}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

export default IngresoModal;
