import { z } from 'zod';

// Tipos base de la API de gastos
export interface GastoEntity {
    id?: number;
    descripcion: string;
    monto: number;
    moneda?: string;
    fecha: string; // LocalDateTime en formato ISO
    categoriaId?: number;
    categoria?: string; // Nombre de la categoría cuando viene de lookup
    contenedorId?: number;
    contenedor?: string; // Código del contenedor cuando viene de lookup
    proveedorId?: number;
    createdById?: number;
    createdAt?: string;
    updatedAt?: string;
    deletedAt?: string | null;
}

// DTO para movimientos de inventario asociados a gastos
export interface GastoMovimientoDto {
    itemId: number;    // ID del item de inventario
    cantidad: number;  // Cantidad > 0
    camalId: number;   // ID del camal
}

export interface CreateGastoDto {
    descripcion: string;
    monto: number;
    fecha: string; // LocalDateTime en formato ISO
    categoriaId?: number;
    contenedorCodigo?: string; // ✅ Cambiado de contenedorId a contenedorCodigo
    proveedorId?: number;
    moneda?: string;
    // Opcional: movimientos de inventario
    movimientos?: GastoMovimientoDto[];
}

export interface UpdateGastoDto {
    descripcion?: string;
    monto?: number;
    fecha?: string;
    categoriaId?: number;
    contenedorCodigo?: string; // ✅ Cambiado de contenedorId a contenedorCodigo
    proveedorId?: number;
    moneda?: string;
    movimientos?: GastoMovimientoDto[];
}

// Parámetros para listado de gastos
export interface GastoListParams {
    // Paginación
    page?: number;
    pageSize?: number;
    sort?: string;
    
    // Filtros de búsqueda
    descripcion?: string; // Búsqueda parcial LIKE
    categoriaId?: number;
    contenedorId?: number;
    
    // Filtros de fecha - nombres correctos según API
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

// Tipos para estadísticas
export interface EstadisticasGastos {
    totalGastos: number;
    promedioGastos: number;
    cantidadGastos: number;
    gastoMaximo: number;
    gastoMinimo: number;
    gastoPorCategoria: Array<{
        categoriaId: number;
        categoria: string;
        total: number;
        cantidad: number;
    }>;
    gastoPorMes: Array<{
        mes: string; // YYYY-MM
        total: number;
        cantidad: number;
    }>;
    periodo: {
        desde: string;
        hasta: string;
    };
}

// Tipos para top gastos
export interface TopGastos {
    data: Array<{
        id: number;
        descripcion: string;
        monto: number;
        fecha: string;
        categoria?: string;
        contenedor?: string;
    }>;
    meta: {
        limit: number;
        periodo: {
            desde: string;
            hasta: string;
        };
    };
}

// Tipos para gastos por categoría
export interface GastosPorCategoria {
    data: Array<{
        categoriaId: number;
        categoria: string;
        gastos: Array<{
            id: number;
            concepto: string;
            monto: number;
            fecha: string;
        }>;
        totalCategoria: number;
        cantidadGastos: number;
    }>;
    totales: {
        totalGeneral: number;
        cantidadCategorias: number;
    };
}

// Tipos para gastos por contenedor
export interface GastosPorContenedor {
    data: Array<{
        contenedorId: number;
        contenedor: string;
        gastos: Array<{
            id: number;
            descripcion: string;
            monto: number;
            fecha: string;
            categoria?: string;
        }>;
        totalContenedor: number;
        cantidadGastos: number;
    }>;
    totales: {
        totalGeneral: number;
        cantidadContenedores: number;
    };
}

// Tipos para lookup
export interface GastosLookup {
    [id: string]: string;
}

// Tipos para resumen por período
export interface ResumenPorPeriodo {
    data: Array<{
        periodo: string;
        total: number;
        cantidad: number;
        promedio: number;
    }>;
    totales: {
        totalGeneral: number;
        cantidadTotal: number;
        promedioGeneral: number;
    };
}

// Tipos para catálogos relacionados
export interface CategoriaGasto {
    id: number;
    nombre: string;
    descripcion?: string;
}

export interface ContenedorLookup {
    id: number;
    codigo: string;
    naviera?: string;
    estado?: string;
}

// Validaciones con Zod
export const gastoMovimientoSchema = z.object({
    itemId: z.number().positive('Debe seleccionar un ítem'),
    cantidad: z.number().positive('La cantidad debe ser positiva'),
    camalId: z.number().positive('Debe seleccionar un camal'),
});

export const createGastoSchema = z.object({
    descripcion: z.string()
        .min(1, 'La descripción es requerida')
        .max(255, 'La descripción no puede exceder 255 caracteres'),
    monto: z.number()
        .positive('El monto debe ser positivo')
        .max(9999999.99, 'El monto es demasiado alto'),
    fecha: z.string()
        .min(1, 'La fecha es requerida'),
    moneda: z.string().default('PEN'),
    categoriaId: z.number().optional(),
    contenedorCodigo: z.string().optional(), // ✅ Cambiado de contenedorId a contenedorCodigo
    proveedorId: z.number().optional(),
    movimientos: z.array(gastoMovimientoSchema).default([]),
});

export const updateGastoSchema = createGastoSchema.partial();

export type CreateGastoForm = z.infer<typeof createGastoSchema>;
export type UpdateGastoForm = z.infer<typeof updateGastoSchema>;

// Estados de carga para la UI
export interface GastosUIState {
    isLoading: boolean;
    error: string | null;
    selectedGasto: GastoEntity | null;
    isModalOpen: boolean;
    modalMode: 'create' | 'edit' | 'view';
}

// Filtros avanzados para la UI
export interface GastosFilters {
    descripcion: string;
    categoriaId: number | null;
    contenedorId: number | null;
    fechaDesde: string;
    fechaHasta: string;
    montoMin: number | null;
    montoMax: number | null;
}

export const defaultFilters: GastosFilters = {
    descripcion: '',
    categoriaId: null,
    contenedorId: null,
    fechaDesde: '',
    fechaHasta: '',
    montoMin: null,
    montoMax: null,
};
