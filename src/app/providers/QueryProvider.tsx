import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState, useEffect } from 'react';
import axios from 'axios';

// Crear un interceptor para añadir el token a las peticiones
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        // 🚀 CONFIGURACIÓN SIN CACHE - MÁXIMA VELOCIDAD
        staleTime: 0,                    // ✅ Datos siempre considerados obsoletos
        gcTime: 0,                       // ✅ Sin tiempo de retención en memoria
        refetchOnWindowFocus: true,      // ✅ Refrescar al hacer focus en ventana
        refetchOnMount: true,            // ✅ Siempre refrescar al montar componente
        refetchOnReconnect: true,        // ✅ Refrescar al reconectar internet
        refetchInterval: false,          // ✅ Sin polling automático (para performance)
        // 🎯 CONFIGURACIÓN AVANZADA SIN CACHE
        networkMode: 'always',          // ✅ Siempre hacer requests de red
        refetchIntervalInBackground: false, // ✅ No refrescar en background
      },
      mutations: {
        // 🚀 MUTACIONES SIN RETRY DELAY
        retry: 1,
        networkMode: 'always',
      },
    },
  }));

  // Configurar la base URL del API
  useEffect(() => {
    const apiUrl = 'http://localhost:8080';
    axios.defaults.baseURL = apiUrl;
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
