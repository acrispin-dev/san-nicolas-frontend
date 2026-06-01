import React, { useState, useEffect, useCallback } from 'react';
import { estadisticasService, type TotalesMonedaParams } from '../../lib/services/estadisticasService';
import { useAutoRefresh } from '../../lib/hooks/useAutoRefresh';

interface TotalesWidgetProps {
  filtros?: TotalesMonedaParams;
  autoRefresh?: boolean;
  refreshInterval?: number;
  className?: string;
}

/**
 * Widget ultra-optimizado para mostrar totales por moneda
 * - Usa endpoint optimizado del backend (< 50ms)
 * - Cache inteligente de 30 segundos
 * - Auto-refresh opcional
 * - Skeleton loading
 */
const TotalesWidget: React.FC<TotalesWidgetProps> = ({
  filtros = {},
  autoRefresh = false,
  refreshInterval = 30000, // 30 segundos por defecto
  className = ''
}) => {
  const [totales, setTotales] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const loadTotales = useCallback(async () => {
    try {
      setError(null);
      const startTime = Date.now();
      
      const data = await estadisticasService.getTotalesGastosPorMoneda(filtros);
      
      const loadTime = Date.now() - startTime;
      console.log(`⚡ Totales cargados en ${loadTime}ms`);
      
      setTotales(data);
      setLastUpdate(new Date());
    } catch (err) {
      console.error('Error cargando totales:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  // Auto-refresh inteligente
  useAutoRefresh({
    interval: refreshInterval,
    enabled: autoRefresh,
    onRefresh: loadTotales,
    dependencies: [filtros], // Resetea timer cuando cambian filtros
    pauseOnBlur: true // Pausa cuando la pestaña no está visible
  });

  // Carga inicial
  useEffect(() => {
    loadTotales();
  }, [loadTotales]);

  const handleRefresh = () => {
    setLoading(true);
    estadisticasService.invalidateCache('totales-gastos');
    loadTotales();
  };

  const formatCurrency = (amount: number, currency: string): string => {
    const locale = currency === 'PEN' ? 'es-PE' : 'en-US';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const getCurrencyColor = (currency: string): string => {
    const colors: Record<string, string> = {
      'PEN': 'text-blue-600 dark:text-blue-400',
      'USD': 'text-green-600 dark:text-green-400',
      'EUR': 'text-purple-600 dark:text-purple-400'
    };
    return colors[currency] || 'text-gray-600';
  };

  const getCurrencyIcon = (currency: string): string => {
    const icons: Record<string, string> = {
      'PEN': '🇵🇪',
      'USD': '🇺🇸',
      'EUR': '🇪🇺'
    };
    return icons[currency] || '💱';
  };

  if (error) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center gap-3 text-red-700">
          <span className="text-lg">⚠️</span>
          <span>{error}</span>
          <button 
            onClick={handleRefresh}
            className="ml-auto bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white border rounded-lg p-5 shadow-sm ${className}`}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          💰 Totales por Moneda
        </h3>
        <div className="flex items-center gap-2">
          {autoRefresh && (
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
              🔄 Auto-refresh
            </span>
          )}
          <button 
            onClick={handleRefresh}
            className="p-1 border rounded hover:bg-gray-50 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? '⏳' : '🔄'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {loading && Object.keys(totales).length === 0 ? (
          // Skeleton loader para primera carga
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded animate-pulse">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-5 bg-gray-300 rounded"></div>
                  <div className="w-10 h-4 bg-gray-300 rounded"></div>
                </div>
                <div className="w-24 h-5 bg-gray-300 rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(totales).map(([moneda, total]) => (
              <div
                key={moneda}
                className={`flex justify-between items-center p-3 bg-gray-50 rounded border transition-opacity ${
                  loading ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">
                    {getCurrencyIcon(moneda)}
                  </span>
                  <span className="font-medium text-gray-700">{moneda}</span>
                </div>
                <div className={`font-bold text-lg ${getCurrencyColor(moneda)}`}>
                  {formatCurrency(total, moneda)}
                </div>
              </div>
            ))}
          </div>
        )}

        {Object.keys(totales).length === 0 && !loading && (
          <div className="text-center py-6 text-gray-500">
            <span className="text-2xl block mb-2">📊</span>
            <span>No hay datos disponibles</span>
          </div>
        )}
      </div>

      {lastUpdate && (
        <div className="mt-3 pt-3 border-t text-xs text-gray-500">
          ⏰ Actualizado: {lastUpdate.toLocaleTimeString()}
        </div>
      )}
    </div>
  );
};

export default TotalesWidget;
