import React from 'react';
import { PerformanceMetrics } from '../lib/hooks/useOptimizaciones';

interface PerformanceMonitorProps {
  metrics: PerformanceMetrics;
  isVisible?: boolean;
  onToggle?: () => void;
  className?: string;
}

/**
 * Componente para mostrar métricas de performance en desarrollo
 * Útil para monitorear el impacto de las optimizaciones
 */
const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({
  metrics,
  isVisible = false,
  onToggle,
  className = ''
}) => {
  const getStatusColor = (loadTime: number) => {
    if (loadTime < 100) return 'text-green-600 bg-green-50 border-green-200';
    if (loadTime < 500) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getStatusIcon = (loadTime: number) => {
    if (loadTime < 100) return '🔥';
    if (loadTime < 500) return '✅';
    return '⚠️';
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getTimeDescription = (time: number) => {
    if (time < 100) return 'Ultra rápido';
    if (time < 500) return 'Rápido';
    return 'Mejorable';
  };

  const getSourceDisplay = (source: string) => {
    if (source === 'cache') return '💾 Cache';
    if (source === 'api') return '🌐 API';
    return '🔄 WebSocket';
  };

  if (!isVisible) {
    return (
      <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
        <button
          onClick={onToggle}
          className="bg-blue-600 text-white p-2 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
          title="Mostrar métricas de performance"
        >
          📊
        </button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 min-w-80">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            📊 Performance Metrics
          </h3>
          <button
            onClick={onToggle}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            title="Ocultar métricas"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3">
          {/* Tiempo de carga */}
          <div className={`p-3 rounded border ${getStatusColor(metrics.loadTime)}`}>
            <div className="flex items-center justify-between">
              <span className="font-medium">
                {getStatusIcon(metrics.loadTime)} Tiempo de Carga
              </span>
              <span className="text-lg font-bold">
                {metrics.loadTime}ms
              </span>
            </div>
            <div className="text-sm opacity-75 mt-1">
              {getTimeDescription(metrics.loadTime)}
            </div>
          </div>

          {/* Estado del cache */}
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-sm font-medium text-gray-700">Cache Hit:</span>
            <span className={`font-medium ${metrics.cacheHit ? 'text-green-600' : 'text-orange-600'}`}>
              {metrics.cacheHit ? '✅ Sí' : '🔄 No'}
            </span>
          </div>

          {/* Fuente de datos */}
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-sm font-medium text-gray-700">Fuente:</span>
            <span className="font-medium">
              {getSourceDisplay(metrics.source)}
            </span>
          </div>

          {/* Tamaño de datos */}
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-sm font-medium text-gray-700">Tamaño:</span>
            <span className="font-medium text-blue-600">
              {formatBytes(metrics.dataSize)}
            </span>
          </div>

          {/* Última actualización */}
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-sm font-medium text-gray-700">Actualizado:</span>
            <span className="font-medium text-gray-600 text-sm">
              {metrics.lastUpdate.toLocaleTimeString()}
            </span>
          </div>
        </div>

        {/* Recomendaciones */}
        <div className="mt-4 pt-3 border-t border-gray-200">
          <div className="text-xs text-gray-600">
            {metrics.loadTime > 500 && (
              <div className="text-yellow-600 mb-1">
                ⚠️ Considera optimizar esta consulta
              </div>
            )}
            {!metrics.cacheHit && metrics.loadTime < 100 && (
              <div className="text-green-600 mb-1">
                ✅ Cache funcionando correctamente
              </div>
            )}
            <div className="text-gray-500">
              Objetivo: &lt;100ms para consultas optimizadas
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Componente simplificado para mostrar solo el tiempo de carga
 */
export const SimplePerformanceIndicator: React.FC<{
  loadTime: number;
  className?: string;
}> = ({ loadTime, className = '' }) => {
  const getColor = (time: number) => {
    if (time < 100) return 'text-green-600';
    if (time < 500) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getIcon = (time: number) => {
    if (time < 100) return '🔥';
    if (time < 500) return '✅';
    return '⚠️';
  };

  return (
    <div className={`inline-flex items-center gap-1 text-sm ${className}`}>
      <span>{getIcon(loadTime)}</span>
      <span className={`font-medium ${getColor(loadTime)}`}>
        {loadTime}ms
      </span>
    </div>
  );
};

/**
 * Componente para mostrar métricas compactas en una barra
 */
export const CompactPerformanceBar: React.FC<{
  metrics: PerformanceMetrics;
  className?: string;
}> = ({ metrics, className = '' }) => {
  return (
    <div className={`flex items-center gap-4 text-sm bg-gray-50 px-3 py-2 rounded ${className}`}>
      <SimplePerformanceIndicator loadTime={metrics.loadTime} />
      
      <div className="flex items-center gap-1">
        <span>💾</span>
        <span className={metrics.cacheHit ? 'text-green-600' : 'text-gray-500'}>
          {metrics.cacheHit ? 'Cache' : 'API'}
        </span>
      </div>
      
      <div className="flex items-center gap-1 text-gray-600">
        <span>📦</span>
        <span>{(metrics.dataSize / 1024).toFixed(1)}KB</span>
      </div>
      
      <div className="flex items-center gap-1 text-gray-600">
        <span>⏰</span>
        <span>{metrics.lastUpdate.toLocaleTimeString()}</span>
      </div>
    </div>
  );
};

export default PerformanceMonitor;
