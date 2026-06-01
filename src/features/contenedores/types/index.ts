import { z } from 'zod';

// Base types from API
export interface ContenedorEntity {
    id?: number;
    codigo?: string;
    navieraId?: number;
    // naviera can be a simple string (name) or a populated object from the API
    naviera?: string | {
        id?: number;
        nombre?: string;
        codigo?: string;
    };
    buque?: string;
    eta?: string;
    etd?: string;
    estado?: string;
    createdAt?: string;
    updatedAt?: string;
    deletedAt?: string;
}

// DTO según documentación del backend POST /contenedores
export interface CreateContenedorDto {
    codigo: string;          // Requerido, formato ISO 6346 (ej: TCLU1234567)
    navieraId?: number;      // Opcional, referencia a tabla naviera
    naviera?: string;        // Opcional, nombre libre
    buque?: string;          // Opcional
    eta?: string;           // Opcional, fecha/hora de llegada ISO 8601
    etd?: string;           // Opcional, fecha/hora de salida ISO 8601
    estado?: string;        // Opcional, max 32 caracteres
}

export interface UpdateContenedorDto {
    codigo?: string;
    navieraId?: number;
    naviera?: string;
    buque?: string;
    eta?: string;
    etd?: string;
    estado?: string;
}

// Estados posibles para contenedores (actualizados según backend)
export const CONTENEDOR_ESTADOS = {
    PROGRAMADO: 'PROGRAMADO',
    EN_PROCESO: 'EN PROCESO',
    EN_TRANSITO: 'EN_TRANSITO',
    ARRIBADO: 'ARRIBADO',
    DESCARGADO: 'DESCARGADO',
    ENTREGADO: 'ENTREGADO',
    DEVUELTO: 'DEVUELTO',
    EN_PUERTO: 'EN PUERTO',      // Añadido según documentación
} as const;

export type ContenedorEstado = typeof CONTENEDOR_ESTADOS[keyof typeof CONTENEDOR_ESTADOS];

// Validation schemas según documentación del backend
export const createContenedorSchema = z.object({
    // Código requerido con validación regex ISO 6346
    codigo: z.string()
        .min(1, 'El código es requerido')
        .max(64, 'El código no puede exceder 64 caracteres')
        .regex(/^[A-Z]{3}[UJZ]\d{7}$/, 'Formato de código inválido. Debe seguir el formato ISO 6346 (ej: TCLU1234567)')
        .transform(val => val.toUpperCase().trim()), // Normalizar a mayúsculas
    
    // NavieraId opcional, debe ser número positivo si se provee
    navieraId: z.number().positive('El ID de naviera debe ser positivo').optional(),
    
    // Naviera como texto libre, máximo 191 caracteres
    naviera: z.string().max(191, 'El nombre de naviera no puede exceder 191 caracteres').optional(),
    
    // Buque opcional, máximo 191 caracteres
    buque: z.string().max(191, 'El nombre del buque no puede exceder 191 caracteres').optional(),
    
    // ETA opcional, formato ISO 8601
    eta: z.string().optional().refine((val) => {
        if (!val) return true; // Optional field
        const date = new Date(val);
        return !isNaN(date.getTime()) && val.includes('T'); // Validar ISO 8601 con tiempo
    }, 'Fecha ETA debe estar en formato ISO 8601 (YYYY-MM-DDTHH:mm:ss)'),
    
    // ETD opcional, formato ISO 8601
    etd: z.string().optional().refine((val) => {
        if (!val) return true; // Optional field
        const date = new Date(val);
        return !isNaN(date.getTime()) && val.includes('T'); // Validar ISO 8601 con tiempo
    }, 'Fecha ETD debe estar en formato ISO 8601 (YYYY-MM-DDTHH:mm:ss)'),
    
    // Estado opcional, máximo 32 caracteres
    estado: z.string()
        .max(32, 'El estado no puede exceder 32 caracteres')
        .transform(val => val ? val.toUpperCase() : val) // Normalizar a mayúsculas
        .optional(),
});

export const updateContenedorSchema = createContenedorSchema.partial();

export type CreateContenedorForm = z.infer<typeof createContenedorSchema>;
export type UpdateContenedorForm = z.infer<typeof updateContenedorSchema>;

// Table column definitions
export interface ContenedorTableColumn {
    key: keyof ContenedorEntity | 'actions';
    label: string;
    sortable?: boolean;
    width?: string;
}
