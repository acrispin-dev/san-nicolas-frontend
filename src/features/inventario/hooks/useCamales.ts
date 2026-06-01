import { useQuery } from "@tanstack/react-query";
import { CamalOrigenControllerApi } from "../../../api";
import { openapi } from "../../../lib/openapi";

const api = new CamalOrigenControllerApi(undefined, '', openapi);

export function useCamales(search?: string) {
  return useQuery({
    queryKey: ['camales', search],
    queryFn: async () => {
      const response = await api.list7(
        { page: 0, pageSize: 100 }, // Get all camales
        search
      );
      return response.data;
    },
  });
}
