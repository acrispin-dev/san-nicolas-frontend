import { Configuration } from './configuration';
import httpClient from '../lib/http';

/**
 * Configuración global para todas las APIs generadas
 * Usa nuestro cliente HTTP con interceptors de autenticación
 */
export const globalApiConfig = new Configuration({
  basePath: 'http://localhost:8080',
  // Configuramos el accessToken dinámicamente
  accessToken: () => {
    const token = localStorage.getItem('accessToken');
    console.log('🔑 API Config - Getting token for API call:', token ? `${token.substring(0, 20)}...` : 'NO TOKEN');
    return token || '';
  },
  // Pasamos nuestro cliente HTTP configurado con interceptors
  baseOptions: httpClient.defaults
});

// Función para obtener configuración actualizada
export const getApiConfig = () => {
  return globalApiConfig;
};
