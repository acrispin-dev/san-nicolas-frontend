import axios, { AxiosResponse } from "axios";

// Configuración de la URL base
const API_BASE = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE || 'http://localhost:8080/api';

// 🚀 CLIENTE HTTP SIN CACHE - Máxima velocidad y datos en tiempo real
export const http = axios.create({ 
    baseURL: API_BASE,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
    }
});

// ⚡ INTERCEPTOR REQUEST - Sin cache, máxima velocidad
http.interceptors.request.use((config) => {
    // Agregar token de autenticación - ACTUALIZADO para refresh tokens
    const accessToken = localStorage.getItem('accessToken');
    console.log('🔑 ACCESS TOKEN encontrado:', accessToken ? 'SÍ' : 'NO');
    
    if (accessToken) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${accessToken}`;
        console.log('✅ HEADER Authorization agregado:', `Bearer ${accessToken.substring(0, 20)}...`);
    } else {
        console.warn('❌ NO ACCESS TOKEN - Petición sin autenticación');
    }

    // ✅ HEADERS ANTI-CACHE para datos en tiempo real
    config.headers = config.headers || {};
    config.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    config.headers['Pragma'] = 'no-cache';
    config.headers['Expires'] = '0';
    config.headers['If-Modified-Since'] = 'Mon, 26 Jul 1997 05:00:00 GMT';

    console.log(`🚀 REQUEST (SIN CACHE): ${config.method?.toUpperCase()} ${config.url}`);
    console.log('📋 HEADERS:', config.headers);
    
    return config;
}, (error) => {
    console.error('❌ REQUEST ERROR:', error);
    return Promise.reject(error);
});

// ⚡ INTERCEPTOR RESPONSE - Sin cache, procesamiento directo
http.interceptors.response.use(
    (response: AxiosResponse) => {
        console.log(`✅ API ${response.config.method?.toUpperCase()} ${response.config.url}: ${response.status}`);
        return response;
    },
    async (error) => {
        console.error('❌ HTTP Error:', error);

        // Manejo específico de errores de autenticación
        if (error.response?.status === 401) {
            console.warn('🔐 Token expired, attempting refresh...');
            
            // Intentar refrescar el token
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                try {
                    // Importar authService dinámicamente para evitar referencias circulares
                    const { authService } = await import('./services/authService');
                    await authService.refreshTokens();
                    
                    // Reintentar la petición original con el nuevo token
                    const newAccessToken = localStorage.getItem('accessToken');
                    if (newAccessToken && error.config) {
                        error.config.headers.Authorization = `Bearer ${newAccessToken}`;
                        return http.request(error.config);
                    }
                } catch (refreshError) {
                    console.error('❌ Failed to refresh token:', refreshError);
                    // Si falla el refresh, limpiar tokens y redirigir
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    window.location.href = '/login';
                    return Promise.reject(error);
                }
            } else {
                // Sin refresh token, limpiar y redirigir
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                window.location.href = '/login';
                return Promise.reject(error);
            }
        }

        // Manejo de errores de red
        if (!error.response) {
            console.error('🌐 Network error - Backend may be down');
            return Promise.reject({
                ...error,
                message: 'Error de conexión - Verifique su conexión a internet'
            });
        }

        return Promise.reject(error);
    }
);

export default http;