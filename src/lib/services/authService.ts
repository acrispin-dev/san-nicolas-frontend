import { http } from '../http';

// Tipos para autenticación con refresh tokens
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    email: string;
    name: string;
    roles: string[];
  };
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface WhoAmIResponse {
  authenticated: boolean;
  name?: string;
  principal?: any;
  authorities?: string[];
}

export interface User {
  id: number;
  email: string;
  name: string;
  roles: string[];
}

/**
 * Servicio de autenticación con sistema de refresh tokens
 * Implementa todos los endpoints documentados con doble token
 */
class AuthService {
  private readonly baseUrl = '/auth';
  private readonly ACCESS_TOKEN_KEY = 'accessToken';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';
  private readonly userKey = 'current_user';
  
  // Flag para evitar múltiples refreshes simultáneos
  private isRefreshing = false;
  private refreshPromise: Promise<RefreshResponse> | null = null;

  /**
   * Realizar login con refresh tokens
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      console.log('🚀 AuthService.login - Enviando credenciales:', { email: credentials.email });
      
      const response = await http.post<LoginResponse>(`${this.baseUrl}/login`, credentials);
      const loginData = response.data;
      
      console.log('✅ AuthService.login - Respuesta recibida:', loginData);
      
      // Guardar ambos tokens y datos del usuario
      this.setTokens({
        accessToken: loginData.accessToken,
        refreshToken: loginData.refreshToken
      });
      
      this.setUser({
        id: loginData.user.id,
        email: loginData.user.email,
        name: loginData.user.name,
        roles: loginData.user.roles
      });
      
      console.log('📝 AuthService.login - Tokens y usuario guardados en localStorage');
      
      return loginData;
    } catch (error: any) {
      console.error('❌ AuthService.login - Error:', error);
      
      // Manejar errores específicos del backend real
      if (error.response?.status === 400) {
        const errorMsg = error.response.data?.message || 'Datos de entrada inválidos';
        throw new Error(`Error de validación: ${errorMsg}`);
      }
      
      if (error.response?.status === 401) {
        const errorMsg = error.response.data?.message || 'Credenciales inválidas';
        throw new Error(errorMsg);
      }
      
      if (error.response?.status === 500) {
        throw new Error('Error del servidor. Intente nuevamente más tarde.');
      }
      
      throw new Error(error.response?.data?.message || 'Error al iniciar sesión. Intente nuevamente.');
    }
  }

  /**
   * Cerrar sesión con revocación en el servidor
   */
  async logout(): Promise<void> {
    const refreshToken = this.getRefreshToken();
    
    // Intentar revocar en el servidor si tenemos refresh token
    if (refreshToken) {
      try {
        console.log('🚪 AuthService.logout - Revocando sesión en el servidor');
        await http.post(`${this.baseUrl}/logout`, {}, {
          headers: { 'Authorization': `Bearer ${refreshToken}` }
        });
        console.log('✅ AuthService.logout - Sesión revocada en el servidor');
      } catch (error) {
        console.error('❌ AuthService.logout - Error revocando en servidor:', error);
        // Continuar con logout local aunque falle el servidor
      }
    }
    
    // Limpiar tokens locales
    this.clearTokens();
    
    console.log('🧹 AuthService.logout - Tokens limpiados localmente');
  }

  /**
   * Renovar access token usando refresh token
   */
  async refreshTokens(): Promise<RefreshResponse> {
    // Evitar múltiples refreshes simultáneos
    if (this.isRefreshing && this.refreshPromise) {
      console.log('🔄 AuthService.refreshTokens - Esperando refresh en progreso');
      return this.refreshPromise;
    }
    
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    this.isRefreshing = true;
    
    this.refreshPromise = (async () => {
      try {
        console.log('🔄 AuthService.refreshTokens - Renovando tokens');
        
        const response = await http.post<RefreshResponse>(`${this.baseUrl}/refresh`, {}, {
          headers: { 'Authorization': `Bearer ${refreshToken}` }
        });
        
        const data = response.data;
        
        // Actualizar tokens en localStorage
        this.setTokens({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken
        });
        
        console.log('✅ AuthService.refreshTokens - Tokens renovados exitosamente');
        return data;
      } catch (error: any) {
        console.error('❌ AuthService.refreshTokens - Error:', error);
        
        // Si el refresh falla, limpiar tokens y redirigir
        this.clearTokens();
        
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        
        throw new Error('Token refresh failed');
      } finally {
        this.isRefreshing = false;
        this.refreshPromise = null;
      }
    })();
    
    return this.refreshPromise;
  }

  /**
   * Revocar todas las sesiones del usuario
   */
  async revokeAllSessions(): Promise<void> {
    try {
      console.log('🚨 AuthService.revokeAllSessions - Revocando todas las sesiones');
      
      const response = await http.post(`${this.baseUrl}/revoke-all-sessions`);
      
      console.log('✅ AuthService.revokeAllSessions - Todas las sesiones revocadas:', response.data);
      
      // Limpiar tokens locales después de revocar
      this.clearTokens();
    } catch (error) {
      console.error('❌ AuthService.revokeAllSessions - Error:', error);
      throw error;
    }
  }

  /**
   * Obtener access token actual
   */
  getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  /**
   * Obtener refresh token actual
   */
  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  /**
   * Establecer ambos tokens
   */
  setTokens(tokens: AuthTokens): void {
    localStorage.setItem(this.ACCESS_TOKEN_KEY, tokens.accessToken);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, tokens.refreshToken);
    
    // Actualizar header de autorización con el access token
    http.defaults.headers.common['Authorization'] = `Bearer ${tokens.accessToken}`;
  }

  /**
   * Limpiar todos los tokens
   */
  clearTokens(): void {
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.userKey);
    
    // Limpiar header de autorización
    delete http.defaults.headers.common['Authorization'];
  }

  /**
   * Obtener usuario actual del localStorage con migración automática
   */
  getCurrentUser(): User | null {
    const userData = localStorage.getItem(this.userKey);
    if (!userData) return null;
    
    try {
      const user = JSON.parse(userData);
      
      // Migración automática de 'nombre' a 'name'
      if (user.nombre && !user.name) {
        console.log('🔄 AuthService.getCurrentUser - Migrando estructura de usuario');
        const migratedUser: User = {
          id: user.id,
          email: user.email,
          name: user.nombre,
          roles: user.roles || []
        };
        
        // Guardar la nueva estructura
        this.setUser(migratedUser);
        return migratedUser;
      }
      
      return user as User;
    } catch (error) {
      console.error('❌ AuthService.getCurrentUser - Error parsing user data:', error);
      return null;
    }
  }

  /**
   * Verificar si está autenticado
   */
  isAuthenticated(): boolean {
    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();
    const user = this.getCurrentUser();
    
    if (!accessToken || !refreshToken || !user) {
      return false;
    }
    
    // Si el access token ha expirado, pero tenemos refresh token, seguimos autenticados
    // El auto-refresh se encargará de renovar el access token
    if (this.isTokenExpired(accessToken)) {
      // Verificar si el refresh token también ha expirado
      if (this.isTokenExpired(refreshToken)) {
        this.clearTokens();
        return false;
      }
      // Access token expirado pero refresh válido - seguimos autenticados
      return true;
    }
    
    return true;
  }

  /**
   * Verificar si el access token está próximo a expirar (dentro de 10 minutos)
   */
  isTokenExpiringSoon(): boolean {
    const token = this.getAccessToken();
    if (!token) return true;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiryTime = payload.exp * 1000;
      const timeUntilExpiry = expiryTime - Date.now();
      return timeUntilExpiry < 10 * 60 * 1000; // 10 minutos
    } catch {
      return true;
    }
  }

  /**
   * Limpiar todos los tokens (incluye tokens viejos)
   */
  clearAllTokens(): void {
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    // Limpiar cualquier token viejo que pueda existir
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    console.log('🧹 Todos los tokens han sido limpiados del localStorage');
  }

  /**
   * Debug: Mostrar información detallada de tokens
   */
  debugTokenInfo(): void {
    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();
    
    console.log('🔍 ======= TOKEN DEBUG INFO =======');
    console.log('Access Token:', accessToken ? 'PRESENTE' : 'AUSENTE');
    console.log('Refresh Token:', refreshToken ? 'PRESENTE' : 'AUSENTE');
    
    if (accessToken) {
      try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]));
        const expiry = new Date(payload.exp * 1000);
        const now = new Date();
        console.log('📅 Access Token expira:', expiry.toLocaleString('es-ES'));
        console.log('📅 Tiempo actual:', now.toLocaleString('es-ES'));
        console.log('⏰ Tiempo restante:', this.getTimeUntilExpiry(payload.exp));
        console.log('🚨 ¿Expirando pronto?', this.isTokenExpiringSoon());
        console.log('👤 Usuario:', payload.sub);
        console.log('📧 Email:', payload.email);
        console.log('🔑 Roles:', payload.roles);
      } catch (error) {
        console.error('❌ Error decodificando access token:', error);
      }
    }
    
    if (refreshToken) {
      try {
        const payload = JSON.parse(atob(refreshToken.split('.')[1]));
        const expiry = new Date(payload.exp * 1000);
        console.log('📅 Refresh Token expira:', expiry.toLocaleString('es-ES'));
        console.log('⏰ Tiempo restante:', this.getTimeUntilExpiry(payload.exp));
      } catch (error) {
        console.error('❌ Error decodificando refresh token:', error);
      }
    }
    console.log('=====================================');
  }

  /**
   * Calcular tiempo restante hasta expiración
   */
  private getTimeUntilExpiry(exp: number): string {
    const now = Math.floor(Date.now() / 1000);
    const diff = exp - now;
    
    if (diff <= 0) return 'EXPIRADO ❌';
    
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;
    
    return `${hours}h ${minutes}m ${seconds}s`;
  }

  /**
   * Verificar información del usuario desde el servidor (endpoint debug)
   */
  async whoAmI(): Promise<WhoAmIResponse> {
    try {
      console.log('🔍 AuthService.whoAmI - Verificando estado de autenticación');
      
      const response = await http.get<WhoAmIResponse>(`${this.baseUrl}/debug/whoami`);
      
      console.log('✅ AuthService.whoAmI - Respuesta:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ AuthService.whoAmI - Error:', error);
      
      if (error.response?.status === 401) {
        console.log('🚪 AuthService.whoAmI - Sesión expirada, cerrando sesión');
        this.logout();
        throw new Error('Sesión expirada');
      }
      throw error;
    }
  }

  /**
   * Verificar si el usuario tiene un rol específico
   */
  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user?.roles?.includes(role) || false;
  }

  /**
   * Verificar si el usuario tiene alguno de los roles especificados
   */
  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  /**
   * Verificar si es administrador
   */
  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  /**
   * Verificar si es operador o admin
   */
  canEdit(): boolean {
    return this.hasAnyRole(['ADMIN', 'OPERADOR']);
  }

  /**
   * Actualizar headers de autenticación
   * NOTA: Deshabilitado temporalmente - usando interceptor en http.ts
   */
  setAuthHeaders(): void {
    // const token = this.getAccessToken();
    // if (token) {
    //   http.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    // }
    console.log('🔧 setAuthHeaders() - Usando interceptor en http.ts en lugar de defaults');
  }

  /**
   * Limpiar headers de autenticación
   */
  clearAuthHeaders(): void {
    delete http.defaults.headers.common['Authorization'];
  }

  /**
   * Inicializar servicio (llamar al cargar la app)
   */
  initialize(): void {
    if (this.isAuthenticated()) {
      this.setAuthHeaders();
    }
  }

  /**
   * Métodos privados
   */
  private setUser(user: User): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp < currentTime;
    } catch {
      // Si hay error parseando el token, considerarlo expirado
      return true;
    }
  }

  /**
   * Validar credenciales en el frontend
   */
  validateCredentials(email: string, password: string): string[] {
    const errors: string[] = [];
    
    if (!email?.trim()) {
      errors.push('El email es requerido');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('El email debe ser válido');
    }
    
    if (!password?.trim()) {
      errors.push('La contraseña es requerida');
    } else if (password.length < 6) {
      errors.push('La contraseña debe tener al menos 6 caracteres');
    }
    
    return errors;
  }

  /**
   * Método legacy - mantener por compatibilidad
   */
  async refreshToken(): Promise<void> {
    await this.refreshTokens();
  }
}

// Instancia única del servicio
export const authService = new AuthService();

// Configurar interceptors para manejar auto-refresh
http.interceptors.request.use(
  (config) => {
    const token = authService.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error instanceof Error ? error : new Error(error?.message || 'Request error'))
);

// Interceptor de respuesta para auto-refresh en 401
http.interceptors.response.use(
  (response: any) => response,
  async (error: any) => {
    const originalRequest = error.config;
    
    console.log('🔍 AuthService interceptor - Error detected:', {
      status: error.response?.status,
      url: originalRequest?.url,
      hasRetried: originalRequest._retry
    });
    
    // Si es 401 y no hemos reintentado aún, intentar refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        console.log('🔄 AuthService interceptor - Intentando auto-refresh');
        
        // Intentar renovar tokens
        await authService.refreshTokens();
        
        // Obtener el nuevo access token y reintentar la petición original
        const newToken = authService.getAccessToken();
        if (newToken && originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        
        console.log('✅ AuthService interceptor - Reintentando petición con nuevo token');
        return http(originalRequest);
      } catch (refreshError) {
        console.error('❌ AuthService interceptor - Refresh failed, logging out');
        authService.clearTokens();
        
        // Redirigir a login solo si estamos en el browser
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        
        return Promise.reject(refreshError instanceof Error ? refreshError : new Error('Refresh failed'));
      }
    }
    
    // Para otros errores 401 (después de retry) o errores diferentes, proceder normalmente
    if (error.response?.status === 401 && authService.isAuthenticated()) {
      console.log('🚪 AuthService interceptor - Session expired, logging out');
      authService.clearTokens();
    }
    
    // Preservar el error original con toda su información
    return Promise.reject(error instanceof Error ? error : new Error(error?.message || 'Unknown error'));
  }
);

export default authService;
