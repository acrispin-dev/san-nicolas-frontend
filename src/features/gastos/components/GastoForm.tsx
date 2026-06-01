import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input } from '@/components/ui';
import { CreateGastoForm, createGastoSchema, GastoMovimientoDto } from '../types';
import { useGastoCatalogos } from '../hooks/useGastos';
import { datetimeLocalToISO } from '@/lib/helpers';

// Tipo específico para el formulario
type GastoFormData = {
    descripcion: string;
    monto: number;
    fecha: string;
    moneda: string;
    categoriaId?: number;
    contenedorId?: number;
    proveedorId?: number;
    movimientos: GastoMovimientoDto[];
};

interface GastoFormProps {
    readonly initialData?: Partial<CreateGastoForm>;
    readonly onSubmit: (data: CreateGastoForm) => Promise<void>;
    readonly onCancel: () => void;
    readonly isLoading?: boolean;
    readonly mode: 'create' | 'edit';
}

export function GastoForm({ 
    initialData, 
    onSubmit, 
    onCancel, 
    isLoading = false, 
    mode 
}: GastoFormProps) {
    const { 
        categorias, 
        proveedores, 
        contenedores, 
        items, 
        camales, 
        monedasOptions, 
        isLoading: isLoadingCatalogos,
        isLoadingProveedores,
        errorProveedores 
    } = useGastoCatalogos();
    const [showMovimientos, setShowMovimientos] = useState(false);
    const [selectedCategoria, setSelectedCategoria] = useState<any>(null);
    
    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
        control,
    } = useForm<GastoFormData>({
        defaultValues: {
            fecha: new Date().toISOString().split('T')[0],
            moneda: 'USD',
            movimientos: [],
            ...initialData,
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'movimientos',
    });

    const watchedCategoriaId = watch('categoriaId');
    const watchedProveedorId = watch('proveedorId');
    const watchedMoneda = watch('moneda');
    const watchedMonto = watch('monto');

    // Efecto para detectar categoría PAGO_PROVEEDOR
    useEffect(() => {
        const categoria = categorias.find(c => c.id === watchedCategoriaId);
        setSelectedCategoria(categoria);
    }, [watchedCategoriaId, categorias]);

    const handleFormSubmit = async (data: GastoFormData) => {
        try {
            // Validación manual básica
            if (!data.descripcion || data.descripcion.trim() === '') {
                console.error('Descripción es requerida');
                return;
            }
            if (!data.monto || data.monto <= 0) {
                console.error('Monto debe ser positivo');
                return;
            }
            if (!data.fecha) {
                console.error('Fecha es requerida');
                return;
            }

            // 🔧 CONVERTIR contenedorId a contenedorCodigo
            let contenedorCodigo: string | undefined = undefined;
            if (data.contenedorId) {
                const contenedor = contenedores.find(c => c.id === data.contenedorId);
                contenedorCodigo = contenedor?.codigo;
                console.log('🔄 Conversión contenedor:', {
                    contenedorId: data.contenedorId,
                    contenedorEncontrado: contenedor,
                    contenedorCodigo: contenedorCodigo
                });
            }

            const submitData: CreateGastoForm = {
                descripcion: data.descripcion,
                monto: data.monto,
                fecha: datetimeLocalToISO(data.fecha),
                moneda: data.moneda,
                categoriaId: data.categoriaId,
                proveedorId: data.proveedorId,
                contenedorCodigo: contenedorCodigo, // ✅ Usar contenedorCodigo en lugar de contenedorId
                movimientos: showMovimientos ? data.movimientos : [],
            };
            
            // 🔍 LOG PARA DEBUG - Ver qué datos se están enviando
            console.log('🚀 GastoForm - Datos a enviar:', {
                original: data,
                processed: submitData,
                contenedorId: data.contenedorId,
                contenedorCodigo: contenedorCodigo,
                contenedorIdType: typeof data.contenedorId
            });
            
            await onSubmit(submitData);
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    };

    const addMovimiento = () => {
        append({
            itemId: 0,
            cantidad: 0,
            camalId: 0,
        });
    };

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: currency,
        }).format(amount);
    };

    // Verificar si se generará un pago automático
    const willGeneratePayment = selectedCategoria?.codigo === 'PAGO_PROVEEDOR' && 
                                watchedProveedorId && 
                                (watchedMoneda === 'PEN' || watchedMoneda === 'USD');

    // Mostrar loading si los catálogos aún se están cargando
    if (isLoadingCatalogos) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                    <div className="text-gray-600 dark:text-gray-300 font-medium">Cargando opciones...</div>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Información básica */}
            <div className="glass backdrop-blur-sm border border-white/20 dark:border-white/10 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Información del Gasto
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Fecha *"
                        type="date"
                        {...register('fecha')}
                        error={errors.fecha?.message}
                        className="glass backdrop-blur-sm border border-white/30 dark:border-white/20"
                    />

                    <div>
                        <label htmlFor="categoriaId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Categoría *
                        </label>
                        <select
                            id="categoriaId"
                            {...register('categoriaId', { valueAsNumber: true })}
                            className="glass backdrop-blur-sm border border-white/30 dark:border-white/20 rounded-lg px-4 py-3 w-full 
                                     text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent
                                     transition-all duration-200"
                        >
                            <option value="">Seleccionar categoría</option>
                            {categorias.map((categoria) => (
                                <option key={categoria.id} value={categoria.id}>
                                    {categoria.nombre}
                                </option>
                            ))}
                        </select>
                        {errors.categoriaId && (
                            <p className="text-sm text-red-500 dark:text-red-400 mt-1">{errors.categoriaId.message}</p>
                        )}
                    </div>

                    <div className="md:col-span-2">
                        <Input
                            label="Descripción *"
                            {...register('descripcion')}
                            error={errors.descripcion?.message}
                            placeholder="Ej: Flete terrestre desde puerto a almacén"
                            className="glass backdrop-blur-sm border border-white/30 dark:border-white/20"
                            maxLength={512}
                        />
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Máximo 512 caracteres
                        </div>
                    </div>

                    <div>
                        <Input
                            label="Monto *"
                            type="number"
                            step="0.01"
                            {...register('monto', { valueAsNumber: true })}
                            error={errors.monto?.message}
                            placeholder="0.00"
                            className="glass backdrop-blur-sm border border-white/30 dark:border-white/20"
                        />
                        {Boolean(watchedMonto && watchedMoneda) && (
                            <p className="text-sm text-blue-600 dark:text-blue-400 mt-1 font-medium">
                                {formatCurrency(watchedMonto, watchedMoneda)}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="moneda" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Moneda *
                        </label>
                        <select
                            id="moneda"
                            {...register('moneda')}
                            className="glass backdrop-blur-sm border border-white/30 dark:border-white/20 rounded-lg px-4 py-3 w-full 
                                     text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent
                                     transition-all duration-200"
                        >
                            {monedasOptions.map((moneda) => (
                                <option key={moneda.value} value={moneda.value}>
                                    {moneda.label}
                                </option>
                            ))}
                        </select>
                        {errors.moneda && (
                            <p className="text-sm text-red-500 dark:text-red-400 mt-1">{errors.moneda.message}</p>
                        )}
                    </div>
                </div>

                {/* Advertencia para PAGO_PROVEEDOR */}
                {selectedCategoria?.codigo === 'PAGO_PROVEEDOR' && (
                    <div className={`mt-4 p-4 rounded-lg border ${
                        willGeneratePayment 
                            ? 'bg-blue-50/50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' 
                            : 'bg-yellow-50/50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                    }`}>
                        <div className="flex items-start">
                            <svg className={`w-5 h-5 mr-2 mt-0.5 ${
                                willGeneratePayment ? 'text-blue-500' : 'text-yellow-500'
                            }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                                <h4 className={`font-medium ${
                                    willGeneratePayment ? 'text-blue-800 dark:text-blue-200' : 'text-yellow-800 dark:text-yellow-200'
                                }`}>
                                    Pago a Proveedor
                                </h4>
                                <p className={`text-sm mt-1 ${
                                    willGeneratePayment ? 'text-blue-600 dark:text-blue-300' : 'text-yellow-600 dark:text-yellow-300'
                                }`}>
                                    {willGeneratePayment 
                                        ? '✓ Se generará automáticamente un Pago a Proveedor con estado PENDIENTE'
                                        : '⚠ Para generar el pago automático, debe seleccionar un proveedor y usar moneda PEN o USD'
                                    }
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Información opcional */}
            <div className="glass backdrop-blur-sm border border-white/20 dark:border-white/10 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m2 0h3M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    Información Adicional
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="proveedorId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Proveedor
                            {isLoadingProveedores && (
                                <span className="ml-2 text-xs text-blue-500">Cargando...</span>
                            )}
                            {errorProveedores && (
                                <span className="ml-2 text-xs text-amber-500">⚠️ Error cargando proveedores</span>
                            )}
                        </label>
                        <select
                            id="proveedorId"
                            {...register('proveedorId', { 
                                setValueAs: (value) => value === '' ? undefined : Number(value)
                            })}
                            disabled={isLoadingProveedores}
                            className="glass backdrop-blur-sm border border-white/30 dark:border-white/20 rounded-lg px-4 py-3 w-full 
                                     text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent
                                     transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <option value="">Sin proveedor específico</option>
                            {proveedores.map((proveedor) => (
                                <option key={proveedor.id} value={proveedor.id}>
                                    {proveedor.nombre}
                                </option>
                            ))}
                            {errorProveedores && proveedores.length === 0 && (
                                <option value="" disabled>Error cargando proveedores - puedes continuar sin proveedor</option>
                            )}
                        </select>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Opcional - Déjalo vacío para gastos sin proveedor
                            {errorProveedores && (
                                <span className="text-amber-600 dark:text-amber-400 block mt-1">
                                    ⚠️ Los proveedores no pudieron cargarse, pero puedes continuar sin seleccionar uno
                                </span>
                            )}
                        </div>
                    </div>

                    <div>
                        <label htmlFor="contenedorId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Contenedor
                        </label>
                        <select
                            id="contenedorId"
                            {...register('contenedorId', { 
                                setValueAs: (value) => value === '' ? undefined : Number(value)
                            })}
                            className="glass backdrop-blur-sm border border-white/30 dark:border-white/20 rounded-lg px-4 py-3 w-full 
                                     text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent
                                     transition-all duration-200"
                        >
                            <option value="">Sin contenedor específico</option>
                            {contenedores.map((contenedor) => (
                                <option key={contenedor.id} value={contenedor.id}>
                                    {contenedor.codigo}
                                </option>
                            ))}
                        </select>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Opcional - Asociar gasto a un contenedor específico
                        </div>
                    </div>
                </div>
            </div>

            {/* Sección de movimientos de inventario (opcional y colapsable) */}
            <div className="glass backdrop-blur-sm border border-white/20 dark:border-white/10 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        Movimientos de Inventario
                        <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">(Opcional)</span>
                    </h3>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowMovimientos(!showMovimientos)}
                    >
                        {showMovimientos ? 'Ocultar' : 'Mostrar'}
                    </Button>
                </div>

                {showMovimientos && (
                    <div className="space-y-4">
                        <div className="bg-blue-50/30 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200/30 dark:border-blue-800/30">
                            <p className="text-sm text-blue-700 dark:text-blue-300">
                                <strong>Opcional:</strong> Si el gasto afecta el inventario, puedes registrar los movimientos aquí. 
                                Si no agregas movimientos, el gasto se registrará sin afectar el inventario.
                            </p>
                        </div>

                        {fields.map((field, index) => (
                            <div key={field.id} className="glass backdrop-blur-sm border border-white/20 dark:border-white/10 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="font-medium text-gray-700 dark:text-gray-300">
                                        Movimiento {index + 1}
                                    </h4>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => remove(index)}
                                        className="text-red-600 hover:text-red-700"
                                    >
                                        Eliminar
                                    </Button>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div>
                                        <label htmlFor={`movimiento-item-${index}`} className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Ítem *
                                        </label>
                                        <select
                                            id={`movimiento-item-${index}`}
                                            {...register(`movimientos.${index}.itemId` as const, { valueAsNumber: true })}
                                            className="glass backdrop-blur-sm border border-white/30 dark:border-white/20 rounded-lg px-3 py-2 w-full text-sm
                                                     text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                        >
                                            <option value="">Seleccionar ítem</option>
                                            {items.map((item) => (
                                                <option key={item.id} value={item.id}>
                                                    {item.nombre} ({item.codigo})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    
                                    <div>
                                        <label htmlFor={`movimiento-cantidad-${index}`} className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Cantidad *
                                        </label>
                                        <input
                                            id={`movimiento-cantidad-${index}`}
                                            type="number"
                                            step="0.01"
                                            {...register(`movimientos.${index}.cantidad` as const, { valueAsNumber: true })}
                                            className="glass backdrop-blur-sm border border-white/30 dark:border-white/20 rounded-lg px-3 py-2 w-full text-sm
                                                     text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label htmlFor={`movimiento-camal-${index}`} className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            Camal *
                                        </label>
                                        <select
                                            id={`movimiento-camal-${index}`}
                                            {...register(`movimientos.${index}.camalId` as const, { valueAsNumber: true })}
                                            className="glass backdrop-blur-sm border border-white/30 dark:border-white/20 rounded-lg px-3 py-2 w-full text-sm
                                                     text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                        >
                                            <option value="">Seleccionar camal</option>
                                            {camales.map((camal: any) => (
                                                <option key={camal.id} value={camal.id}>
                                                    {camal.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <Button
                            type="button"
                            variant="outline"
                            onClick={addMovimiento}
                            className="w-full"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Agregar Movimiento
                        </Button>

                        {errors.movimientos && (
                            <p className="text-sm text-red-500 dark:text-red-400">{errors.movimientos.message}</p>
                        )}
                    </div>
                )}
            </div>

            {/* Botones de acción */}
            <div className="flex justify-end space-x-4 pt-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={isLoading}
                >
                    Cancelar
                </Button>
                <Button
                    type="submit"
                    variant="gradient"
                    loading={isLoading}
                    disabled={isLoading}
                    className="shadow-lg hover:shadow-xl transition-shadow"
                >
                    {mode === 'create' ? 'Registrar Gasto' : 'Actualizar Gasto'}
                </Button>
            </div>
        </form>
    );
}
