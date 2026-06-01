import React, { useState } from 'react';
import { useContenedorCreate } from '../lib/hooks/useContenedorCreate';
import type { CreateContenedor } from '../lib/services/contenedorService';

/**
 * Componente de ejemplo para crear contenedores
 * Demuestra el uso completo del servicio y hook personalizado
 */
export function CreateContenedorForm() {
  const {
    isCreating,
    isValidating,
    error,
    createContenedor,
    validateCodigo,
    checkCodigoExists,
    clearError,
    createdContenedor
  } = useContenedorCreate();

  // Estado del formulario
  const [formData, setFormData] = useState<CreateContenedor>({
    codigo: '',
    navieraId: undefined,
    naviera: '',
    buque: '',
    eta: '',
    etd: '',
    estado: ''
  });

  // Estado de validación en tiempo real
  const [codigoValidation, setCodigoValidation] = useState<{
    isValid: boolean;
    error?: string;
    isChecking?: boolean;
  }>({ isValid: false });

  // Manejar cambios en el formulario
  const handleInputChange = (field: keyof CreateContenedor, value: string | number | undefined) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Validación en tiempo real para el código
    if (field === 'codigo') {
      const validation = validateCodigo(value as string);
      setCodigoValidation(validation);
      
      // Si el formato es válido, verificar existencia
      if (validation.isValid && (value as string).length === 11) {
        handleCheckCodigo(value as string);
      }
    }
  };

  // Verificar si el código ya existe
  const handleCheckCodigo = async (codigo: string) => {
    if (!codigo || codigo.length !== 11) return;

    setCodigoValidation(prev => ({ ...prev, isChecking: true }));
    
    try {
      const exists = await checkCodigoExists(codigo);
      setCodigoValidation(prev => ({
        ...prev,
        isChecking: false,
        isValid: !exists,
        error: exists ? `El código "${codigo}" ya existe en el sistema` : undefined
      }));
    } catch (error: any) {
      setCodigoValidation(prev => ({
        ...prev,
        isChecking: false,
        isValid: false,
        error: error.message
      }));
    }
  };

  // Prevalidar antes de enviar (simplificado)
  const handlePrevalidate = async () => {
    // Validación básica del código
    const codigoValidation = validateCodigo(formData.codigo);
    if (!codigoValidation.isValid) {
      alert(`Error en código: ${codigoValidation.error}`);
      return false;
    }
    
    // Verificar que el código no exista
    try {
      const exists = await checkCodigoExists(formData.codigo);
      if (exists) {
        alert(`El código "${formData.codigo}" ya existe en el sistema`);
        return false;
      }
    } catch (error: any) {
      alert(`Error verificando código: ${error.message}`);
      return false;
    }
    
    alert('✅ Validación exitosa. Puedes proceder a crear el contenedor.');
    return true;
  };

  // Enviar formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    try {
      // Prevalidar datos
      const isValid = await handlePrevalidate();
      if (!isValid) {
        return;
      }

      // Crear contenedor
      const result = await createContenedor(formData);
      
      // Limpiar formulario en caso de éxito
      setFormData({
        codigo: '',
        navieraId: undefined,
        naviera: '',
        buque: '',
        eta: '',
        etd: '',
        estado: ''
      });

      alert(`✅ Contenedor creado exitosamente con ID: ${result.id}`);
      
    } catch (error: any) {
      console.error('Error al crear contenedor:', error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        🚢 Crear Nuevo Contenedor
      </h2>

      {/* Mostrar contenedor creado */}
      {createdContenedor && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">
            ✅ Contenedor Creado Exitosamente
          </h3>
          <p className="text-green-700">
            <strong>ID:</strong> {createdContenedor.id} |{' '}
            <strong>Código:</strong> {createdContenedor.codigo}
          </p>
        </div>
      )}

      {/* Errores generales */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{error}</p>
          <button
            onClick={clearError}
            className="text-red-600 underline text-sm mt-2"
          >
            Cerrar
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Código del Contenedor */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Código del Contenedor *
          </label>
          <input
            type="text"
            value={formData.codigo}
            onChange={(e) => handleInputChange('codigo', e.target.value.toUpperCase())}
            placeholder="TCLU1234567"
            maxLength={11}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
              codigoValidation.error ? 'border-red-500' : 
              codigoValidation.isValid ? 'border-green-500' : 'border-gray-300'
            }`}
            required
          />
          <div className="mt-1 text-sm">
            {codigoValidation.isChecking && (
              <span className="text-blue-600">🔍 Verificando disponibilidad...</span>
            )}
            {codigoValidation.error && (
              <span className="text-red-600">{codigoValidation.error}</span>
            )}
            {codigoValidation.isValid && !codigoValidation.isChecking && (
              <span className="text-green-600">✅ Código válido y disponible</span>
            )}
          </div>
        </div>

        {/* ID de Naviera */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ID de Naviera (opcional)
          </label>
          <input
            type="number"
            value={formData.navieraId || ''}
            onChange={(e) => handleInputChange('navieraId', e.target.value ? parseInt(e.target.value) : undefined)}
            placeholder="1"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Nombre de Naviera */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre de Naviera (opcional)
          </label>
          <input
            type="text"
            value={formData.naviera}
            onChange={(e) => handleInputChange('naviera', e.target.value)}
            placeholder="MAERSK LINE"
            maxLength={191}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Buque */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Buque (opcional)
          </label>
          <input
            type="text"
            value={formData.buque}
            onChange={(e) => handleInputChange('buque', e.target.value)}
            placeholder="MSC GÜLSÜN"
            maxLength={191}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* ETA */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ETA - Fecha Estimada de Llegada (opcional)
          </label>
          <input
            type="datetime-local"
            value={formData.eta}
            onChange={(e) => handleInputChange('eta', e.target.value ? `${e.target.value}:00` : '')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* ETD */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ETD - Fecha Estimada de Salida (opcional)
          </label>
          <input
            type="datetime-local"
            value={formData.etd}
            onChange={(e) => handleInputChange('etd', e.target.value ? `${e.target.value}:00` : '')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Estado */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Estado (opcional)
          </label>
          <select
            value={formData.estado}
            onChange={(e) => handleInputChange('estado', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Seleccionar estado...</option>
            <option value="PENDIENTE">PENDIENTE</option>
            <option value="EN_TRANSITO">EN TRÁNSITO</option>
            <option value="EN_PUERTO">EN PUERTO</option>
            <option value="DESCARGADO">DESCARGADO</option>
            <option value="LIBERADO">LIBERADO</option>
            <option value="ENTREGADO">ENTREGADO</option>
            <option value="VACIO">VACÍO</option>
          </select>
        </div>

        {/* Botones */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={handlePrevalidate}
            disabled={isValidating}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isValidating ? '🔍 Validando...' : '🔍 Prevalidar'}
          </button>
          
          <button
            type="submit"
            disabled={isCreating || isValidating || !codigoValidation.isValid}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isCreating ? '🚢 Creando...' : '🚢 Crear Contenedor'}
          </button>
        </div>
      </form>

      {/* Información adicional */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-800 mb-2">📋 Información:</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• El código debe seguir el formato ISO 6346 (ej: TCLU1234567)</li>
          <li>• Solo el código es obligatorio, todos los demás campos son opcionales</li>
          <li>• Los códigos son únicos en el sistema</li>
          <li>• Solo usuarios ADMIN pueden crear contenedores</li>
          <li>• Las fechas deben incluir la hora</li>
        </ul>
      </div>
    </div>
  );
}

export default CreateContenedorForm;
