import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MovimientoControllerApi, CreateMovimientoDto, TransferenciaDto } from "../../../api";
import { globalApiConfig } from "../../../api/config";

const api = new MovimientoControllerApi(globalApiConfig);

export function useMovimientos(filters?: {
  itemId?: number;
  camalId?: number;
  tipo?: 'ENTRADA' | 'SALIDA';
  desde?: string;
  hasta?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: ['movimientos', filters],
    queryFn: async () => {
      const response = await api.list2(
        { page: filters?.page || 0, pageSize: filters?.pageSize || 20 },
        filters?.itemId,
        filters?.camalId,
        filters?.tipo,
        filters?.desde,
        filters?.hasta
      );
      return response.data;
    },
  });
}

export function useCreateMovimiento() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateMovimientoDto) => {
      return api.crear(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movimientos'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}

export function useTransferStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: TransferenciaDto) => {
      return api.transferir(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movimientos'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}
