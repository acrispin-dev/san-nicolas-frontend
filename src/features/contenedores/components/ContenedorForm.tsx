import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, Card } from '@/components/ui';
import { CreateContenedorForm, createContenedorSchema } from '../types';
import { useContenedorCatalogos } from '../hooks/useContenedores';
import { datetimeLocalToISO, isoToDatetimeLocal } from '@/lib/helpers';

interface ContenedorFormProps {
    readonly initialData?: Partial<CreateContenedorForm>;
    readonly onSubmit: (data: CreateContenedorForm) => Promise<void>;
    readonly onCancel: () => void;
    readonly isLoading?: boolean;
    readonly mode: 'create' | 'edit';
}

export function ContenedorForm({ 
    initialData, 
    onSubmit, 
    onCancel, 
    isLoading = false, 
    mode 
}: ContenedorFormProps) {
    const { navieras, estadosOptions, isLoadingNavieras } = useContenedorCatalogos();
    
    // Convertir fechas ISO a formato datetime-local para el formulario
    const formInitialData = initialData ? {
        ...initialData,
        eta: initialData.eta ? isoToDatetimeLocal(initialData.eta) : '',
        etd: initialData.etd ? isoToDatetimeLocal(initialData.etd) : '',
    } : undefined;
    
    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
    } = useForm<CreateContenedorForm>({
        resolver: zodResolver(createContenedorSchema),
        defaultValues: formInitialData,
    });

    // Observar cambios en navieraId para auto-completar el nombre
    const watchedNavieraId = watch('navieraId');

    useEffect(() => {
        if (watchedNavieraId) {
            const selectedNaviera = navieras.find((nav: any) => nav.id === Number(watchedNavieraId));
            if (selectedNaviera) {
                setValue('naviera', selectedNaviera.nombre);
            }
        }
    }, [watchedNavieraId, navieras, setValue]);

    const handleFormSubmit = async (data: CreateContenedorForm) => {
        try {
            // Convertir fechas de datetime-local a ISO antes de enviar
            const apiData = {
                ...data,
                eta: data.eta ? datetimeLocalToISO(data.eta) : undefined,
                etd: data.etd ? datetimeLocalToISO(data.etd) : undefined,
            };
            await onSubmit(apiData);
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    };

    return (
        <Card title={mode === 'create' ? 'Nuevo Contenedor' : 'Editar Contenedor'}>
            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Código del contenedor */}
                    <div className="md:col-span-2">
                        <Input
                            label="Código del Contenedor *"
                            {...register('codigo')}
                            error={errors.codigo?.message}
                            placeholder="Ej: MSKU1234567"
                            helperText="Ingrese el código único del contenedor"
                        />
                    </div>

                    {/* Sección de Naviera - Mejorada */}
                    <div className="md:col-span-2">
                        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                Información de la Naviera
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="navieraId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Seleccionar Naviera (Opcional)
                                    </label>
                                    <select
                                        id="navieraId"
                                        {...register('navieraId', { valueAsNumber: true })}
                                        disabled={isLoadingNavieras}
                                        className="w-full rounded-xl px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <option value="">
                                            {isLoadingNavieras ? 'Cargando navieras...' : 'Seleccionar de la lista...'}
                                        </option>
                                        {navieras.map((naviera: any) => (
                                            <option key={naviera.id} value={naviera.id}>
                                                {naviera.nombre}
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Si selecciona una naviera, el nombre se completará automáticamente
                                    </p>
                                    {errors.navieraId && (
                                        <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.navieraId.message}</p>
                                    )}
                                </div>

                                <Input
                                    label="Nombre de la Naviera"
                                    {...register('naviera')}
                                    error={errors.naviera?.message}
                                    placeholder="Ej: Maersk Line"
                                    helperText="Se completa automáticamente o puede escribir un nombre personalizado"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Información del buque */}
                    <Input
                        label="Nombre del Buque"
                        {...register('buque')}
                        error={errors.buque?.message}
                        placeholder="Ej: MSC SANDRA"
                    />

                    {/* Estado */}
                    <div>
                        <label htmlFor="estado" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Estado del Contenedor
                        </label>
                        <select
                            id="estado"
                            {...register('estado')}
                            className="w-full rounded-xl px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        >
                            <option value="">Seleccionar estado...</option>
                            {estadosOptions.map((estado: any) => (
                                <option key={estado.value} value={estado.value}>
                                    {estado.label}
                                </option>
                            ))}
                        </select>
                        {errors.estado && (
                            <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.estado.message}</p>
                        )}
                    </div>

                    {/* Fechas */}
                    <Input
                        label="ETA (Fecha Estimada de Llegada)"
                        type="datetime-local"
                        {...register('eta')}
                        error={errors.eta?.message}
                        helperText="Fecha y hora estimada de llegada"
                    />

                    <Input
                        label="ETD (Fecha Estimada de Salida)"
                        type="datetime-local"
                        {...register('etd')}
                        error={errors.etd?.message}
                        helperText="Fecha y hora estimada de salida"
                    />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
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
                        loading={isLoading}
                        disabled={isLoading}
                    >
                        {mode === 'create' ? 'Crear' : 'Actualizar'}
                    </Button>
                </div>
            </form>
        </Card>
    );
}
