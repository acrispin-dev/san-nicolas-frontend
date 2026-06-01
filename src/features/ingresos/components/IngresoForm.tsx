import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input } from '@/components/ui';
import { CreateIngresoForm } from '../types';
import { useIngresoCatalogos } from '../hooks/useIngresoCatalogos';

// Schema específico para el formulario con moneda requerida
const ingresoFormSchema = z.object({
    concepto: z.string()
        .min(1, 'El concepto es requerido')
        .max(255, 'El concepto no puede exceder 255 caracteres'),
    monto: z.number()
        .positive('El monto debe ser positivo')
        .max(9999999.99, 'El monto es demasiado alto'),
    fecha: z.string()
        .min(1, 'La fecha es requerida'),
    moneda: z.string().min(1, 'La moneda es requerida'),
    categoriaId: z.number().optional(),
    contenedorId: z.number().optional(),
});

type IngresoFormData = z.infer<typeof ingresoFormSchema>;

interface IngresoFormProps {
    readonly initialData?: Partial<CreateIngresoForm & { contenedorId?: number }>; // Temporal para edición
    readonly onSubmit: (data: CreateIngresoForm) => Promise<void>;
    readonly onCancel: () => void;
    readonly isLoading?: boolean;
    readonly mode: 'create' | 'edit';
}

export function IngresoForm({ 
    initialData, 
    onSubmit, 
    onCancel, 
    isLoading = false, 
    mode 
}: IngresoFormProps) {
    const { 
        categorias, 
        contenedores, 
        monedasOptions, 
        isLoading: isLoadingCatalogos,
    } = useIngresoCatalogos();
    
    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
        reset,
        setValue,
    } = useForm<IngresoFormData>({
        resolver: zodResolver(ingresoFormSchema),
        mode: 'onChange',
        defaultValues: {
            concepto: '',
            monto: 0,
            fecha: '',
            moneda: 'PEN',
            categoriaId: undefined,
            contenedorId: undefined,
        }
    });

    const [submitError, setSubmitError] = useState<string>('');
    const [selectedCategoria, setSelectedCategoria] = useState<any>(null);
    const [initialDataLoaded, setInitialDataLoaded] = useState<boolean>(false);

    // Efecto para cargar datos iniciales - OPTIMIZADO para evitar bucles
    useEffect(() => {
        if (initialData && !initialDataLoaded) {
            // Resetear con los datos iniciales
            reset({
                concepto: initialData.concepto || '',
                monto: initialData.monto || 0,
                fecha: initialData.fecha ? initialData.fecha.split('T')[0] : '',
                moneda: initialData.moneda || 'PEN',
                categoriaId: initialData.categoriaId,
                contenedorId: initialData.contenedorId,
            });

            setInitialDataLoaded(true);
        }
    }, [initialData, reset, initialDataLoaded]);

    // Efecto separado para cargar categoría seleccionada cuando las categorías estén disponibles
    useEffect(() => {
        if (initialData?.categoriaId && categorias.length > 0 && !selectedCategoria) {
            const categoria = categorias.find(c => c.id === initialData.categoriaId);
            if (categoria) {
                setSelectedCategoria(categoria);
            }
        }
    }, [initialData?.categoriaId, categorias.length, selectedCategoria]);

    // Reset del flag cuando cambia el initialData (para permitir nueva carga)
    useEffect(() => {
        setInitialDataLoaded(false);
        setSelectedCategoria(null);
    }, [mode, initialData?.concepto, initialData?.monto]); // Solo cambios significativos

    // Manejar cambio de categoría
    const handleCategoriaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const categoriaId = e.target.value ? Number(e.target.value) : undefined;
        setValue('categoriaId', categoriaId, { shouldValidate: true });
        
        const categoria = categorias.find(c => c.id === categoriaId);
        setSelectedCategoria(categoria);
    };

    // Manejar envío del formulario
    const handleFormSubmit = async (data: IngresoFormData) => {
        try {
            setSubmitError('');

            // Convertir fecha a formato ISO si es necesario
            const fechaISO = data.fecha.includes('T') ? data.fecha : `${data.fecha}T00:00:00`;

            // 🔧 CORRECCIÓN: Convertir contenedorId a contenedorCodigo
            let contenedorCodigo: string | undefined = undefined;
            if (data.contenedorId) {
                const contenedorSeleccionado = contenedores.find(c => c.id === data.contenedorId);
                contenedorCodigo = contenedorSeleccionado?.codigo;
            }

            const formattedData: CreateIngresoForm = {
                concepto: data.concepto,
                monto: data.monto,
                fecha: fechaISO,
                moneda: data.moneda,
                categoriaId: data.categoriaId,
                contenedorCodigo, // 🔧 Enviamos código en lugar de ID
            };

            await onSubmit(formattedData);
            
        } catch (error: any) {
            console.error('❌ IngresoForm - Error al enviar:', error);
            setSubmitError(error.message || 'Error al guardar el ingreso');
        }
    };

    // Calcular fecha por defecto (hoy)
    const fechaHoy = new Date().toISOString().split('T')[0];

    return (
        <div className="space-y-6">
            {/* Header del formulario */}
            <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {mode === 'create' ? 'Nuevo Ingreso' : 'Editar Ingreso'}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {mode === 'create' 
                        ? 'Ingrese la información del nuevo ingreso' 
                        : 'Modifique la información del ingreso'
                    }
                </p>
            </div>

            {/* Mensaje de error general */}
            {submitError && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                                Error al guardar
                            </h3>
                            <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                                {submitError}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
                {/* Información básica */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Concepto */}
                    <div className="md:col-span-2">
                        <label htmlFor="concepto" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Concepto *
                        </label>
                        <Input
                            id="concepto"
                            {...register('concepto')}
                            placeholder="Ej: Venta de productos, Servicios prestados, etc."
                            error={errors.concepto?.message}
                            disabled={isLoading}
                            className="w-full"
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Describe brevemente el concepto del ingreso
                        </p>
                    </div>

                    {/* Monto */}
                    <div>
                        <label htmlFor="monto" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Monto *
                        </label>
                        <Input
                            id="monto"
                            {...register('monto', { valueAsNumber: true })}
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            error={errors.monto?.message}
                            disabled={isLoading}
                            className="w-full"
                        />
                    </div>

                    {/* Moneda */}
                    <div>
                        <label htmlFor="moneda" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Moneda
                        </label>
                        <select
                            id="moneda"
                            {...register('moneda')}
                            disabled={isLoading}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                        >
                            {monedasOptions.map(moneda => (
                                <option key={moneda.value} value={moneda.value}>
                                    {moneda.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Fecha */}
                    <div>
                        <label htmlFor="fecha" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Fecha *
                        </label>
                        <Input
                            id="fecha"
                            {...register('fecha')}
                            type="date"
                            error={errors.fecha?.message}
                            disabled={isLoading}
                            max={fechaHoy}
                            className="w-full"
                        />
                    </div>
                </div>

                {/* Clasificación */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                        Clasificación
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Categoría */}
                        <div>
                            <label htmlFor="categoriaId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Categoría
                            </label>
                            <select
                                id="categoriaId"
                                {...register('categoriaId', { valueAsNumber: true })}
                                onChange={handleCategoriaChange}
                                disabled={isLoading || isLoadingCatalogos}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                            >
                                <option value="">Seleccione una categoría</option>
                                {categorias.map(categoria => (
                                    <option key={categoria.id} value={categoria.id}>
                                        {categoria.nombre} {categoria.codigo && `(${categoria.codigo})`}
                                    </option>
                                ))}
                            </select>
                            {isLoadingCatalogos && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Cargando categorías...
                                </p>
                            )}
                            {selectedCategoria?.descripcion && (
                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                    {selectedCategoria.descripcion}
                                </p>
                            )}
                        </div>

                        {/* Contenedor */}
                        <div>
                            <label htmlFor="contenedorId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Contenedor
                            </label>
                            <select
                                id="contenedorId"
                                {...register('contenedorId', { valueAsNumber: true })}
                                disabled={isLoading || isLoadingCatalogos}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                            >
                                <option value="">Seleccione un contenedor (opcional)</option>
                                {contenedores.map(contenedor => (
                                    <option key={contenedor.id} value={contenedor.id}>
                                        {contenedor.codigo} {contenedor.naviera && `- ${contenedor.naviera}`}
                                    </option>
                                ))}
                            </select>
                            {isLoadingCatalogos && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Cargando contenedores...
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Botones de acción */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                    <div className="flex justify-end space-x-3">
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
                            variant="primary"
                            disabled={isLoading || !isValid || isLoadingCatalogos}
                            className="min-w-[120px]"
                        >
                            {isLoading ? (
                                <div className="flex items-center space-x-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    <span>Guardando...</span>
                                </div>
                            ) : (
                                <>
                                    {mode === 'create' ? 'Crear Ingreso' : 'Actualizar Ingreso'}
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default IngresoForm;
