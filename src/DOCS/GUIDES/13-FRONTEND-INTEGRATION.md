# 🚀 Guía de Integración Frontend

## 🎯 Propósito de esta Guía

Esta guía está diseñada para facilitar la **implementación rápida y efectiva** de las mejoras del backend en tu frontend, con ejemplos prácticos y patrones recomendados.

## 📋 Checklist de Implementación Prioritaria

### ✅ **Semana 1: Fundamentos (CRÍTICO)**
- [ ] **Sistema de Autenticación**: JWT con interceptors automáticos
- [ ] **Manejo de Errores**: Centralizado con notificaciones user-friendly
- [ ] **APIs Base**: Configuración de Axios/Fetch con base URL
- [ ] **Widgets de Totales**: Migrar cálculos a APIs optimizadas

### ✅ **Semana 2: Dashboard Optimizado (ALTO IMPACTO)**
- [ ] **Dashboard Principal**: Un solo endpoint `/estadisticas/dashboard`
- [ ] **Estado de Pagos**: Widget tiempo real con auto-refresh
- [ ] **Autocompletado**: Inputs inteligentes para formularios
- [ ] **Cache Local**: Implementar cache con expiración

### ✅ **Semana 3: Performance Avanzada (OPTIMIZACIÓN)**
- [ ] **Field Selection**: Reducir bandwidth en 60%
- [ ] **ETags**: Cache HTTP inteligente
- [ ] **Infinite Scroll**: Paginación optimizada
- [ ] **Notificaciones**: Sistema tiempo real

## 🔧 Setup Inicial del Frontend

### 1. **Configuración de API Client**

#### Axios Setup (Recomendado)
```typescript
// api/client.ts
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

// Configuración base
const apiClient = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor para requests (agregar JWT automáticamente)
apiClient.interceptors.request.use(
    (config: AxiosRequestConfig) => {
        const token = localStorage.getItem('jwt_token');
        if (token) {
            config.headers = {
                ...config.headers,
                Authorization: `Bearer ${token}`,
            };
        }
        
        // Agregar timestamp para debugging
        config.headers['X-Request-Time'] = new Date().toISOString();
        
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor para responses (manejo automático de errores)
apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
        // Log de performance en desarrollo
        if (process.env.NODE_ENV === 'development') {
            const requestTime = response.config.headers['X-Request-Time'];
            const responseTime = new Date().getTime() - new Date(requestTime).getTime();
            console.log(`API ${response.config.method?.toUpperCase()} ${response.config.url}: ${responseTime}ms`);
        }
        return response;
    },
    (error) => {
        // Manejo centralizado de errores
        if (error.response?.status === 401) {
            // Token expirado
            localStorage.removeItem('jwt_token');
            window.location.href = '/login';
        } else if (error.response?.status === 403) {
            // Sin permisos
            showNotification('No tienes permisos para esta acción', 'error');
        } else if (error.response?.status >= 500) {
            // Error del servidor
            showNotification('Error del servidor. Inténtalo más tarde.', 'error');
        }
        
        return Promise.reject(error);
    }
);

export default apiClient;
```

#### Fetch Setup (Alternativa)
```typescript
// api/client.ts
class ApiClient {
    private baseURL: string;
    private defaultHeaders: Record<string, string>;
    
    constructor() {
        this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
        this.defaultHeaders = {
            'Content-Type': 'application/json',
        };
    }
    
    private getAuthHeaders(): Record<string, string> {
        const token = localStorage.getItem('jwt_token');
        return token ? { Authorization: `Bearer ${token}` } : {};
    }
    
    private async request<T>(
        endpoint: string, 
        options: RequestInit = {}
    ): Promise<T> {
        const url = `${this.baseURL}${endpoint}`;
        
        const config: RequestInit = {
            ...options,
            headers: {
                ...this.defaultHeaders,
                ...this.getAuthHeaders(),
                ...options.headers,
            },
        };
        
        try {
            const response = await fetch(url, config);
            
            // Manejo de errores HTTP
            if (!response.ok) {
                await this.handleHttpError(response);
            }
            
            return response.json();
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }
    
    private async handleHttpError(response: Response): Promise<never> {
        const errorData = await response.json().catch(() => ({}));
        
        switch (response.status) {
            case 401:
                localStorage.removeItem('jwt_token');
                window.location.href = '/login';
                break;
            case 403:
                throw new Error('No tienes permisos para esta acción');
            case 404:
                throw new Error('Recurso no encontrado');
            case 409:
                throw new Error(errorData.message || 'Conflicto de datos');
            case 422:
                throw new Error(errorData.message || 'Datos inválidos');
            default:
                throw new Error(errorData.message || 'Error del servidor');
        }
    }
    
    // Métodos HTTP
    async get<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint, { method: 'GET' });
    }
    
    async post<T>(endpoint: string, data: any): Promise<T> {
        return this.request<T>(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }
    
    async put<T>(endpoint: string, data: any): Promise<T> {
        return this.request<T>(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }
    
    async delete<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint, { method: 'DELETE' });
    }
}

export const apiClient = new ApiClient();
```

### 2. **Sistema de Autenticación Completo**

#### Auth Service
```typescript
// services/authService.ts
interface LoginCredentials {
    email: string;
    password: string;
}

interface LoginResponse {
    accessToken: string;
    userId: number;
    email: string;
    nombre: string;
    roles: string[];
}

interface User {
    id: number;
    email: string;
    nombre: string;
    roles: string[];
}

class AuthService {
    private readonly TOKEN_KEY = 'jwt_token';
    private readonly USER_KEY = 'user_data';
    
    async login(credentials: LoginCredentials): Promise<LoginResponse> {
        const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
        
        // Guardar token y datos del usuario
        localStorage.setItem(this.TOKEN_KEY, response.accessToken);
        localStorage.setItem(this.USER_KEY, JSON.stringify({
            id: response.userId,
            email: response.email,
            nombre: response.nombre,
            roles: response.roles
        }));
        
        return response;
    }
    
    logout(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        window.location.href = '/login';
    }
    
    getCurrentUser(): User | null {
        const userData = localStorage.getItem(this.USER_KEY);
        return userData ? JSON.parse(userData) : null;
    }
    
    getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }
    
    isAuthenticated(): boolean {
        const token = this.getToken();
        return token !== null && !this.isTokenExpired(token);
    }
    
    hasRole(role: string): boolean {
        const user = this.getCurrentUser();
        return user?.roles.includes(role) || false;
    }
    
    hasAnyRole(roles: string[]): boolean {
        return roles.some(role => this.hasRole(role));
    }
    
    private isTokenExpired(token: string): boolean {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.exp * 1000 < Date.now();
        } catch {
            return true;
        }
    }
    
    async getCurrentUserFromServer(): Promise<User> {
        const response = await apiClient.get<{
            authenticated: boolean;
            username: string;
            authorities: string[];
        }>('/auth/whoami');
        
        if (!response.authenticated) {
            throw new Error('No autenticado');
        }
        
        // Actualizar datos locales si es necesario
        return this.getCurrentUser()!;
    }
}

export const authService = new AuthService();
```

#### React Auth Context
```typescript
// contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => void;
    hasRole: (role: string) => boolean;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        initializeAuth();
    }, []);
    
    const initializeAuth = async () => {
        try {
            if (authService.isAuthenticated()) {
                const userData = authService.getCurrentUser();
                setUser(userData);
                
                // Verificar con el servidor (opcional)
                try {
                    await authService.getCurrentUserFromServer();
                } catch (error) {
                    // Token inválido, limpiar
                    authService.logout();
                }
            }
        } catch (error) {
            console.error('Error inicializando auth:', error);
        } finally {
            setLoading(false);
        }
    };
    
    const login = async (credentials: LoginCredentials) => {
        setLoading(true);
        try {
            const response = await authService.login(credentials);
            const userData: User = {
                id: response.userId,
                email: response.email,
                nombre: response.nombre,
                roles: response.roles
            };
            setUser(userData);
        } finally {
            setLoading(false);
        }
    };
    
    const logout = () => {
        authService.logout();
        setUser(null);
    };
    
    const hasRole = (role: string): boolean => {
        return user?.roles.includes(role) || false;
    };
    
    const value: AuthContextType = {
        user,
        loading,
        login,
        logout,
        hasRole,
        isAuthenticated: !!user
    };
    
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
```

### 3. **Servicios Optimizados por Dominio**

#### Contenedores Service
```typescript
// services/contenedorService.ts
interface ContenedorListParams {
    page?: number;
    pageSize?: number;
    sort?: string;
    codigo?: string;
    navieraId?: number;
    estado?: string;
    desde?: string;
    hasta?: string;
}

interface PagedResponse<T> {
    data: T[];
    meta: {
        page: number;
        pageSize: number;
        totalElements: number;
        totalPages: number;
        hasNext: boolean;
        hasPrevious: boolean;
    };
}

class ContenedorService {
    private readonly basePath = '/contenedores';
    
    async list(params: ContenedorListParams = {}): Promise<PagedResponse<Contenedor>> {
        const searchParams = new URLSearchParams();
        
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.set(key, value.toString());
            }
        });
        
        const url = `${this.basePath}?${searchParams.toString()}`;
        return apiClient.get<PagedResponse<Contenedor>>(url);
    }
    
    async getById(id: number): Promise<Contenedor> {
        return apiClient.get<Contenedor>(`${this.basePath}/${id}`);
    }
    
    async getWithRelations(
        id: number, 
        fields?: string[]
    ): Promise<ContenedorWithRelations> {
        let url = `${this.basePath}/${id}/with-relations`;
        
        if (fields && fields.length > 0) {
            url += `?fields=${fields.join(',')}`;
        }
        
        return apiClient.get<ContenedorWithRelations>(url);
    }
    
    async searchByCodigo(codigo: string): Promise<Contenedor> {
        if (!codigo || codigo.length !== 11) {
            throw new Error('Código debe tener 11 caracteres');
        }
        
        return apiClient.get<Contenedor>(`${this.basePath}/buscar/${codigo.toUpperCase()}`);
    }
    
    async create(data: CreateContenedorDto): Promise<Contenedor> {
        // Validación local
        this.validateCreateData(data);
        
        return apiClient.post<Contenedor>(this.basePath, data);
    }
    
    async update(id: number, data: UpdateContenedorDto): Promise<Contenedor> {
        return apiClient.put<Contenedor>(`${this.basePath}/${id}`, data);
    }
    
    async delete(id: number): Promise<void> {
        await apiClient.delete(`${this.basePath}/${id}`);
    }
    
    private validateCreateData(data: CreateContenedorDto): void {
        if (!data.codigo || !/^[A-Z]{4}[0-9]{7}$/.test(data.codigo)) {
            throw new Error('Código debe seguir formato ISO 6346');
        }
        
        if (!data.navieraId || data.navieraId <= 0) {
            throw new Error('Debe seleccionar una naviera válida');
        }
    }
}

export const contenedorService = new ContenedorService();
```

#### Estadísticas Service
```typescript
// services/estadisticasService.ts
interface DashboardParams {
    desde?: string;
    hasta?: string;
    compararCon?: string;
    incluirProyecciones?: boolean;
}

interface DashboardData {
    fechaGeneracion: string;
    resumenGeneral: {
        totalContenedores: number;
        contenedoresActivos: number;
        gastosTotal: Record<string, number>;
        ingresosTotal: Record<string, number>;
        margenTotal: Record<string, number>;
        pagosPendientes: number;
    };
    // ... resto de la interfaz
}

class EstadisticasService {
    private cache = new Map<string, { data: any; timestamp: number }>();
    private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos
    
    async getDashboard(params: DashboardParams = {}): Promise<DashboardData> {
        const cacheKey = this.buildCacheKey('dashboard', params);
        
        // Verificar cache local
        const cached = this.cache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
            return cached.data;
        }
        
        // Construir query string
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) {
                searchParams.set(key, value.toString());
            }
        });
        
        const url = `/estadisticas/dashboard?${searchParams.toString()}`;
        const data = await apiClient.get<DashboardData>(url);
        
        // Guardar en cache
        this.cache.set(cacheKey, {
            data,
            timestamp: Date.now()
        });
        
        return data;
    }
    
    async getTotalesGastosPorMoneda(
        filtros: any = {}
    ): Promise<Record<string, number>> {
        const searchParams = new URLSearchParams();
        Object.entries(filtros).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                searchParams.set(key, value.toString());
            }
        });
        
        const url = `/gastos/totales-moneda?${searchParams.toString()}`;
        return apiClient.get<Record<string, number>>(url);
    }
    
    async getEstadosPagos(): Promise<any> {
        const cacheKey = 'estados-pagos';
        const cached = this.cache.get(cacheKey);
        
        // Cache más corto para datos críticos (30 segundos)
        if (cached && Date.now() - cached.timestamp < 30000) {
            return cached.data;
        }
        
        const data = await apiClient.get('/pagos/estados-contadores');
        
        this.cache.set(cacheKey, {
            data,
            timestamp: Date.now()
        });
        
        return data;
    }
    
    invalidateCache(pattern?: string): void {
        if (pattern) {
            // Invalidar caches que coincidan con el patrón
            for (const key of this.cache.keys()) {
                if (key.includes(pattern)) {
                    this.cache.delete(key);
                }
            }
        } else {
            // Limpiar todo el cache
            this.cache.clear();
        }
    }
    
    private buildCacheKey(endpoint: string, params: any): string {
        return `${endpoint}_${JSON.stringify(params)}`;
    }
}

export const estadisticasService = new EstadisticasService();
```

## 🎨 Componentes UI Optimizados

### 📊 **Dashboard Principal**

```typescript
// components/Dashboard/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { estadisticasService } from '../../services/estadisticasService';

const Dashboard: React.FC = () => {
    const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [dateRange, setDateRange] = useState({
        desde: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 días atrás
        hasta: new Date()
    });
    
    useEffect(() => {
        loadDashboard();
    }, [dateRange]);
    
    const loadDashboard = async () => {
        setLoading(true);
        setError(null);
        
        try {
            const data = await estadisticasService.getDashboard({
                desde: dateRange.desde.toISOString(),
                hasta: dateRange.hasta.toISOString(),
                incluirProyecciones: true
            });
            setDashboardData(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error cargando dashboard');
            console.error('Error cargando dashboard:', err);
        } finally {
            setLoading(false);
        }
    };
    
    const handleRefresh = () => {
        // Invalidar cache y recargar
        estadisticasService.invalidateCache('dashboard');
        loadDashboard();
    };
    
    if (loading) return <DashboardSkeleton />;
    if (error) return <ErrorState message={error} onRetry={loadDashboard} />;
    if (!dashboardData) return <EmptyState />;
    
    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1>Dashboard Principal</h1>
                <div className="dashboard-controls">
                    <DateRangePicker
                        value={dateRange}
                        onChange={setDateRange}
                        maxDate={new Date()}
                    />
                    <button onClick={handleRefresh} className="refresh-btn">
                        🔄 Actualizar
                    </button>
                </div>
            </div>
            
            {/* Métricas principales */}
            <div className="metrics-grid">
                <MetricCard
                    title="Total Contenedores"
                    value={dashboardData.resumenGeneral.totalContenedores}
                    change={dashboardData.comparativaPeriodoAnterior?.contenedores}
                    format="number"
                />
                
                <MetricCard
                    title="Gastos PEN"
                    value={dashboardData.resumenGeneral.gastosTotal.PEN}
                    format="currency"
                    currency="PEN"
                />
                
                <MetricCard
                    title="Ingresos USD"
                    value={dashboardData.resumenGeneral.ingresosTotal.USD}
                    format="currency"
                    currency="USD"
                />
                
                <MetricCard
                    title="Margen Total"
                    value={dashboardData.resumenGeneral.margenTotal.PEN}
                    format="currency"
                    currency="PEN"
                    color={dashboardData.resumenGeneral.margenTotal.PEN > 0 ? 'success' : 'danger'}
                />
            </div>
            
            {/* Alertas críticas */}
            {dashboardData.alertas && dashboardData.alertas.length > 0 && (
                <AlertasPanel alertas={dashboardData.alertas} />
            )}
            
            {/* Gráficos principales */}
            <div className="charts-grid">
                <div className="chart-container">
                    <h3>Contenedores por Estado</h3>
                    <ContenedoresPorEstadoChart
                        data={dashboardData.contenedores.porEstado}
                    />
                </div>
                
                <div className="chart-container">
                    <h3>Tendencia de Gastos</h3>
                    <GastosTendenciaChart
                        data={dashboardData.gastos.tendenciaMensual}
                    />
                </div>
                
                <div className="chart-container">
                    <h3>Top Proveedores</h3>
                    <TopProveedoresChart
                        data={dashboardData.gastos.topProveedores}
                        limit={5}
                    />
                </div>
            </div>
            
            {/* Widgets de actividad reciente */}
            <div className="activity-grid">
                <ProximasLlegadas
                    llegadas={dashboardData.contenedores.llegadasProximas}
                />
                
                <PagosVencimientos
                    pagos={dashboardData.pagos.proximosVencimientos}
                />
            </div>
        </div>
    );
};

export default Dashboard;
```

### 🎯 **Componente MetricCard Reutilizable**

```typescript
// components/Dashboard/MetricCard.tsx
import React from 'react';

interface MetricCardProps {
    title: string;
    value: number;
    format?: 'number' | 'currency' | 'percentage';
    currency?: 'PEN' | 'USD' | 'EUR';
    color?: 'primary' | 'success' | 'warning' | 'danger';
    change?: {
        diferencia: number;
        porcentaje: number;
    };
    onClick?: () => void;
}

const MetricCard: React.FC<MetricCardProps> = ({
    title,
    value,
    format = 'number',
    currency = 'PEN',
    color = 'primary',
    change,
    onClick
}) => {
    const formatValue = (val: number): string => {
        switch (format) {
            case 'currency':
                return new Intl.NumberFormat('es-PE', {
                    style: 'currency',
                    currency: currency,
                    minimumFractionDigits: 2
                }).format(val);
            
            case 'percentage':
                return `${val.toFixed(1)}%`;
            
            default:
                return new Intl.NumberFormat('es-PE').format(val);
        }
    };
    
    const getChangeColor = (percentage: number): string => {
        if (percentage > 0) return 'text-success';
        if (percentage < 0) return 'text-danger';
        return 'text-muted';
    };
    
    const getChangeIcon = (percentage: number): string => {
        if (percentage > 0) return '↗️';
        if (percentage < 0) return '↘️';
        return '➡️';
    };
    
    return (
        <div 
            className={`metric-card metric-card--${color} ${onClick ? 'metric-card--clickable' : ''}`}
            onClick={onClick}
        >
            <div className="metric-card__header">
                <h3 className="metric-card__title">{title}</h3>
            </div>
            
            <div className="metric-card__body">
                <div className="metric-card__value">
                    {formatValue(value)}
                </div>
                
                {change && (
                    <div className={`metric-card__change ${getChangeColor(change.porcentaje)}`}>
                        <span className="metric-card__change-icon">
                            {getChangeIcon(change.porcentaje)}
                        </span>
                        <span className="metric-card__change-text">
                            {change.porcentaje > 0 ? '+' : ''}{change.porcentaje.toFixed(1)}%
                        </span>
                        <span className="metric-card__change-detail">
                            ({formatValue(change.diferencia)})
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MetricCard;
```

### 🔄 **Hook para Auto-refresh**

```typescript
// hooks/useAutoRefresh.ts
import { useEffect, useCallback, useRef } from 'react';

interface UseAutoRefreshOptions {
    interval: number;          // Intervalo en ms
    enabled: boolean;          // Si está habilitado
    onRefresh: () => void;     // Función a ejecutar
    dependencies?: any[];      // Dependencias que resetean el timer
}

export const useAutoRefresh = ({
    interval,
    enabled,
    onRefresh,
    dependencies = []
}: UseAutoRefreshOptions) => {
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const callbackRef = useRef(onRefresh);
    
    // Actualizar callback ref cuando cambie
    callbackRef.current = onRefresh;
    
    const startTimer = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }
        
        if (enabled) {
            intervalRef.current = setInterval(() => {
                callbackRef.current();
            }, interval);
        }
    }, [interval, enabled]);
    
    const stopTimer = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);
    
    const resetTimer = useCallback(() => {
        startTimer();
    }, [startTimer]);
    
    // Iniciar/detener timer cuando cambien las opciones
    useEffect(() => {
        startTimer();
        return stopTimer;
    }, [startTimer, stopTimer]);
    
    // Resetear timer cuando cambien las dependencias
    useEffect(() => {
        resetTimer();
    }, dependencies);
    
    // Pausar cuando la pestaña no está visible
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                stopTimer();
            } else {
                startTimer();
            }
        };
        
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [startTimer, stopTimer]);
    
    return { resetTimer, stopTimer };
};

// Uso en componente
const EstadosPagosWidget: React.FC = () => {
    const [estados, setEstados] = useState<any>({});
    const [loading, setLoading] = useState(true);
    
    const loadEstados = useCallback(async () => {
        try {
            const data = await estadisticasService.getEstadosPagos();
            setEstados(data);
        } catch (error) {
            console.error('Error cargando estados:', error);
        } finally {
            setLoading(false);
        }
    }, []);
    
    // Auto-refresh cada 30 segundos
    useAutoRefresh({
        interval: 30000,
        enabled: true,
        onRefresh: loadEstados
    });
    
    useEffect(() => {
        loadEstados();
    }, [loadEstados]);
    
    // ... resto del componente
};
```

## ⚡ Optimizaciones de Performance

### 🔄 **React Query Integration**

```typescript
// hooks/useContenedores.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export const useContenedores = (params: ContenedorListParams) => {
    return useQuery({
        queryKey: ['contenedores', params],
        queryFn: () => contenedorService.list(params),
        staleTime: 5 * 60 * 1000,    // 5 minutos
        gcTime: 10 * 60 * 1000,      // 10 minutos
        retry: 2,
        retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    });
};

export const useCreateContenedor = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: contenedorService.create,
        onSuccess: (newContenedor) => {
            // Invalidar lista de contenedores
            queryClient.invalidateQueries({ queryKey: ['contenedores'] });
            
            // Agregar optimísticamente a las listas existentes
            queryClient.setQueryData(['contenedores'], (oldData: any) => {
                if (!oldData) return oldData;
                
                return {
                    ...oldData,
                    data: [newContenedor, ...oldData.data],
                    meta: {
                        ...oldData.meta,
                        totalElements: oldData.meta.totalElements + 1
                    }
                };
            });
        }
    });
};

export const useUpdateContenedor = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: UpdateContenedorDto }) =>
            contenedorService.update(id, data),
        
        onMutate: async ({ id, data }) => {
            // Cancelar queries en curso
            await queryClient.cancelQueries({ queryKey: ['contenedores'] });
            
            // Snapshot del estado anterior
            const previousData = queryClient.getQueryData(['contenedores']);
            
            // Actualización optimista
            queryClient.setQueryData(['contenedores'], (old: any) => {
                if (!old) return old;
                
                return {
                    ...old,
                    data: old.data.map((item: Contenedor) =>
                        item.id === id ? { ...item, ...data } : item
                    )
                };
            });
            
            return { previousData };
        },
        
        onError: (err, variables, context) => {
            // Revertir en caso de error
            if (context?.previousData) {
                queryClient.setQueryData(['contenedores'], context.previousData);
            }
        },
        
        onSettled: () => {
            // Refrescar después de la mutación
            queryClient.invalidateQueries({ queryKey: ['contenedores'] });
        }
    });
};
```

### 🎯 **Virtual Scrolling para Listas Grandes**

```typescript
// components/ContenedorList/VirtualizedContenedorList.tsx
import React, { useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';
import InfiniteLoader from 'react-window-infinite-loader';

interface VirtualizedContenedorListProps {
    contenedores: Contenedor[];
    loading: boolean;
    hasNextPage: boolean;
    onLoadMore: () => void;
    onItemClick: (contenedor: Contenedor) => void;
}

const VirtualizedContenedorList: React.FC<VirtualizedContenedorListProps> = ({
    contenedores,
    loading,
    hasNextPage,
    onLoadMore,
    onItemClick
}) => {
    const itemCount = hasNextPage ? contenedores.length + 1 : contenedores.length;
    
    const isItemLoaded = (index: number) => !!contenedores[index];
    
    const ItemRenderer = ({ index, style }: { index: number; style: any }) => {
        const contenedor = contenedores[index];
        
        if (!contenedor) {
            return (
                <div style={style} className="contenedor-item contenedor-item--loading">
                    <div className="loading-skeleton" />
                </div>
            );
        }
        
        return (
            <div
                style={style}
                className="contenedor-item"
                onClick={() => onItemClick(contenedor)}
            >
                <div className="contenedor-item__code">{contenedor.codigo}</div>
                <div className="contenedor-item__status">
                    <span className={`status-badge status-badge--${contenedor.estado.toLowerCase()}`}>
                        {contenedor.estado}
                    </span>
                </div>
                <div className="contenedor-item__naviera">
                    {contenedor.naviera?.nombre}
                </div>
                <div className="contenedor-item__eta">
                    {contenedor.eta ? new Date(contenedor.eta).toLocaleDateString() : '-'}
                </div>
            </div>
        );
    };
    
    return (
        <div className="virtualized-list">
            <InfiniteLoader
                isItemLoaded={isItemLoaded}
                itemCount={itemCount}
                loadMoreItems={onLoadMore}
            >
                {({ onItemsRendered, ref }) => (
                    <List
                        ref={ref}
                        height={600}
                        itemCount={itemCount}
                        itemSize={80}
                        onItemsRendered={onItemsRendered}
                    >
                        {ItemRenderer}
                    </List>
                )}
            </InfiniteLoader>
        </div>
    );
};

export default VirtualizedContenedorList;
```

## 🎯 Patrones de Implementación Recomendados

### 1. **Componentización Gradual**
```
Week 1: Migrar widgets críticos (totales, contadores)
Week 2: Dashboard principal con datos optimizados
Week 3: Listas con paginación y filtros avanzados
Week 4: Formularios con autocompletado inteligente
```

### 2. **Estrategia de Cache**
```typescript
// Niveles de cache
const cacheStrategies = {
    critical: 30000,      // 30s - datos críticos (pagos pendientes)
    dashboard: 300000,    // 5min - métricas dashboard
    lists: 600000,        // 10min - listas de datos
    catalogs: 1800000,    // 30min - catálogos (navieras, categorías)
};
```

### 3. **Error Boundaries**
```typescript
// components/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }
    
    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }
    
    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        
        // Reportar a servicio de monitoreo (ej: Sentry)
        if (process.env.NODE_ENV === 'production') {
            // reportError(error, errorInfo);
        }
    }
    
    render() {
        if (this.state.hasError) {
            return this.props.fallback || (
                <div className="error-boundary">
                    <h2>Algo salió mal</h2>
                    <details>
                        {this.state.error?.message}
                    </details>
                    <button onClick={() => this.setState({ hasError: false })}>
                        Intentar de nuevo
                    </button>
                </div>
            );
        }
        
        return this.props.children;
    }
}

export default ErrorBoundary;
```

---

**🎯 Esta guía te proporciona todo lo necesario para implementar las mejoras del backend de manera eficiente y escalable. Comienza por los fundamentos y progresa gradualmente hacia las optimizaciones avanzadas.**
