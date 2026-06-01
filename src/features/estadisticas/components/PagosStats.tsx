import React from 'react';
import { usePagosStats } from '../hooks/useEstadisticas';

interface PagosStatsProps {
    filters?: {
        desde?: string;
        hasta?: string;
        proveedorId?: number;
        contenedorId?: number;
        moneda?: string;
    };
    className?: string;
}

export function PagosStatsWidget({ filters, className = '' }: Readonly<PagosStatsProps>) {
    const { data: stats, isLoading, error } = usePagosStats(filters);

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
                <p className="text-red-600 dark:text-red-400">Error al cargar estadísticas de pagos</p>
            </div>
        );
    }

    if (!stats) return null;

    const { resumen } = stats;

    return (
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
            {/* Total Pendiente */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">⏳</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Pendientes</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {resumen.cantidadPendiente}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                            ${resumen.totalPendiente.toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>

            {/* Total Pagado */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">✓</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Pagados</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {resumen.cantidadPagado}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                            ${resumen.totalPagado.toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>

            {/* Principal Proveedor */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">🏢</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Top Proveedor</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {resumen.proveedorConMasPagos}
                        </div>
                    </div>
                </div>
            </div>

            {/* Total Registros */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">#</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Registros</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {resumen.totalRegistros}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function PagosPorEstado({ filters, className = '' }: Readonly<PagosStatsProps>) {
    const { data: stats, isLoading, error } = usePagosStats(filters);

    if (isLoading || error || !stats) return null;

    const { porEstado } = stats;

    const getEstadoIcon = (estado: string) => {
        switch (estado) {
            case 'PENDIENTE':
                return '⏳';
            case 'PAGADO':
                return '✅';
            case 'CANCELADO':
                return '❌';
            default:
                return '📄';
        }
    };

    const getEstadoColor = (estado: string) => {
        switch (estado) {
            case 'PENDIENTE':
                return 'from-orange-500 to-red-600';
            case 'PAGADO':
                return 'from-green-500 to-emerald-600';
            case 'CANCELADO':
                return 'from-gray-500 to-gray-600';
            default:
                return 'from-blue-500 to-blue-600';
        }
    };

    return (
        <div className={`glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 ${className}`}>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Pagos por Estado
            </h3>
            <div className="space-y-4">
                {Object.entries(porEstado).map(([estado, data]) => (
                    <div key={estado} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getEstadoColor(estado)} flex items-center justify-center shadow-md`}>
                                <span className="text-white text-xs">{getEstadoIcon(estado)}</span>
                            </div>
                            <div>
                                <span className="text-gray-900 dark:text-white font-medium">
                                    {estado}
                                </span>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                    {data.cantidad} registros
                                </div>
                            </div>
                        </div>
                        <span className="text-lg font-bold text-gray-900 dark:text-white">
                            ${data.montoTotal.toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function PagosPorProveedor({ filters, className = '' }: Readonly<PagosStatsProps>) {
    const { data: stats, isLoading, error } = usePagosStats(filters);

    if (isLoading || error || !stats) return null;

    const { porProveedor } = stats;
    const proveedores = Object.entries(porProveedor).sort(([, a], [, b]) => b - a);

    return (
        <div className={`glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 ${className}`}>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Pagos por Proveedor
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
                {proveedores.map(([proveedor, total]) => (
                    <div key={proveedor} className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400 font-medium">
                            {proveedor}
                        </span>
                        <span className="text-lg font-bold text-gray-900 dark:text-white">
                            ${total.toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function PagosTotalesPorMoneda({ filters, className = '' }: Readonly<PagosStatsProps>) {
    const { data: stats, isLoading, error } = usePagosStats(filters);

    if (isLoading || error || !stats) return null;

    const { totalesPorMoneda } = stats;

    return (
        <div className={`glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 ${className}`}>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Pagos por Moneda
            </h3>
            <div className="space-y-3">
                {Object.entries(totalesPorMoneda).map(([moneda, total]) => (
                    <div key={moneda} className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400 font-medium">
                            {moneda}
                        </span>
                        <span className="text-lg font-bold text-gray-900 dark:text-white">
                            {moneda} {total.toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
