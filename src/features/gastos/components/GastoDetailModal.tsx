import React from 'react';
import { Modal, Button, Alert } from '../../../components/ui';
import { useGastoDetail, useGastoCatalogosOptimized, GastoBasico } from '../hooks/useGastosOptimized';
import { useProveedor } from '@/features/proveedores/hooks/useProveedores';

interface GastoDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    gastoId: number | null;
    gastoBasico?: GastoBasico; // Datos básicos ya disponibles
}

export const GastoDetailModal: React.FC<GastoDetailModalProps> = ({
    isOpen,
    onClose,
    gastoId,
    gastoBasico
}) => {
    // Solo obtener detalles completos si el modal está abierto
    const { data: gastoCompleto, isLoading, error } = useGastoDetail(gastoId, isOpen);
    const { categorias, contenedores } = useGastoCatalogosOptimized();
    // Hook para proveedor individual (solo si hay proveedorId)
    const { data: proveedor } = useProveedor(gastoCompleto?.proveedorId !== undefined ? gastoCompleto.proveedorId : 0);

    // Mostrar datos básicos mientras se cargan los completos
    const gasto = gastoCompleto || gastoBasico;

    if (!gasto) {
        return null;
    }

    const formatMonto = (monto: number) => {
        return monto.toLocaleString('es-ES', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    const formatFecha = (fecha: string) => {
        return new Date(fecha).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getCategoria = () => {
        if (!gastoCompleto) return '-';
        // Verificar si viene como objeto o como ID
        if (gastoCompleto.categoria && typeof gastoCompleto.categoria === 'object') {
            return (gastoCompleto.categoria as any).nombre || (gastoCompleto.categoria as any).codigo || '-';
        }
        if (gastoCompleto.categoriaId) {
            const categoria = categorias.find(cat => cat.id === gastoCompleto.categoriaId);
            return categoria?.nombre || `ID: ${gastoCompleto.categoriaId}`;
        }
        return '-';
    };

    const getNombreProveedor = () => {
        if (!gastoCompleto) return '-';
        // Si viene como objeto completo en la propiedad 'proveedor'
        const proveedorObj = (gastoCompleto as any).proveedor;
        if (proveedorObj && typeof proveedorObj === 'object') {
            return proveedorObj.nombre || proveedorObj.codigo || '-';
        }
        // Si viene como objeto en proveedorId (caso legacy)
        if (gastoCompleto.proveedorId && typeof gastoCompleto.proveedorId === 'object') {
            return (gastoCompleto.proveedorId as any).nombre || (gastoCompleto.proveedorId as any).codigo || '-';
        }
        // Si viene solo el ID
        if (gastoCompleto.proveedorId) {
            return proveedor?.nombre || `ID: ${gastoCompleto.proveedorId}`;
        }
        return '-';
    };
    
    const getContenedor = () => {
        if (!gastoCompleto) return '-';
        // Verificar si viene como objeto o como ID
        if (gastoCompleto.contenedor && typeof gastoCompleto.contenedor === 'object') {
            return (gastoCompleto.contenedor as any).codigo || (gastoCompleto.contenedor as any).nombre || '-';
        }
        if (gastoCompleto.contenedorId) {
            const contenedor = contenedores.find(cont => cont.id === gastoCompleto.contenedorId);
            return contenedor?.codigo || `ID: ${gastoCompleto.contenedorId}`;
        }
        return '-';
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="lg"
        >
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Detalles del Gasto
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {gastoBasico ? 'Información detallada' : 'Cargando detalles...'}
                        </p>
                    </div>
                    {isLoading && (
                        <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                            <span className="text-sm">Cargando...</span>
                        </div>
                    )}
                </div>

                {/* Error state */}
                {error && (
                    <Alert type="error" title="Error">
                        Error al cargar los detalles del gasto
                    </Alert>
                )}

                {/* Content */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Información básica */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
                            Información Básica
                        </h3>
                        
                        <div className="space-y-3">
                            <div>
                                <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Descripción
                                </span>
                                <p className="mt-1 text-sm text-gray-900 dark:text-white font-medium">
                                    {gasto.descripcion || '-'}
                                </p>
                            </div>

                            <div>
                                <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Monto
                                </span>
                                <p className="mt-1 text-lg font-bold text-green-600 dark:text-green-400">
                                    {formatMonto(gasto.monto)}
                                </p>
                            </div>

                            <div>
                                <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Fecha
                                </span>
                                <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                    {formatFecha(gasto.fecha)}
                                </p>
                            </div>

                            {gastoCompleto?.moneda && (
                                <div>
                                    <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Moneda
                                    </span>
                                    <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                        {gastoCompleto.moneda}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Relaciones y metadatos */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
                            Clasificación
                        </h3>
                        
                        <div className="space-y-3">
                            <div>
                                <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Categoría
                                </span>
                                <div className="mt-1 text-sm text-gray-900 dark:text-white">
                                    {isLoading ? (
                                        <span className="inline-flex items-center">
                                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-2"></div>
                                            Cargando...
                                        </span>
                                    ) : (
                                        getCategoria()
                                    )}
                                </div>
                            </div>

                            <div>
                                <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Proveedor
                                </span>
                                <div className="mt-1 text-sm text-gray-900 dark:text-white">
                                    {isLoading ? (
                                        <span className="inline-flex items-center">
                                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-2"></div>
                                            Cargando...
                                        </span>
                                    ) : (
                                        getNombreProveedor()
                                    )}
                                </div>
                            </div>

                            <div>
                                <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Contenedor
                                </span>
                                <div className="mt-1 text-sm text-gray-900 dark:text-white">
                                    {isLoading ? (
                                        <span className="inline-flex items-center">
                                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-2"></div>
                                            Cargando...
                                        </span>
                                    ) : (
                                        getContenedor()
                                    )}
                                </div>
                            </div>

                            {/* Metadatos (solo si tenemos datos completos) */}
                            {gastoCompleto && (
                                <>
                                    {gastoCompleto.createdAt && (
                                        <div>
                                            <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Fecha de Creación
                                            </span>
                                            <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                                                {new Date(gastoCompleto.createdAt).toLocaleString('es-ES')}
                                            </p>
                                        </div>
                                    )}

                                    {gastoCompleto.updatedAt && (
                                        <div>
                                            <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Última Modificación
                                            </span>
                                            <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                                                {new Date(gastoCompleto.updatedAt).toLocaleString('es-ES')}
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <Button
                        variant="outline"
                        onClick={onClose}
                    >
                        Cerrar
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default GastoDetailModal;
