import { useQuery } from "@tanstack/react-query";
import { ProveedorControllerApi, ContenedorControllerApi } from "../../../api";
import { globalApiConfig } from "../../../api/config";

const proveedorApi = new ProveedorControllerApi(globalApiConfig);
const contenedorApi = new ContenedorControllerApi(globalApiConfig);

export function useProveedores(search?: string) {
  return useQuery({
    queryKey: ['proveedores', search],
    queryFn: async () => {
      const response = await proveedorApi.list(
        { page: 0, pageSize: 100 }, // Get all proveedores
        undefined, // esCamal filter
        search
      );
      return response.data;
    },
  });
}

export function useContenedores(codigo?: string) {
  return useQuery({
    queryKey: ['contenedores', codigo],
    queryFn: async () => {
      const response = await contenedorApi.list6(
        { page: 0, pageSize: 100 } // Get all contenedores
      );
      return response.data;
    },
  });
}
