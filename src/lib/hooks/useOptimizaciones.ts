import { useState, useEffect, useRef } from 'react';
import { estadisticasService } from '../services/estadisticasService';

export interface OptimizacionesConfig {
  /**
   * Habilitar auto-refresh
   */
  autoRefresh?: boolean;
  
  /**
   * Intervalo de auto-refresh en milisegundos
   */
  refreshInterval?: number;
  
  /**
   * Habilitar cache inteligente
   */
  enableCache?: boolean;
  
  /**
   * Mostrar métricas de performance
   */
  showPerformanceMetrics?: boolean;
  
  /**
   * Callback cuando se detectan cambios
   */
  onDataChange?: (data: any) => void;
  
  /**
   * Callback para métricas de performance
   */
  onPerformanceUpdate?: (metrics: PerformanceMetrics) => void;
}

export interface PerformanceMetrics {
  loadTime: number;
  cacheHit: boolean;
  dataSize: number;
  lastUpdate: Date;
  source: 'cache' | 'api' | 'websocket';
}

/**
 * Hook para integrar optimizaciones del backend en páginas existentes
 * Proporciona funcionalidades como auto-refresh, cache y métricas de performance
 */
export const useOptimizaciones = (config: OptimizacionesConfig = {}) => {
  const {
    autoRefresh = false,
    refreshInterval = 30000,
    enableCache = true,
    showPerformanceMetrics = false,
    onDataChange,
    onPerformanceUpdate
  } = config;

  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    loadTime: 0,
    cacheHit: false,
    dataSize: 0,
    lastUpdate: new Date(),
    source: 'api'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  /**
   * Ejecuta una operación con métricas de performance
   */
  const executeWithMetrics = async <T>(
    operation: () => Promise<T>,
    operationName: string
  ): Promise<T> => {
    const startTime = performance.now();
    setIsLoading(true);
    setError(null);

    try {
      const result = await operation();
      const loadTime = performance.now() - startTime;
      
      const newMetrics: PerformanceMetrics = {
        loadTime: Math.round(loadTime),
        cacheHit: loadTime < 50, // Asumimos cache hit si es muy rápido
        dataSize: JSON.stringify(result).length,
        lastUpdate: new Date(),
        source: loadTime < 50 ? 'cache' : 'api'
      };

      setMetrics(newMetrics);
      
      if (onPerformanceUpdate) {
        onPerformanceUpdate(newMetrics);
      }

      if (onDataChange) {
        onDataChange(result);
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Obtiene datos del dashboard optimizado
   */
  const getDashboard = async (filtros: any = {}) => {
    return executeWithMetrics(
      () => estadisticasService.getDashboard(filtros),
      'dashboard'
    );
  };

  /**
   * Obtiene totales de gastos por moneda (ultra-rápido)
   */
  const getTotalesGastos = async (filtros: any = {}) => {
    return executeWithMetrics(
      () => estadisticasService.getTotalesGastosPorMoneda(filtros),
      'totales-gastos'
    );
  };

  /**
   * Obtiene contadores de estados de pagos
   */
  const getEstadosPagos = async () => {
    return executeWithMetrics(
      () => estadisticasService.getEstadosPagos(),
      'estados-pagos'
    );
  };

  /**
   * Force reload - ignora cache
   */
  const forceReload = async (endpoint: string, params: any = {}) => {
    return executeWithMetrics(
      () => estadisticasService.forceReload(endpoint, params),
      `force-reload-${endpoint}`
    );
  };

  /**
   * Limpia toda la cache
   */
  const clearCache = () => {
    estadisticasService.invalidateCache();
    setMetrics(prev => ({
      ...prev,
      lastUpdate: new Date(),
      source: 'api'
    }));
  };

  /**
   * Configurar auto-refresh
   */
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      intervalRef.current = setInterval(() => {
        // Solo hacer refresh si la página está visible
        if (!document.hidden) {
          // El refresh específico debe ser implementado por el componente
          // Este hook solo proporciona la infraestructura
        }
      }, refreshInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [autoRefresh, refreshInterval]);

  /**
   * Pausar auto-refresh cuando la página no está visible
   */
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      } else if (!document.hidden && autoRefresh && !intervalRef.current) {
        intervalRef.current = setInterval(() => {
          // Refresh logic aquí
        }, refreshInterval);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [autoRefresh, refreshInterval]);

  /**
   * Cleanup al desmontar
   */
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    // Operaciones principales
    getDashboard,
    getTotalesGastos,
    getEstadosPagos,
    forceReload,
    clearCache,
    
    // Estado
    isLoading,
    error,
    metrics,
    
    // Utilidades
    executeWithMetrics,
    
    // Configuración
    config: {
      autoRefresh,
      refreshInterval,
      enableCache,
      showPerformanceMetrics
    }
  };
};

/**
 * Hook para mostrar métricas de performance en desarrollo
 */
export const usePerformanceMonitor = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  const addMetric = (metric: PerformanceMetrics) => {
    setMetrics(prev => {
      const newMetrics = [metric, ...prev.slice(0, 9)]; // Mantener solo las últimas 10
      return newMetrics;
    });
  };

  const toggleVisibility = () => {
    setIsVisible(prev => !prev);
  };

  const clearMetrics = () => {
    setMetrics([]);
  };

  return {
    metrics,
    isVisible,
    addMetric,
    toggleVisibility,
    clearMetrics
  };
};

export default useOptimizaciones;
