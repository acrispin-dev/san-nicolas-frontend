import React from 'react';
import { useInventarioStats, useInventarioAlertas } from '../hooks/useEstadisticas';

interface InventarioStatsProps {
    className?: string;
}

export function InventarioAlertas({ className = '' }: Readonly<InventarioStatsProps>) {
    const { data: alertas, isLoading, error } = useInventarioAlertas();

    if (isLoading) {
        return (
            <div className={`glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 ${className}`}>
                <div className="animate-pulse">
                    <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
                    <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded"></div>
                </div>
            </div>
        );
    }

    if (error || !alertas) {
        return (
            <div className={`p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl ${className}`}>
                <p className="text-red-600 dark:text-red-400">Error al cargar alertas de inventario</p>
            </div>
        );
    }

    const totalAlertas = alertas.stockBajo + alertas.stockCritico + alertas.agotados;

    if (totalAlertas === 0) {
        return (
            <div className={`glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 ${className}`}>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">✅</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Inventario</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            Todo en orden
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 ${className}`}>
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-md">
                    <span className="text-white font-bold text-xs">⚠️</span>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Alertas de Inventario
                    </h3>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                        {totalAlertas} item{totalAlertas !== 1 ? 's' : ''} requiere{totalAlertas === 1 ? '' : 'n'} atención
                    </div>
                </div>
            </div>

            <div className="space-y-3">
                {alertas.stockCritico > 0 && (
                    <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                        <div className="flex items-center gap-2">
                            <span className="text-red-600 text-sm">🔴</span>
                            <span className="text-red-800 dark:text-red-300 font-medium">Stock Crítico</span>
                        </div>
                        <span className="text-red-800 dark:text-red-300 font-bold">
                            {alertas.stockCritico}
                        </span>
                    </div>
                )}

                {alertas.agotados > 0 && (
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/20 rounded-lg border border-gray-200 dark:border-gray-800">
                        <div className="flex items-center gap-2">
                            <span className="text-gray-600 text-sm">⚫</span>
                            <span className="text-gray-800 dark:text-gray-300 font-medium">Agotados</span>
                        </div>
                        <span className="text-gray-800 dark:text-gray-300 font-bold">
                            {alertas.agotados}
                        </span>
                    </div>
                )}

                {alertas.stockBajo > 0 && (
                    <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <div className="flex items-center gap-2">
                            <span className="text-yellow-600 text-sm">🟡</span>
                            <span className="text-yellow-800 dark:text-yellow-300 font-medium">Stock Bajo</span>
                        </div>
                        <span className="text-yellow-800 dark:text-yellow-300 font-bold">
                            {alertas.stockBajo}
                        </span>
                    </div>
                )}
            </div>

            {alertas.itemsAfectados.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">
                        Items afectados:
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">
                        {alertas.itemsAfectados.slice(0, 3).join(', ')}
                        {alertas.itemsAfectados.length > 3 && (
                            <span className="text-gray-500 dark:text-gray-400">
                                {' '}y {alertas.itemsAfectados.length - 3} más...
                            </span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export function InventarioStatsWidget({ className = '' }: Readonly<InventarioStatsProps>) {
    const { data: stats, isLoading, error } = useInventarioStats();

    if (isLoading) {
        return (
            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
                <div className="glass backdrop-blur-xl border border-white/20 rounded-2xl p-4">
                    <div className="animate-pulse">
                        <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
                        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded"></div>
                    </div>
                </div>
                <div className="glass backdrop-blur-xl border border-white/20 rounded-2xl p-4">
                    <div className="animate-pulse">
                        <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
                        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded"></div>
                    </div>
                </div>
                <div className="glass backdrop-blur-xl border border-white/20 rounded-2xl p-4">
                    <div className="animate-pulse">
                        <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
                        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded"></div>
                    </div>
                </div>
                <div className="glass backdrop-blur-xl border border-white/20 rounded-2xl p-4">
                    <div className="animate-pulse">
                        <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
                        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl ${className}`}>
                <p className="text-red-600 dark:text-red-400">Error al cargar estadísticas de inventario</p>
            </div>
        );
    }

    if (!stats) return null;

    const { resumen, alertas, movimientosRecientes } = stats;
    const totalAlertas = alertas.stockBajo + alertas.stockCritico + alertas.agotados;

    return (
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
            {/* Total Items */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">📦</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Items</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {resumen.totalItems}
                        </div>
                    </div>
                </div>
            </div>

            {/* Stock Total */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">📊</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Stock Total</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {resumen.totalStock.toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>

            {/* Alertas */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${totalAlertas > 0 ? 'from-orange-500 to-red-600' : 'from-green-500 to-emerald-600'} flex items-center justify-center shadow-md`}>
                        <span className="text-white font-bold text-xs">
                            {totalAlertas > 0 ? '⚠️' : '✅'}
                        </span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Alertas</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {totalAlertas}
                        </div>
                    </div>
                </div>
            </div>

            {/* Movimientos Recientes */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">🔄</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Movimientos</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {movimientosRecientes.RECIENTES.entradas + movimientosRecientes.RECIENTES.salidas + movimientosRecientes.RECIENTES.transferencias}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                            E:{movimientosRecientes.RECIENTES.entradas} S:{movimientosRecientes.RECIENTES.salidas} T:{movimientosRecientes.RECIENTES.transferencias}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function StockPorCamal({ className = '' }: Readonly<InventarioStatsProps>) {
    const { data: stats, isLoading, error } = useInventarioStats();

    if (isLoading || error || !stats) return null;

    const { stockPorCamal } = stats;
    const camales = Object.entries(stockPorCamal).sort(([, a], [, b]) => b - a);

    return (
        <div className={`glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 ${className}`}>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Stock por Camal
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
                {camales.map(([camal, stock]) => (
                    <div key={camal} className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400 font-medium">
                            {camal}
                        </span>
                        <span className="text-lg font-bold text-gray-900 dark:text-white">
                            {stock.toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
