import { useEffect, useCallback, useRef } from 'react';

interface UseAutoRefreshOptions {
  interval: number;          // Intervalo en ms
  enabled: boolean;          // Si está habilitado
  onRefresh: () => void;     // Función a ejecutar
  dependencies?: any[];      // Dependencias que resetean el timer
  pauseOnBlur?: boolean;     // Pausar cuando la ventana pierde foco
}

/**
 * Hook para auto-refresh inteligente con optimizaciones:
 * - Pausa cuando la pestaña no está visible
 * - Maneja cleanup automáticamente
 * - Permite resetear el timer basado en dependencias
 */
export const useAutoRefresh = ({
  interval,
  enabled,
  onRefresh,
  dependencies = [],
  pauseOnBlur = true
}: UseAutoRefreshOptions) => {
  const intervalRef = useRef<number | null>(null);
  const callbackRef = useRef(onRefresh);
  const isVisibleRef = useRef(true);
  
  // Actualizar callback ref cuando cambie
  callbackRef.current = onRefresh;
  
  const startTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    if (enabled && (!pauseOnBlur || isVisibleRef.current)) {
      intervalRef.current = setInterval(() => {
        if (!pauseOnBlur || isVisibleRef.current) {
          callbackRef.current();
        }
      }, interval);
    }
  }, [interval, enabled, pauseOnBlur]);
  
  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);
  
  const resetTimer = useCallback(() => {
    startTimer();
  }, [startTimer]);
  
  // Iniciar/detener timer cuando cambien las opciones
  useEffect(() => {
    startTimer();
    return stopTimer;
  }, [startTimer, stopTimer]);
  
  // Resetear timer cuando cambien las dependencias
  useEffect(() => {
    resetTimer();
  }, dependencies);
  
  // Pausar cuando la pestaña no está visible (si está habilitado)
  useEffect(() => {
    if (!pauseOnBlur) return;
    
    const handleVisibilityChange = () => {
      isVisibleRef.current = !document.hidden;
      
      if (document.hidden) {
        stopTimer();
      } else {
        startTimer();
        // Ejecutar inmediatamente al volver a estar visible
        callbackRef.current();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [startTimer, stopTimer, pauseOnBlur]);
  
  return { 
    resetTimer, 
    stopTimer,
    isRunning: () => intervalRef.current !== null
  };
};
