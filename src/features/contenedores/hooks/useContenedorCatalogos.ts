import { useQuery } from '@tanstack/react-query';
import { navieraService } from '../../../lib/services/navieraService';
import { contenedorService } from '../../../lib/services/contenedorService';

export const useContenedorCatalogos = () => {
    // Obtener navieras para el selector (optimizado)
    const { data: navieras, isLoading: loadingNavieras } = useQuery({
        queryKey: ['navieras'],
        queryFn: () => navieraService.list({ page: 1, pageSize: 100 }),
        staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
        refetchOnWindowFocus: false,
        refetchInterval: false,
    });

    // Estados predefinidos según la validación del backend
    const estados = [
        { value: 'PROGRAMADO', label: 'Programado' },
        { value: 'EN PROCESO', label: 'En Proceso' },
        { value: 'EN_TRANSITO', label: 'En Tránsito' },
        { value: 'ARRIBADO', label: 'Arribado' },
        { value: 'DESCARGADO', label: 'Descargado' },
        { value: 'ENTREGADO', label: 'Entregado' },
        { value: 'DEVUELTO', label: 'Devuelto' }
    ];

    // Función para validar código ISO 6346
    const validateCodigoISO = (codigo: string): { isValid: boolean; error?: string } => {
        if (!codigo) return { isValid: false, error: 'El código es obligatorio' };
        
        // Formato ISO 6346: ^[A-Z]{3}[UJZ]\\d{7}$
        const isoPattern = /^[A-Z]{3}[UJZ]\d{7}$/;
        
        if (codigo.length !== 11) {
            return { isValid: false, error: 'El código debe tener exactamente 11 caracteres' };
        }
        
        if (!isoPattern.test(codigo)) {
            return { 
                isValid: false, 
                error: 'Formato inválido. Debe seguir el estándar ISO 6346: 3 letras + U/J/Z + 7 dígitos (ej: TCLU1234567)' 
            };
        }
        
        return { isValid: true };
    };

    // Hook para verificar unicidad del código (optimizado)
    const useCodigoUnicidad = (codigo: string, enabled: boolean = false) => {
        return useQuery({
            queryKey: ['contenedor-codigo-unicidad', codigo],
            queryFn: () => contenedorService.buscarPorCodigo(codigo),
            enabled: enabled && codigo.length === 11 && /^[A-Z]{3}[UJZ]\d{7}$/.test(codigo),
            retry: false,
            refetchOnWindowFocus: false,
            refetchOnMount: false,
            refetchInterval: false,
            staleTime: 0, //  SIN CACHE`r`n        gcTime: 0,    //  SIN CACHE
            gcTime: 0, // ⚡ SIN CACHE
        });
    };

    return {
        navieras: navieras?.data || [],
        estados,
        isLoading: loadingNavieras,
        validateCodigoISO,
        useCodigoUnicidad
    };
};
