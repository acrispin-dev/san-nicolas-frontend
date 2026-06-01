import React from 'react';
import { Modal, Button, Alert } from '../../../components/ui';
import { useIngresoDetail, useIngresoCatalogosOptimized, IngresoBasico } from '../hooks/useIngresoDetail';

interface IngresoDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    ingresoId: number | null;
    ingresoBasico?: IngresoBasico; // Datos básicos ya disponibles
}

export const IngresoDetailModal: React.FC<IngresoDetailModalProps> = ({
    isOpen,
    onClose,
    ingresoId,
    ingresoBasico
}) => {
    // Solo obtener detalles completos si el modal está abierto
    const { data: ingresoCompleto, isLoading, error } = useIngresoDetail(ingresoId, isOpen);
    const { categorias, contenedores } = useIngresoCatalogosOptimized();

    // Mostrar datos básicos mientras se cargan los completos
    const ingreso = ingresoCompleto || ingresoBasico;

    if (!ingreso) {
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
        if (!ingresoCompleto) return '-';
        // Verificar si viene como objeto o como ID
        if (ingresoCompleto.categoria && typeof ingresoCompleto.categoria === 'object') {
            return ingresoCompleto.categoria.nombre || ingresoCompleto.categoria.codigo || '-';
        }
        if (ingresoCompleto.categoriaId) {
            const categoria = categorias.find(cat => cat.id === ingresoCompleto.categoriaId);
            return categoria?.nombre || `ID: ${ingresoCompleto.categoriaId}`;
        }
        return '-';
    };

    const getContenedor = () => {
        if (!ingresoCompleto) return '-';
        // Verificar si viene como objeto o como ID
        if (ingresoCompleto.contenedor && typeof ingresoCompleto.contenedor === 'object') {
            return ingresoCompleto.contenedor.codigo || '-';
        }
        if (ingresoCompleto.contenedorId) {
            const contenedor = contenedores.find(cont => cont.id === ingresoCompleto.contenedorId);
            return contenedor?.codigo || `ID: ${ingresoCompleto.contenedorId}`;
        }
        return '-';
    };

    const getCreatedBy = () => {
        if (!ingresoCompleto) return '-';
        if (ingresoCompleto.createdBy && typeof ingresoCompleto.createdBy === 'object') {
            return ingresoCompleto.createdBy.name || ingresoCompleto.createdBy.email || '-';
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
                            Detalles del Ingreso
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {ingresoBasico ? 'Información detallada' : 'Cargando detalles...'}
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
                        Error al cargar los detalles del ingreso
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
                                    Concepto
                                </span>
                                <p className="mt-1 text-sm text-gray-900 dark:text-white font-medium">
                                    {ingreso.concepto || '-'}
                                </p>
                            </div>

                            <div>
                                <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Monto
                                </span>
                                <p className="mt-1 text-lg font-bold text-green-600 dark:text-green-400">
                                    {formatMonto(ingreso.monto)}
                                </p>
                            </div>

                            <div>
                                <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                    Fecha
                                </span>
                                <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                    {formatFecha(ingreso.fecha)}
                                </p>
                            </div>

                            {ingresoCompleto?.moneda && (
                                <div>
                                    <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Moneda
                                    </span>
                                    <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                        {ingresoCompleto.moneda}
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

                            {/* Información adicional específica de ingresos */}
                            {ingresoCompleto?.contenedor && (
                                <>
                                    <div>
                                        <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Naviera
                                        </span>
                                        <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                            {ingresoCompleto.contenedor.naviera || '-'}
                                        </p>
                                    </div>

                                    <div>
                                        <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Buque
                                        </span>
                                        <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                            {ingresoCompleto.contenedor.buque || '-'}
                                        </p>
                                    </div>

                                    <div>
                                        <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Estado del Contenedor
                                        </span>
                                        <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                            {ingresoCompleto.contenedor.estado || '-'}
                                        </p>
                                    </div>
                                </>
                            )}

                            {/* Metadatos (solo si tenemos datos completos) */}
                            {ingresoCompleto && (
                                <>
                                    <div>
                                        <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Creado por
                                        </span>
                                        <p className="mt-1 text-sm text-gray-900 dark:text-white">
                                            {getCreatedBy()}
                                        </p>
                                    </div>

                                    {ingresoCompleto.createdAt && (
                                        <div>
                                            <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Fecha de Creación
                                            </span>
                                            <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                                                {new Date(ingresoCompleto.createdAt).toLocaleString('es-ES')}
                                            </p>
                                        </div>
                                    )}

                                    {ingresoCompleto.updatedAt && (
                                        <div>
                                            <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Última Modificación
                                            </span>
                                            <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                                                {new Date(ingresoCompleto.updatedAt).toLocaleString('es-ES')}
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

export default IngresoDetailModal;