import { AxiosError, AxiosResponse } from 'axios';
import { Meta } from '@/api';

// Helper para extraer datos de respuestas paginadas
export function extractPaginatedData<T>(response: AxiosResponse<any>): {
    data: T[];
    meta: {
        page: number;
        pageSize: number;
        totalItems: number;
        totalPages: number;
    };
} {
    return {
        data: response.data.data || [],
        meta: response.data.meta || {
            page: 1,
            pageSize: 20,
            totalItems: 0,
            totalPages: 1,
        },
    };
}

// Helper para manejar errores de API
export function handleApiError(error: unknown): string {
    if (error instanceof AxiosError) {
        const status = error.response?.status;
        const data = error.response?.data;

        if (status === 401) {
            return 'No tiene autorización para realizar esta acción. Por favor, inicie sesión.';
        }

        if (status === 403) {
            return 'No tiene permisos para realizar esta acción.';
        }

        if (status === 404) {
            return 'El recurso solicitado no existe.';
        }

        if (status === 400 && data?.message) {
            return `Error: ${data.message}`;
        }

        if (status === 422 && data?.errors) {
            return Object.values(data.errors)
                .flat()
                .join(', ');
        }

        return error.message || 'Ocurrió un error al procesar su solicitud.';
    }

    return 'Ocurrió un error inesperado.';
}

// Helper para formatear fechas
export function formatDate(date: string | Date | null | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    });
}

// Helper para formatear fechas con hora
export function formatDateTime(date: string | Date | null | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
}

// Helper para convertir fecha de date input a ISO string para API (con hora por defecto)
export function dateToISO(dateString: string, defaultTime = '12:00:00'): string {
    if (!dateString) return '';
    // date input viene como "2025-08-13"
    // Necesitamos convertir a "2025-08-13T12:00:00.000Z"
    const date = new Date(`${dateString}T${defaultTime}`);
    return date.toISOString();
}

// Helper para convertir fecha ISO de API a date input para el formulario  
export function isoToDate(isoString: string | null | undefined): string {
    if (!isoString) return '';
    const date = new Date(isoString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
}

// Helper para convertir fecha de datetime-local a ISO string para API
export function datetimeLocalToISO(datetimeLocal: string): string {
    if (!datetimeLocal) return '';
    // datetime-local viene como "2025-08-13T16:51" 
    // Necesitamos convertir a "2025-08-13T16:51:50.983Z"
    const date = new Date(datetimeLocal);
    return date.toISOString();
}

// Helper para convertir fecha ISO de API a datetime-local para el formulario
export function isoToDatetimeLocal(isoString: string | null | undefined): string {
    if (!isoString) return '';
    const date = new Date(isoString);
    // Convertir a formato local timezone y formato datetime-local
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// Helper para formatear moneda
export function formatCurrency(
    amount: number | null | undefined,
    currency = 'USD',
    locale = 'es-ES'
): string {
    if (amount === null || amount === undefined) return '-';
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
    }).format(amount);
}

// Helper para ordenar listas
export function sortBy<T>(list: T[], key: keyof T, direction: 'asc' | 'desc' = 'asc'): T[] {
    return [...list].sort((a, b) => {
        const aValue = a[key];
        const bValue = b[key];

        if (aValue === bValue) return 0;
        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        if (typeof aValue === 'string' && typeof bValue === 'string') {
            return direction === 'asc'
                ? aValue.localeCompare(bValue)
                : bValue.localeCompare(aValue);
        }

        if (direction === 'asc') {
            return aValue < bValue ? -1 : 1;
        } else {
            return aValue > bValue ? -1 : 1;
        }
    });
}

// Helper para capitalizar texto
export function capitalize(text: string): string {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

// Helper para formatear texto de enums
export function formatEnum(value: string): string {
    if (!value) return '';
    return value
        .split('_')
        .map((word) => capitalize(word))
        .join(' ');
}

// Función para calcular el número total de páginas a partir de la respuesta paginada
export const calculateTotalPages = (meta?: Meta): number => {
    if (!meta) return 1;
    return Math.ceil((meta.total || 0) / (meta.pageSize || 10));
};

// Función para crear un objeto de paginación para las consultas a la API
export const createPaginationQuery = (page: number, pageSize: number) => ({
    page,
    pageSize
});
