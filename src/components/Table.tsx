import { ReactNode } from 'react';

interface TableProps<T> {
    data: T[];
    columns: {
        header: string;
        accessor: keyof T | ((item: T) => ReactNode);
        className?: string;
    }[];
    onRowClick?: (item: T) => void;
    isLoading?: boolean;
    noDataMessage?: string;
    getRowId?: (item: T) => string | number;
}

export function Table<T>({
    data,
    columns,
    onRowClick,
    isLoading = false,
    noDataMessage = 'No hay datos disponibles',
    getRowId,
}: Readonly<TableProps<T>>) {
    if (isLoading) {
        return (
            <div className="py-16 text-center glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                <div className="text-gray-600 dark:text-gray-300 font-medium">Cargando datos...</div>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="py-16 text-center glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
                <div className="text-gray-500 dark:text-gray-400 text-lg font-medium">{noDataMessage}</div>
                <div className="text-gray-400 dark:text-gray-500 text-sm mt-2">No se encontraron registros</div>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto animate-fade-in rounded-xl glass border border-white/20 dark:border-white/10">
            <table className="min-w-full">
                <thead className="bg-gradient-to-r from-white/80 to-blue-50/50 dark:from-gray-800/80 dark:to-blue-900/30 backdrop-blur-sm">
                    <tr className="border-b border-white/20 dark:border-white/10">
                        {columns.map((column) => (
                            <th
                                key={column.header}
                                className={`px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-200 uppercase tracking-wider ${column.className || ''}`}
                            >
                                {column.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="backdrop-blur-sm">
                    {data.map((item, index) => {
                        const rowKey = (getRowId?.(item)) ?? (item as any)?.id ?? (item as any)?.key ?? JSON.stringify(item);
                        return (
                        <tr
                            key={rowKey}
                            onClick={onRowClick ? () => onRowClick(item) : undefined}
                            className={`
                                transition-all duration-200 ease-in-out
                                border-b border-white/10 dark:border-white/5
                                ${index % 2 === 0 
                                    ? 'bg-white/30 dark:bg-gray-800/30' 
                                    : 'bg-white/10 dark:bg-gray-800/10'
                                }
                                ${onRowClick 
                                    ? 'cursor-pointer hover:bg-blue-50/50 dark:hover:bg-blue-900/20 hover:shadow-lg hover:-translate-y-0.5' 
                                    : ''
                                }
                            `}
                        >
                            {columns.map((column) => (
                                <td key={column.header} className="px-6 py-4 text-sm font-medium text-gray-800 dark:text-gray-100">
                                    {typeof column.accessor === 'function'
                                        ? column.accessor(item)
                                        : String(item[column.accessor] ?? '-')}
                                </td>
                            ))}
                        </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: Readonly<PaginationProps>) {
    return (
        <div className="flex items-center justify-between mt-6 p-4 glass backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-xl">
            <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    Mostrando página <span className="font-semibold text-blue-600 dark:text-blue-400">{currentPage}</span> de <span className="font-semibold text-blue-600 dark:text-blue-400">{totalPages || 1}</span>
                </p>
            </div>
            <div className="flex gap-3">
                <button 
                    className="px-4 py-2 glass backdrop-blur-sm border border-white/30 dark:border-white/20 rounded-lg 
                             text-gray-700 dark:text-gray-200 font-medium
                             hover:bg-white/50 dark:hover:bg-gray-800/50 hover:shadow-lg hover:-translate-y-0.5
                             disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0
                             transition-all duration-200 ease-in-out
                             focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    disabled={currentPage === 1}
                    onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                >
                    ← Anterior
                </button>
                <button 
                    className="px-4 py-2 glass backdrop-blur-sm border border-white/30 dark:border-white/20 rounded-lg 
                             text-gray-700 dark:text-gray-200 font-medium
                             hover:bg-white/50 dark:hover:bg-gray-800/50 hover:shadow-lg hover:-translate-y-0.5
                             disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0
                             transition-all duration-200 ease-in-out
                             focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                >
                    Siguiente →
                </button>
            </div>
        </div>
    );
}
