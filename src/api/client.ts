import { Configuration } from "@/api";
import { http } from "@/lib/http";

export const apiConfig = new Configuration({
    basePath: "http://localhost:8080",
    accessToken: () => localStorage.getItem("token") ?? "",
});

export const apiOpts = { basePath: apiConfig.basePath, axiosInstance: http };
