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
    onRefresh: () => {
      loadTotales();
    },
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
      <div className={`totales-widget totales-widget--error ${className}`}>
        <div className="error-content">
          <span className="error-icon">⚠️</span>
          <span className="error-message">{error}</span>
          <button onClick={handleRefresh} className="retry-button">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`totales-widget ${className}`}>
      <div className="totales-widget__header">
        <h3 className="totales-widget__title">
          💰 Totales por Moneda
        </h3>
        <div className="totales-widget__controls">
          {autoRefresh && (
            <span className="auto-refresh-indicator">
              🔄 Auto-refresh
            </span>
          )}
          <button 
            onClick={handleRefresh}
            className="refresh-button"
            disabled={loading}
          >
            {loading ? '⏳' : '🔄'}
          </button>
        </div>
      </div>

      <div className="totales-widget__content">
        {loading && Object.keys(totales).length === 0 ? (
          // Skeleton loader para primera carga
          <div className="skeleton-loader">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton-item">
                <div className="skeleton-currency"></div>
                <div className="skeleton-amount"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="totales-grid">
            {Object.entries(totales).map(([moneda, total]) => (
              <div
                key={moneda}
                className={`total-item ${loading ? 'total-item--loading' : ''}`}
              >
                <div className="total-item__currency">
                  <span className="currency-icon">
                    {getCurrencyIcon(moneda)}
                  </span>
                  <span className="currency-code">{moneda}</span>
                </div>
                <div className={`total-item__amount ${getCurrencyColor(moneda)}`}>
                  {formatCurrency(total, moneda)}
                </div>
              </div>
            ))}
          </div>
        )}

        {Object.keys(totales).length === 0 && !loading && (
          <div className="empty-state">
            <span className="empty-icon">📊</span>
            <span className="empty-message">No hay datos disponibles</span>
          </div>
        )}
      </div>

      {lastUpdate && (
        <div className="totales-widget__footer">
          <span className="last-update">
            ⏰ Actualizado: {lastUpdate.toLocaleTimeString()}
          </span>
        </div>
      )}
    </div>
  );
};

export default TotalesWidget;
