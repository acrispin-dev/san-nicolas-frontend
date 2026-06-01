import { PagoProveedorControllerApi, UpdatePagoProveedorDto } from '@/api';
import { useCRUD, usePagination } from '@/lib/hooks';
import { openapi } from '@/lib/openapi';

export interface PagoProveedorEntity {
  id?: number;
  proveedorId: number;
  fecha: string;
  monto: number;
  moneda: string;
  estado: 'PENDIENTE' | 'PAGADO';
  referencia?: string;
  contenedorId?: number;
}

export interface CreatePagoProveedorDtoLocal {
  proveedorId: number;
  fecha: string;
  monto: number;
  moneda: string;
  estado: 'PENDIENTE' | 'PAGADO';
  referencia?: string;
  contenedorId?: number;
}

const api = new PagoProveedorControllerApi(undefined, '', openapi);

const adapter = {
  getAll: async (params?: {
    page?: number;
    pageSize?: number;
    desde?: string;
    hasta?: string;
    proveedorId?: number;
    contenedorId?: number;
    estado?: 'PENDIENTE' | 'PAGADO';
  }) => {
  const res = await api.list1(
      { page: params?.page || 1, pageSize: params?.pageSize || 10 },
      params?.desde,
      params?.hasta,
      params?.proveedorId,
      params?.contenedorId,
      params?.estado,
    );
  const list = (res.data.data ?? []) as unknown as PagoProveedorEntity[];
  return { data: list, totalCount: res.data.meta?.total || 0 };
  },
  getById: async (_id: string | number) => { throw new Error('GetById not implemented for Pagos'); },
  create: async (data: CreatePagoProveedorDtoLocal) => (await api.create1(data as any)).data as any,
  update: async (id: string | number, data: UpdatePagoProveedorDto) => (await api.update1(Number(id), data)).data as any,
  delete: async (id: string | number) => { await api.delete1(Number(id)); },
};

export function usePagos() {
  const pagination = usePagination();
  const crud = useCRUD<PagoProveedorEntity, CreatePagoProveedorDtoLocal, UpdatePagoProveedorDto>('pagos', adapter);

  const list = (filters?: { desde?: string; hasta?: string; proveedorId?: number; contenedorId?: number; estado?: 'PENDIENTE' | 'PAGADO' }) =>
    crud.useList({ page: pagination.page, pageSize: pagination.pageSize, ...filters });

  return {
    ...crud,
    pagination,
    list,
  };
}
