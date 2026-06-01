import React from 'react';
import { useGastosStats } from '../hooks/useEstadisticas';

interface GastosStatsProps {
    filters?: {
        desde?: string;
        hasta?: string;
        proveedorId?: number;
        contenedorId?: number;
        categoriaId?: number;
        moneda?: string;
    };
    className?: string;
}

export function GastosStatsWidget({ filters, className = '' }: Readonly<GastosStatsProps>) {
    const { data: stats, isLoading, error } = useGastosStats(filters);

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
                <p className="text-red-600 dark:text-red-400">Error al cargar estadísticas de gastos</p>
            </div>
        );
    }

    if (!stats) return null;

    const { resumen } = stats;

    return (
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
            {/* Total Gastos */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">$</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Gastos</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            ${resumen.totalGastos.toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>

            {/* Promedio Mensual */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">📈</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Promedio Mensual</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            ${resumen.promedioMensual.toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>

            {/* Principal Categoría */}
            <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 hover:shadow-lg transition-all duration-200">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xs">📊</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Principal Categoría</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {resumen.gastoPrincipalCategoria}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                            ${resumen.gastoPrincipalMonto.toLocaleString()}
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

export function GastosTotalesPorMoneda({ filters, className = '' }: Readonly<GastosStatsProps>) {

    const { data: stats, isLoading, error } = useGastosStats(filters);

    if (isLoading || error || !stats) return null;

    const { totalesPorMoneda } = stats;

    return (
        <div className={`glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 ${className}`}>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Gastos por Moneda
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

export function GastosPorCategoria({ filters, className = '' }: Readonly<GastosStatsProps>) {
    const { data: stats, isLoading, error } = useGastosStats(filters);

    if (isLoading || error || !stats) return null;

    const { porCategoria } = stats;
    const categorias = Object.entries(porCategoria).sort(([, a], [, b]) => b - a);

    return (
        <div className={`glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 ${className}`}>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Gastos por Categoría
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
                {categorias.map(([categoria, total]) => (
                    <div key={categoria} className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400 font-medium">
                            {categoria}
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

export function GastosPorProveedor({ filters, className = '' }: Readonly<GastosStatsProps>) {
    const { data: stats, isLoading, error } = useGastosStats(filters);

    if (isLoading || error || !stats) return null;

    const { porProveedor } = stats;
    const proveedores = Object.entries(porProveedor).sort(([, a], [, b]) => b - a);

    return (
        <div className={`glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-6 ${className}`}>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Gastos por Proveedor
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
