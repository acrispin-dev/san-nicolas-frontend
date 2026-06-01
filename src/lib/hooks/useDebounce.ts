import { useState, useEffect } from 'react';

/**
 * Hook para implementar debounce en valores
 * Útil para retrasar la ejecución de búsquedas o llamadas a API
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Crear un timeout que actualice el valor debouncado después del delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Limpiar el timeout si el value cambia antes de que se complete
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
