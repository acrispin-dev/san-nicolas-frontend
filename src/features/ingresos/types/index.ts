import { z } from 'zod';

// Tipos base de la API de ingresos
export interface IngresoEntity {
    id?: number;
    concepto: string;
    monto: number;
    moneda?: string;
    fecha: string; // LocalDateTime en formato ISO
    categoriaId?: number;
    categoria?: {
        id: number;
        codigo: string;
        nombre: string;
    };
    contenedorId?: number;
    contenedor?: {
        id: number;
        codigo: string;
        estado: string;
        naviera: string;
        buque: string;
        eta: string;
        etd: string;
    };
    createdById?: number;
    createdBy?: {
        id: number;
        name: string;
        email: string;
    };
    createdAt?: string;
    updatedAt?: string;
    deletedAt?: string | null;
}

export interface CreateIngresoDto {
    concepto: string;
    monto: number;
    fecha: string; // LocalDateTime en formato ISO
    categoriaId?: number;
    contenedorId?: number;
    moneda?: string;
}

export interface UpdateIngresoDto {
    concepto?: string;
    monto?: number;
    fecha?: string;
    categoriaId?: number;
    contenedorId?: number;
    moneda?: string;
}

// Parámetros para listado de ingresos
export interface IngresoListParams {
    // Paginación
    page?: number;
    pageSize?: number;
    sort?: string;
    
    // Filtros de búsqueda
    concepto?: string; // Búsqueda parcial LIKE
    categoriaId?: number;
    contenedorId?: number;
    
    // Filtros de fecha
    fechaDesde?: string; // LocalDate YYYY-MM-DD
    fechaHasta?: string; // LocalDate YYYY-MM-DD
    
    // Compatibilidad con nombres anteriores
    desde?: string; // Alias para fechaDesde
    hasta?: string; // Alias para fechaHasta
    
    // Filtros de monto
    montoMin?: number;
    montoMax?: number;
}

// Respuesta paginada estándar
export interface PagedResponse<T> {
    data: T[];
    meta: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
    };
}

// Tipos para catálogos relacionados
export interface CategoriaIngreso {
    id: number;
    nombre: string;
    codigo: string;
    descripcion?: string;
}

export interface ContenedorLookup {
    id: number;
    codigo: string;
    naviera?: string;
    estado?: string;
}

// Validaciones con Zod
export const createIngresoSchema = z.object({
    concepto: z.string()
        .min(1, 'El concepto es requerido')
        .max(255, 'El concepto no puede exceder 255 caracteres'),
    monto: z.number()
        .positive('El monto debe ser positivo')
        .max(9999999.99, 'El monto es demasiado alto'),
    fecha: z.string()
        .min(1, 'La fecha es requerida'),
    moneda: z.string().default('PEN'),
    categoriaId: z.number().optional(),
    contenedorCodigo: z.string().optional(), // 🔧 Cambiado de contenedorId a contenedorCodigo
});

export const updateIngresoSchema = createIngresoSchema.partial();

export type CreateIngresoForm = z.infer<typeof createIngresoSchema>;
export type UpdateIngresoForm = z.infer<typeof updateIngresoSchema>;

// Estados de carga para la UI
export interface IngresosUIState {
    isLoading: boolean;
    error: string | null;
    selectedIngreso: IngresoEntity | null;
    isModalOpen: boolean;
    modalMode: 'create' | 'edit' | 'view';
}

// Filtros para la UI
export interface IngresosFilters {
    concepto: string;
    categoriaId: number | null;
    contenedorId: number | null;
    fechaDesde: string;
    fechaHasta: string;
    montoMin: number | null;
    montoMax: number | null;
}

export const defaultFilters: IngresosFilters = {
    concepto: '',
    categoriaId: null,
    contenedorId: null,
    fechaDesde: '',
    fechaHasta: '',
    montoMin: null,
    montoMax: null,
};
