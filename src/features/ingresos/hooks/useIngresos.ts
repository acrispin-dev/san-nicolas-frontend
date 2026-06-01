import { IngresoControllerApi, UpdateIngresoDto } from '@/api';
import { globalApiConfig } from '@/api/config';
import { useCRUD, usePagination } from '@/lib/hooks';
import httpClient from '@/lib/http';

export interface IngresoEntity {
  id?: number;
  fecha?: string;
  categoriaId?: number;
  concepto?: string;
  monto?: number;
  moneda?: string;
  contenedorId?: number;
}

export interface CreateIngresoDtoLocal {
  fecha: string;
  categoriaId: number;
  concepto: string;
  monto: number;
  moneda: string;
  contenedorId?: number;
}

const ingresoApi = new IngresoControllerApi(globalApiConfig);

const ingresoApiAdapter = {
  getAll: async (params?: { 
    page?: number; 
    pageSize?: number; 
    search?: string; 
    desde?: string; 
    hasta?: string;
    categoriaId?: number;
    contenedorId?: number;
  }) => {
    const res = await ingresoApi.list4(
      { page: params?.page || 1, pageSize: params?.pageSize || 10 },
      params?.categoriaId,
      params?.contenedorId,
      params?.search,
      params?.desde,
      params?.hasta,
    );
    return {
      data: res.data.data || [],
      totalCount: res.data.meta?.total || 0,
    };
  },
  getById: async (id: string | number) => {
    const response = await httpClient.get(`/ingresos/${id}`);
    return response.data;
  },
  create: async (data: CreateIngresoDtoLocal) => {
    const res = await ingresoApi.create3(data as any);
    return res.data;
  },
  update: async (id: string | number, data: UpdateIngresoDto) => {
    const res = await ingresoApi.update3(Number(id), data);
    return res.data;
  },
  delete: async (id: string | number) => {
    await ingresoApi.delete3(Number(id));
  },
};

export function useIngresos(searchParams?: { 
  page?: number; 
  pageSize?: number; 
  search?: string; 
  desde?: string; 
  hasta?: string;
  categoriaId?: number;
  contenedorId?: number;
}) {
  const pagination = usePagination();
  const crud = useCRUD<IngresoEntity, CreateIngresoDtoLocal, UpdateIngresoDto>('ingresos', ingresoApiAdapter);

  const { data: ingresosData, isLoading, error } = crud.useList({
    page: searchParams?.page || pagination.page,
    pageSize: searchParams?.pageSize || pagination.pageSize,
    search: searchParams?.search,
    desde: searchParams?.desde,
    hasta: searchParams?.hasta,
    categoriaId: searchParams?.categoriaId,
    contenedorId: searchParams?.contenedorId,
  });

  const ingresos = ingresosData?.data || [];
  const totalCount = ingresosData?.totalCount || 0;

  return {
    ingresos,
    totalCount,
    isLoading,
    error,
    ...crud,
    pagination: {
      ...pagination,
      page: searchParams?.page || pagination.page,
      setPage: (newPage: number) => {
        if (searchParams) {
          // If using search params, caller should handle page updates
          return;
        }
        pagination.setPage(newPage);
      }
    },
    totalPages: Math.ceil(totalCount / (searchParams?.pageSize || pagination.pageSize)),
  };
}
