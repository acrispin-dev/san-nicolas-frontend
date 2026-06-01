import { ItemControllerApi, UpdateItemDto, ItemEntity } from '../../../api';
import { globalApiConfig } from '../../../api/config';
import { useCRUD, usePagination } from '../../../lib/hooks';

// Usar directamente la interfaz de la API
export type { ItemEntity };

export interface CreateItemDtoLocal {
  nombre: string;
  unidad: string;
  sku?: string;
  prodexpId?: number;
  empaqueCatId?: number;
}

const api = new ItemControllerApi(globalApiConfig);

const adapter = {
  getAll: async (params?: { page?: number; pageSize?: number; prodexpId?: number; empaqueCatId?: number }) => {
    const res = await api.list3(
      { page: params?.page || 1, pageSize: params?.pageSize || 10 },
      params?.prodexpId,
      params?.empaqueCatId,
    );
    const list = (res.data.data ?? []) as unknown as ItemEntity[];
    return { data: list, totalCount: res.data.meta?.total || 0 };
  },
  getById: async (_id: string | number) => { throw new Error('GetById not implemented for Items'); },
  create: async (data: CreateItemDtoLocal) => (await api.create2(data as any)).data as any,
  update: async (id: string | number, data: UpdateItemDto) => (await api.update2(Number(id), data)).data as any,
  delete: async (id: string | number) => { await api.delete2(Number(id)); },
};

export function useItems() {
  const pagination = usePagination(1, 20);
  const crud = useCRUD<ItemEntity, CreateItemDtoLocal, UpdateItemDto>('items', adapter);

  const list = (filters?: { prodexpId?: number; empaqueCatId?: number }) =>
    crud.useList({ page: pagination.page, pageSize: pagination.pageSize, ...filters });

  return {
    ...crud,
    pagination,
    list,
  };
}
