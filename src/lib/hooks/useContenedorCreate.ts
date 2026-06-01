import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { contenedorService, type CreateContenedor, type Contenedor } from '../services/contenedorService';

export interface UseContenedorCreateReturn {
  // Estado
  isCreating: boolean;
  isValidating: boolean;
  error: string | null;

  // Funciones
  createContenedor: (data: CreateContenedor) => Promise<Contenedor>;
  validateCodigo: (codigo: string) => { isValid: boolean; error?: string };
  checkCodigoExists: (codigo: string) => Promise<boolean>;
  clearError: () => void;

  // Datos
  createdContenedor: Contenedor | null;
}

/**
 * Hook personalizado para crear contenedores
 * 
 * Características:
 * - Manejo de estado de loading y errores
 * - Integración con React Query para cache invalidation
 * - Validación básica de código
 * - Verificación de códigos duplicados
 * 
 * @returns UseContenedorCreateReturn
 */
export function useContenedorCreate(): UseContenedorCreateReturn {
  const queryClient = useQueryClient();
  
  // Estados locales
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mutación para crear contenedor
  const createMutation = useMutation({
    mutationFn: async (data: CreateContenedor): Promise<Contenedor> => {
      console.log('🚀 useContenedorCreate - Iniciando creación:', data);
      
      // Limpiar errores previos
      setError(null);

      try {
        // ✅ CORRECCIÓN: Usar arrow function para preservar el contexto 'this'
        const resultado = await contenedorService.create(data);
        console.log('✅ useContenedorCreate - Contenedor creado exitosamente:', resultado);
        return resultado;
      } catch (error: any) {
        console.error('❌ useContenedorCreate - Error al crear contenedor:', error);
        setError(error.message || 'Error desconocido al crear contenedor');
        throw error;
      }
    },
    onSuccess: (data) => {
      // Invalidar queries relacionadas para actualizar la UI
      queryClient.invalidateQueries({ queryKey: ['contenedores'] });
      queryClient.invalidateQueries({ queryKey: ['contenedores', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['contenedores', 'estadisticas'] });
      
      console.log('📊 useContenedorCreate - Cache invalidated after successful creation');
    },
    onError: (error: any) => {
      console.error('💥 useContenedorCreate - Mutation error:', error);
      setError(error.message || 'Error desconocido');
    }
  });

  // Función para validar formato de código (básica)
  const validateCodigo = (codigo: string) => {
    if (!codigo || codigo.trim() === '') {
      return { isValid: false, error: 'El código es obligatorio' };
    }
    
    const codigoLimpio = codigo.trim();
    
    if (codigoLimpio.length < 3) {
      return { isValid: false, error: 'El código debe tener al menos 3 caracteres' };
    }
    
    if (codigoLimpio.length > 20) {
      return { isValid: false, error: 'El código no puede exceder 20 caracteres' };
    }
    
    // Permitir letras, números, guiones y guiones bajos
    const formatoValido = /^[A-Za-z0-9\-_]+$/.test(codigoLimpio);
    if (!formatoValido) {
      return { isValid: false, error: 'El código solo puede contener letras, números, guiones y guiones bajos' };
    }
    
    return { isValid: true };
  };

  // Función para verificar si un código existe
  const checkCodigoExists = async (codigo: string): Promise<boolean> => {
    try {
      setIsValidating(true);
      const contenedor = await contenedorService.buscarPorCodigo(codigo);
      return contenedor !== null;
    } catch (error: any) {
      console.error('❌ useContenedorCreate - Error al verificar código:', error);
      throw error;
    } finally {
      setIsValidating(false);
    }
  };

  // Función para limpiar errores
  const clearError = () => {
    setError(null);
  };

  return {
    // Estado
    isCreating: createMutation.isPending,
    isValidating,
    error,

    // Funciones
    createContenedor: createMutation.mutateAsync,
    validateCodigo,
    checkCodigoExists,
    clearError,

    // Datos
    createdContenedor: createMutation.data || null,
  };
}

export default useContenedorCreate;
