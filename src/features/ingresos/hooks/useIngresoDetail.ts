import { useQuery } from '@tanstack/react-query';
import httpClient from '@/lib/http';

export interface IngresoDetalle {
  id: number;
  fecha: string;
  categoriaId: number;
  categoria?: {
    id: number;
    codigo: string;
    nombre: string;
  };
  concepto: string;
  monto: number;
  moneda: string;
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
  createdById: number;
  createdBy?: {
    id: number;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface IngresoBasico {
  id: number;
  fecha: string;
  concepto: string;
  monto: number;
  moneda?: string;
}

const ingresoApi = httpClient;

/**
 * Hook para obtener el detalle completo de un ingreso por ID
 * OPTIMIZADO para evitar llamadas innecesarias
 */
export function useIngresoDetail(ingresoId: number | null, enabled: boolean = true) {
  return useQuery({
    queryKey: ['ingreso-detail', ingresoId],
    queryFn: async () => {
      if (!ingresoId) throw new Error('ID de ingreso requerido');
      const response = await httpClient.get<IngresoDetalle>(`/ingresos/${ingresoId}`);
      return response.data;
    },
    enabled: enabled && !!ingresoId,
    staleTime: 5 * 60 * 1000, // 5 minutos - cache más largo
    gcTime: 15 * 60 * 1000, // 15 minutos - retención en memoria
    retry: 2, // Solo 2 reintentos
    retryDelay: 1000, // 1 segundo entre reintentos
    refetchOnWindowFocus: false, // NO refetch al cambiar foco
    refetchOnReconnect: false, // NO refetch al reconectar
  });
}

/**
 * Hook para obtener catálogos relacionados con cache optimizado
 */
export function useIngresoCatalogosOptimized() {
  // Definir tipos básicos para categorías y contenedores
  type Categoria = { id: number; nombre: string; codigo?: string };
  type Contenedor = { id: number; codigo: string; nombre?: string };
  
  // Para ingresos podríamos necesitar categorías de ingresos y contenedores
  // Por ahora retornamos arrays vacíos tipados, se puede implementar después
  return {
    categorias: [] as Categoria[],
    contenedores: [] as Contenedor[],
  };
}
