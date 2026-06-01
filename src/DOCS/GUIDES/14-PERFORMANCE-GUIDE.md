# 🚀 Guía de Performance y Optimización

## 🎯 Objetivos de Performance

### 📊 **Métricas Objetivo**
- **Tiempo de respuesta API**: < 200ms (95 percentil)
- **Tiempo de carga inicial**: < 3 segundos
- **Bandwidth reduction**: 60% mediante field selection
- **Cache hit ratio**: > 80% para datos estáticos
- **Bundle size**: < 2MB inicial, < 500KB por ruta

### 🏆 **Beneficios Esperados**
- ⚡ **5x más rápido**: Dashboard carga en 1s vs 5s actual
- 📉 **60% menos datos**: Field selection reduce payload
- 🔄 **Tiempo real**: Updates automáticos sin refresh manual
- 📱 **Mejor UX**: Loading states y skeleton screens

## 🔧 Optimizaciones del Backend

### 1. **Field Selection Implementation**

#### Query Parameter Pattern
```javascript
// ❌ Mal - descarga todo
const contenedores = await api.get('/contenedores');

// ✅ Bueno - solo campos necesarios
const contenedores = await api.get('/contenedores?fields=id,codigo,estado,naviera.nombre');

// ✅ Excelente - diferentes views según contexto
const views = {
    list: 'id,codigo,estado,naviera.nombre,eta',
    card: 'id,codigo,estado,naviera.nombre,ubicacion',
    detail: 'id,codigo,estado,naviera,contenido,gastos.total,ingresos.total'
};

const contenedores = await api.get(`/contenedores?fields=${views.list}`);
```

#### Frontend Field Selection Helper
```typescript
// utils/fieldSelection.ts
interface FieldConfig {
    [key: string]: string[];
}

const FIELD_CONFIGS: FieldConfig = {
    // Vistas para Contenedores
    'contenedores-list': [
        'id', 'codigo', 'estado', 'naviera.nombre', 'eta', 'ubicacion'
    ],
    'contenedores-card': [
        'id', 'codigo', 'estado', 'naviera.nombre', 'naviera.logo',
        'eta', 'ubicacion', 'contenido.totalItems'
    ],
    'contenedores-detail': [
        'id', 'codigo', 'estado', 'descripcion', 'naviera',
        'contenido', 'ubicacion', 'documentos',
        'gastos.id', 'gastos.monto', 'gastos.moneda', 'gastos.categoria.nombre',
        'ingresos.id', 'ingresos.monto', 'ingresos.moneda'
    ],
    
    // Vistas para Dashboard
    'dashboard-metrics': [
        'totalContenedores', 'contenedoresActivos',
        'gastosTotal', 'ingresosTotal', 'margenTotal'
    ],
    'dashboard-charts': [
        'contenedores.porEstado', 'gastos.tendenciaMensual',
        'gastos.topProveedores'
    ],
    
    // Vistas para Formularios
    'proveedor-autocomplete': [
        'id', 'nombre', 'email', 'activo'
    ],
    'naviera-select': [
        'id', 'nombre', 'codigo', 'logo'
    ]
};

export class FieldSelector {
    static getFields(view: string): string {
        const fields = FIELD_CONFIGS[view];
        if (!fields) {
            console.warn(`Vista '${view}' no encontrada, usando campos por defecto`);
            return '';
        }
        return fields.join(',');
    }
    
    static buildUrl(baseUrl: string, view: string, extraParams?: Record<string, any>): string {
        const url = new URL(baseUrl, window.location.origin);
        
        // Agregar field selection
        const fields = this.getFields(view);
        if (fields) {
            url.searchParams.set('fields', fields);
        }
        
        // Agregar parámetros extra
        if (extraParams) {
            Object.entries(extraParams).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    url.searchParams.set(key, value.toString());
                }
            });
        }
        
        return url.pathname + url.search;
    }
}

// Uso en servicios
class ContenedorService {
    async list(params: any = {}, view = 'contenedores-list') {
        const url = FieldSelector.buildUrl('/contenedores', view, params);
        return apiClient.get(url);
    }
    
    async getForCard(id: number) {
        const url = FieldSelector.buildUrl(`/contenedores/${id}`, 'contenedores-card');
        return apiClient.get(url);
    }
    
    async getForDetail(id: number) {
        const url = FieldSelector.buildUrl(`/contenedores/${id}`, 'contenedores-detail');
        return apiClient.get(url);
    }
}
```

### 2. **ETags y Cache HTTP**

#### Service Worker para Cache Inteligente
```typescript
// public/sw.js
const CACHE_VERSION = 'v1.2.0';
const CACHE_NAMES = {
    static: `static-${CACHE_VERSION}`,
    api: `api-${CACHE_VERSION}`,
    images: `images-${CACHE_VERSION}`
};

// Estrategias de cache por tipo de recurso
const CACHE_STRATEGIES = {
    // Cache first para recursos estáticos
    static: ['\.js$', '\.css$', '\.woff2?$'],
    
    // Network first con fallback para APIs
    api: ['/api/', '/contenedores', '/gastos', '/estadisticas'],
    
    // Stale while revalidate para imágenes
    images: ['\.jpg$', '\.png$', '\.svg$', '\.webp$']
};

self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    
    // APIs con ETags
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(handleApiRequest(event.request));
        return;
    }
    
    // Recursos estáticos
    if (CACHE_STRATEGIES.static.some(pattern => url.pathname.match(pattern))) {
        event.respondWith(cacheFirst(event.request, CACHE_NAMES.static));
        return;
    }
    
    // Default: network first
    event.respondWith(networkFirst(event.request));
});

async function handleApiRequest(request) {
    const cache = await caches.open(CACHE_NAMES.api);
    const cachedResponse = await cache.match(request);
    
    // Si tenemos respuesta en cache, verificar ETag
    if (cachedResponse) {
        const etag = cachedResponse.headers.get('ETag');
        
        if (etag) {
            // Hacer request condicional
            const conditionalRequest = new Request(request, {
                headers: {
                    ...request.headers,
                    'If-None-Match': etag
                }
            });
            
            try {
                const networkResponse = await fetch(conditionalRequest);
                
                if (networkResponse.status === 304) {
                    // Not Modified - usar cache
                    return cachedResponse;
                } else {
                    // Contenido actualizado - guardar y retornar
                    cache.put(request, networkResponse.clone());
                    return networkResponse;
                }
            } catch (error) {
                // Error de red - usar cache como fallback
                return cachedResponse;
            }
        }
    }
    
    // No hay cache o no hay ETag - request normal
    try {
        const response = await fetch(request);
        
        if (response.ok && response.headers.get('ETag')) {
            cache.put(request, response.clone());
        }
        
        return response;
    } catch (error) {
        // Si hay error y tenemos cache, usarlo
        return cachedResponse || new Response('Offline', { status: 503 });
    }
}
```

#### React Hook para Cache con ETags
```typescript
// hooks/useCachedApi.ts
import { useState, useEffect, useCallback } from 'react';

interface CacheEntry<T> {
    data: T;
    etag: string;
    timestamp: number;
}

interface UseCachedApiOptions {
    maxAge?: number;        // Tiempo máximo en cache (ms)
    staleWhileRevalidate?: boolean;  // Retornar datos stale mientras revalida
}

export function useCachedApi<T>(
    url: string,
    options: UseCachedApiOptions = {}
) {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const { maxAge = 5 * 60 * 1000, staleWhileRevalidate = true } = options;
    
    const fetchData = useCallback(async (force = false) => {
        const cacheKey = `cache_${btoa(url)}`;
        const cached = localStorage.getItem(cacheKey);
        
        let cachedEntry: CacheEntry<T> | null = null;
        if (cached) {
            try {
                cachedEntry = JSON.parse(cached);
            } catch (e) {
                localStorage.removeItem(cacheKey);
            }
        }
        
        // Verificar si el cache es válido
        const isStale = cachedEntry && 
            (Date.now() - cachedEntry.timestamp > maxAge);
        
        // Si no es force y tenemos datos válidos, usarlos
        if (!force && cachedEntry && !isStale) {
            setData(cachedEntry.data);
            setLoading(false);
            return;
        }
        
        // Si es stale pero staleWhileRevalidate está activo, mostrar datos antiguos
        if (isStale && staleWhileRevalidate && cachedEntry) {
            setData(cachedEntry.data);
            setLoading(false);
        }
        
        try {
            const headers: HeadersInit = {};
            
            // Agregar ETag condicional si existe
            if (cachedEntry?.etag) {
                headers['If-None-Match'] = cachedEntry.etag;
            }
            
            const response = await fetch(url, { headers });
            
            if (response.status === 304) {
                // Not Modified - actualizar timestamp del cache
                if (cachedEntry) {
                    const updatedEntry: CacheEntry<T> = {
                        ...cachedEntry,
                        timestamp: Date.now()
                    };
                    localStorage.setItem(cacheKey, JSON.stringify(updatedEntry));
                }
                setError(null);
                return;
            }
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const newData = await response.json();
            const etag = response.headers.get('ETag');
            
            // Guardar en cache
            if (etag) {
                const newEntry: CacheEntry<T> = {
                    data: newData,
                    etag,
                    timestamp: Date.now()
                };
                localStorage.setItem(cacheKey, JSON.stringify(newEntry));
            }
            
            setData(newData);
            setError(null);
            
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
            setError(errorMessage);
            
            // Si hay error y no tenemos datos, mantener loading
            if (!data) {
                setLoading(false);
            }
        }
    }, [url, maxAge, staleWhileRevalidate]);
    
    const invalidate = useCallback(() => {
        const cacheKey = `cache_${btoa(url)}`;
        localStorage.removeItem(cacheKey);
        fetchData(true);
    }, [url, fetchData]);
    
    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    return {
        data,
        loading,
        error,
        refetch: () => fetchData(true),
        invalidate
    };
}

// Uso en componente
const DashboardMetrics: React.FC = () => {
    const { data, loading, error, refetch } = useCachedApi<DashboardData>(
        '/api/estadisticas/dashboard',
        {
            maxAge: 2 * 60 * 1000,           // 2 minutos
            staleWhileRevalidate: true        // Mostrar datos stale mientras revalida
        }
    );
    
    if (loading && !data) return <MetricsSkeleton />;
    if (error && !data) return <ErrorState onRetry={refetch} />;
    
    return (
        <div className="dashboard-metrics">
            {data && <MetricsDisplay data={data} />}
            {loading && <div className="updating-indicator">Actualizando...</div>}
        </div>
    );
};
```

### 3. **Optimización de Queries del Backend**

#### Repository con Queries Optimizadas
```java
// ContenedorRepository.java
@Repository
public interface ContenedorRepository extends JpaRepository<ContenedorEntity, Long> {
    
    // Query básica con join fetch para evitar N+1
    @Query("""
        SELECT c FROM ContenedorEntity c
        LEFT JOIN FETCH c.naviera n
        WHERE (:codigo IS NULL OR c.codigo LIKE %:codigo%)
        AND (:navieraId IS NULL OR c.naviera.id = :navieraId)
        AND (:estado IS NULL OR c.estado = :estado)
        ORDER BY c.fechaCreacion DESC
    """)
    Page<ContenedorEntity> findAllOptimized(
        @Param("codigo") String codigo,
        @Param("navieraId") Long navieraId,
        @Param("estado") String estado,
        Pageable pageable
    );
    
    // Query para dashboard con agregaciones
    @Query("""
        SELECT new com.sncontenedores.dto.ContenedorStatsDto(
            COUNT(c.id),
            COUNT(CASE WHEN c.estado = 'EN_TRANSITO' THEN 1 END),
            COUNT(CASE WHEN c.estado = 'EN_PUERTO' THEN 1 END),
            COUNT(CASE WHEN c.estado = 'ENTREGADO' THEN 1 END)
        )
        FROM ContenedorEntity c
        WHERE c.fechaCreacion BETWEEN :desde AND :hasta
    """)
    ContenedorStatsDto getEstadisticas(
        @Param("desde") LocalDateTime desde,
        @Param("hasta") LocalDateTime hasta
    );
    
    // Query con proyección para listados
    @Query("""
        SELECT new com.sncontenedores.dto.ContenedorListDto(
            c.id, c.codigo, c.estado, n.nombre, c.eta, c.ubicacion
        )
        FROM ContenedorEntity c
        LEFT JOIN c.naviera n
        WHERE (:filtros)
        ORDER BY c.fechaCreacion DESC
    """)
    Page<ContenedorListDto> findForList(Pageable pageable);
    
    // Query para autocompletado
    @Query("""
        SELECT DISTINCT c.codigo
        FROM ContenedorEntity c
        WHERE c.codigo LIKE :prefix%
        ORDER BY c.codigo
    """)
    List<String> findCodigosLike(@Param("prefix") String prefix, Pageable pageable);
}
```

#### Service con Cache y Optimizaciones
```java
// ContenedorService.java
@Service
@Transactional(readOnly = true)
public class ContenedorService {
    
    @Autowired
    private ContenedorRepository repository;
    
    @Autowired
    private RedisTemplate<String, Object> redisTemplate;
    
    // Cache para estadísticas (5 minutos)
    @Cacheable(value = "contenedor-stats", key = "#desde.toString() + '_' + #hasta.toString()")
    public ContenedorStatsDto getEstadisticas(LocalDateTime desde, LocalDateTime hasta) {
        return repository.getEstadisticas(desde, hasta);
    }
    
    // Cache para autocompletado (30 minutos)
    @Cacheable(value = "contenedor-codigos", key = "#prefix")
    public List<String> getCodigosAutocompletado(String prefix) {
        if (prefix.length() < 2) {
            return Collections.emptyList();
        }
        
        Pageable limit = PageRequest.of(0, 10);
        return repository.findCodigosLike(prefix.toUpperCase(), limit);
    }
    
    // Método principal con field selection
    public Page<ContenedorResponseDto> findAll(
            ContenedorSearchCriteria criteria,
            Pageable pageable,
            Set<String> fields) {
        
        // Determinar qué queries usar según los campos requeridos
        if (isListView(fields)) {
            Page<ContenedorListDto> listResults = repository.findForList(pageable);
            return listResults.map(this::convertToResponse);
        }
        
        // Query completa con lazy loading controlado
        Page<ContenedorEntity> entities = repository.findAllOptimized(
            criteria.getCodigo(),
            criteria.getNavieraId(),
            criteria.getEstado(),
            pageable
        );
        
        return entities.map(entity -> convertToResponse(entity, fields));
    }
    
    private boolean isListView(Set<String> fields) {
        Set<String> listFields = Set.of("id", "codigo", "estado", "naviera.nombre", "eta", "ubicacion");
        return fields.isEmpty() || listFields.containsAll(fields);
    }
    
    private ContenedorResponseDto convertToResponse(ContenedorEntity entity, Set<String> fields) {
        ContenedorResponseDto dto = new ContenedorResponseDto();
        
        // Mapear solo campos solicitados
        if (fields.isEmpty() || fields.contains("id")) {
            dto.setId(entity.getId());
        }
        
        if (fields.isEmpty() || fields.contains("codigo")) {
            dto.setCodigo(entity.getCodigo());
        }
        
        // ... resto del mapeo condicional
        
        // Cargar relaciones solo si se solicitan
        if (fields.contains("gastos.total")) {
            Double total = entity.getGastos().stream()
                .mapToDouble(g -> g.getMonto().doubleValue())
                .sum();
            dto.setGastosTotal(total);
        }
        
        return dto;
    }
}
```

## 🎨 Optimizaciones del Frontend

### 1. **Code Splitting y Lazy Loading**

#### Route-based Code Splitting
```typescript
// App.tsx
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

// Lazy loading de páginas
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Contenedores = lazy(() => import('./pages/Contenedores'));
const ContenedorDetail = lazy(() => import('./pages/ContenedorDetail'));
const Gastos = lazy(() => import('./pages/Gastos'));
const Proveedores = lazy(() => import('./pages/Proveedores'));

// Componente de loading global
const PageLoader = () => (
    <div className="page-loader">
        <div className="spinner" />
        <p>Cargando...</p>
    </div>
);

function App() {
    return (
        <Routes>
            <Route path="/" element={
                <Suspense fallback={<PageLoader />}>
                    <Dashboard />
                </Suspense>
            } />
            
            <Route path="/contenedores" element={
                <Suspense fallback={<PageLoader />}>
                    <Contenedores />
                </Suspense>
            } />
            
            <Route path="/contenedores/:id" element={
                <Suspense fallback={<PageLoader />}>
                    <ContenedorDetail />
                </Suspense>
            } />
            
            {/* Preload rutas probables */}
            <Route path="/gastos" element={
                <Suspense fallback={<PageLoader />}>
                    <Gastos />
                </Suspense>
            } />
        </Routes>
    );
}

// Preload de rutas basado en navegación del usuario
export const preloadRoute = (routeName: string) => {
    const routes = {
        dashboard: () => import('./pages/Dashboard'),
        contenedores: () => import('./pages/Contenedores'),
        gastos: () => import('./pages/Gastos'),
        proveedores: () => import('./pages/Proveedores'),
    };
    
    if (routes[routeName]) {
        routes[routeName]();
    }
};

// Hook para preload en hover
export const usePreloadOnHover = () => {
    return useCallback((route: string) => {
        const timeoutId = setTimeout(() => preloadRoute(route), 300);
        return () => clearTimeout(timeoutId);
    }, []);
};
```

#### Component-level Code Splitting
```typescript
// components/Charts/LazyCharts.tsx
import { lazy, ComponentType } from 'react';

// Lazy loading de componentes pesados
const AdvancedChart = lazy(() => import('./AdvancedChart'));
const DataTable = lazy(() => import('./DataTable'));
const ExportModal = lazy(() => import('./ExportModal'));

// HOC para lazy loading con error boundary
function withLazyLoading<T extends object>(
    importFunc: () => Promise<{ default: ComponentType<T> }>,
    fallback: ComponentType = () => <div>Cargando...</div>
) {
    const LazyComponent = lazy(importFunc);
    
    return (props: T) => (
        <ErrorBoundary>
            <Suspense fallback={<fallback />}>
                <LazyComponent {...props} />
            </Suspense>
        </ErrorBoundary>
    );
}

// Uso
export const LazyAdvancedChart = withLazyLoading(
    () => import('./AdvancedChart'),
    () => <div className="chart-skeleton" />
);

export const LazyDataTable = withLazyLoading(
    () => import('./DataTable'),
    () => <div className="table-skeleton" />
);
```

### 2. **Memoización y Optimización de Re-renders**

#### React.memo con comparaciones optimizadas
```typescript
// components/ContenedorCard.tsx
import React, { memo } from 'react';

interface ContenedorCardProps {
    contenedor: Contenedor;
    selected: boolean;
    onSelect: (id: number) => void;
    onEdit: (contenedor: Contenedor) => void;
}

const ContenedorCard: React.FC<ContenedorCardProps> = memo(({
    contenedor,
    selected,
    onSelect,
    onEdit
}) => {
    const handleSelect = useCallback(() => {
        onSelect(contenedor.id);
    }, [onSelect, contenedor.id]);
    
    const handleEdit = useCallback(() => {
        onEdit(contenedor);
    }, [onEdit, contenedor]);
    
    return (
        <div className={`contenedor-card ${selected ? 'selected' : ''}`}>
            <div className="contenedor-card__header">
                <h3>{contenedor.codigo}</h3>
                <span className={`status-badge status-${contenedor.estado.toLowerCase()}`}>
                    {contenedor.estado}
                </span>
            </div>
            
            <div className="contenedor-card__body">
                <p><strong>Naviera:</strong> {contenedor.naviera?.nombre}</p>
                <p><strong>ETA:</strong> {contenedor.eta ? new Date(contenedor.eta).toLocaleDateString() : '-'}</p>
                <p><strong>Ubicación:</strong> {contenedor.ubicacion || '-'}</p>
            </div>
            
            <div className="contenedor-card__actions">
                <button onClick={handleSelect}>
                    {selected ? 'Deseleccionar' : 'Seleccionar'}
                </button>
                <button onClick={handleEdit}>Editar</button>
            </div>
        </div>
    );
}, (prevProps, nextProps) => {
    // Comparación optimizada - solo re-render si cambian datos importantes
    return (
        prevProps.contenedor.id === nextProps.contenedor.id &&
        prevProps.contenedor.estado === nextProps.contenedor.estado &&
        prevProps.contenedor.eta === nextProps.contenedor.eta &&
        prevProps.selected === nextProps.selected
    );
});

export default ContenedorCard;
```

#### useMemo para cálculos costosos
```typescript
// hooks/useContenedorStats.ts
import { useMemo } from 'react';

export const useContenedorStats = (contenedores: Contenedor[]) => {
    const stats = useMemo(() => {
        const total = contenedores.length;
        
        const porEstado = contenedores.reduce((acc, c) => {
            acc[c.estado] = (acc[c.estado] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        
        const porNaviera = contenedores.reduce((acc, c) => {
            const naviera = c.naviera?.nombre || 'Sin naviera';
            acc[naviera] = (acc[naviera] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        
        const proximasLlegadas = contenedores
            .filter(c => c.eta && new Date(c.eta) > new Date())
            .sort((a, b) => new Date(a.eta!).getTime() - new Date(b.eta!).getTime())
            .slice(0, 5);
        
        return {
            total,
            porEstado,
            porNaviera,
            proximasLlegadas
        };
    }, [contenedores]);
    
    return stats;
};

// Uso en componente
const ContenedorDashboard: React.FC = () => {
    const { data: contenedores } = useContenedores();
    const stats = useContenedorStats(contenedores || []);
    
    return (
        <div className="contenedor-dashboard">
            <div className="stats-grid">
                <StatCard title="Total" value={stats.total} />
                <StatCard 
                    title="En Tránsito" 
                    value={stats.porEstado.EN_TRANSITO || 0} 
                />
                <StatCard 
                    title="En Puerto" 
                    value={stats.porEstado.EN_PUERTO || 0} 
                />
            </div>
            
            <div className="charts-grid">
                <PieChart data={stats.porEstado} title="Por Estado" />
                <BarChart data={stats.porNaviera} title="Por Naviera" />
            </div>
            
            <ProximasLlegadas llegadas={stats.proximasLlegadas} />
        </div>
    );
};
```

### 3. **Virtual Scrolling Avanzado**

#### Lista Virtualizada con Búsqueda
```typescript
// components/VirtualizedSearch.tsx
import React, { useState, useMemo, useCallback } from 'react';
import { VariableSizeList as List } from 'react-window';
import { debounce } from 'lodash';

interface VirtualizedSearchProps<T> {
    items: T[];
    height: number;
    getItemHeight: (index: number) => number;
    renderItem: (item: T, index: number, style: any) => React.ReactNode;
    searchFields: (keyof T)[];
    placeholder?: string;
}

function VirtualizedSearch<T>({
    items,
    height,
    getItemHeight,
    renderItem,
    searchFields,
    placeholder = "Buscar..."
}: VirtualizedSearchProps<T>) {
    const [searchTerm, setSearchTerm] = useState('');
    
    // Filtrado optimizado con useMemo
    const filteredItems = useMemo(() => {
        if (!searchTerm.trim()) return items;
        
        const lowerSearch = searchTerm.toLowerCase();
        
        return items.filter(item =>
            searchFields.some(field => {
                const value = item[field];
                return value && 
                    value.toString().toLowerCase().includes(lowerSearch);
            })
        );
    }, [items, searchTerm, searchFields]);
    
    // Debounce de búsqueda
    const debouncedSearch = useCallback(
        debounce((term: string) => setSearchTerm(term), 300),
        []
    );
    
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        debouncedSearch(e.target.value);
    };
    
    const ItemRenderer = ({ index, style }: { index: number; style: any }) => {
        const item = filteredItems[index];
        return renderItem(item, index, style);
    };
    
    return (
        <div className="virtualized-search">
            <div className="search-header">
                <input
                    type="text"
                    placeholder={placeholder}
                    onChange={handleSearchChange}
                    className="search-input"
                />
                <div className="search-results-count">
                    {filteredItems.length} de {items.length} elementos
                </div>
            </div>
            
            <List
                height={height}
                itemCount={filteredItems.length}
                itemSize={getItemHeight}
                overscanCount={5}
                className="virtual-list"
            >
                {ItemRenderer}
            </List>
        </div>
    );
}

// Uso específico para contenedores
const ContenedorVirtualList: React.FC = () => {
    const { data: contenedores } = useContenedores();
    
    const getItemHeight = useCallback((index: number) => {
        // Altura variable según el contenido
        return contenedores?.[index]?.descripcion ? 120 : 80;
    }, [contenedores]);
    
    const renderContenedor = useCallback((
        contenedor: Contenedor, 
        index: number, 
        style: any
    ) => (
        <div style={style} key={contenedor.id}>
            <ContenedorCard 
                contenedor={contenedor}
                selected={false}
                onSelect={() => {}}
                onEdit={() => {}}
            />
        </div>
    ), []);
    
    if (!contenedores) return <div>Cargando...</div>;
    
    return (
        <VirtualizedSearch
            items={contenedores}
            height={600}
            getItemHeight={getItemHeight}
            renderItem={renderContenedor}
            searchFields={['codigo', 'naviera.nombre', 'ubicacion']}
            placeholder="Buscar por código, naviera o ubicación..."
        />
    );
};
```

## 📊 Monitoreo de Performance

### 1. **Performance Metrics**

```typescript
// utils/performanceMonitor.ts
interface PerformanceMetric {
    name: string;
    duration: number;
    timestamp: number;
    metadata?: Record<string, any>;
}

class PerformanceMonitor {
    private metrics: PerformanceMetric[] = [];
    private readonly MAX_METRICS = 1000;
    
    startTimer(name: string, metadata?: Record<string, any>): () => void {
        const start = performance.now();
        
        return () => {
            const duration = performance.now() - start;
            this.addMetric({
                name,
                duration,
                timestamp: Date.now(),
                metadata
            });
        };
    }
    
    addMetric(metric: PerformanceMetric): void {
        this.metrics.push(metric);
        
        // Mantener solo las últimas N métricas
        if (this.metrics.length > this.MAX_METRICS) {
            this.metrics = this.metrics.slice(-this.MAX_METRICS);
        }
        
        // Log en desarrollo
        if (process.env.NODE_ENV === 'development') {
            console.log(`⏱️ ${metric.name}: ${metric.duration.toFixed(2)}ms`);
        }
        
        // Alertar sobre performance lenta
        if (metric.duration > 1000) {
            console.warn(`🐌 Operación lenta detected: ${metric.name} (${metric.duration.toFixed(2)}ms)`);
        }
    }
    
    getMetrics(name?: string): PerformanceMetric[] {
        return name 
            ? this.metrics.filter(m => m.name === name)
            : this.metrics;
    }
    
    getAverageTime(name: string): number {
        const metrics = this.getMetrics(name);
        if (metrics.length === 0) return 0;
        
        const total = metrics.reduce((sum, m) => sum + m.duration, 0);
        return total / metrics.length;
    }
    
    getStats(): Record<string, any> {
        const groupedMetrics = this.metrics.reduce((acc, metric) => {
            if (!acc[metric.name]) {
                acc[metric.name] = [];
            }
            acc[metric.name].push(metric.duration);
            return acc;
        }, {} as Record<string, number[]>);
        
        return Object.entries(groupedMetrics).reduce((stats, [name, durations]) => {
            const sorted = durations.sort((a, b) => a - b);
            const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
            
            stats[name] = {
                count: durations.length,
                average: avg,
                median: sorted[Math.floor(sorted.length / 2)],
                p95: sorted[Math.floor(sorted.length * 0.95)],
                min: Math.min(...durations),
                max: Math.max(...durations)
            };
            
            return stats;
        }, {} as Record<string, any>);
    }
    
    generateReport(): string {
        const stats = this.getStats();
        
        let report = '\n📊 Performance Report\n';
        report += '═'.repeat(50) + '\n';
        
        Object.entries(stats).forEach(([name, data]: [string, any]) => {
            report += `\n${name}:\n`;
            report += `  Calls: ${data.count}\n`;
            report += `  Average: ${data.average.toFixed(2)}ms\n`;
            report += `  Median: ${data.median.toFixed(2)}ms\n`;
            report += `  95th percentile: ${data.p95.toFixed(2)}ms\n`;
            report += `  Min: ${data.min.toFixed(2)}ms\n`;
            report += `  Max: ${data.max.toFixed(2)}ms\n`;
        });
        
        return report;
    }
}

export const performanceMonitor = new PerformanceMonitor();

// Hook para medir componentes
export const usePerformanceMeasure = (name: string, dependencies: any[] = []) => {
    useEffect(() => {
        const stopTimer = performanceMonitor.startTimer(`Component:${name}`);
        return stopTimer;
    }, dependencies);
};

// HOC para medir renders
export function withPerformanceMeasure<T extends object>(
    WrappedComponent: ComponentType<T>,
    name: string
) {
    return React.memo((props: T) => {
        usePerformanceMeasure(name);
        return <WrappedComponent {...props} />;
    });
}
```

### 2. **Bundle Analysis Script**

```json
// package.json scripts
{
  "scripts": {
    "analyze": "npm run build && npx webpack-bundle-analyzer build/static/js/*.js",
    "lighthouse": "lighthouse http://localhost:3000 --output html --output-path ./reports/lighthouse.html",
    "perf:test": "npm run build && npm run lighthouse"
  }
}
```

## 🎯 Checklist de Implementación

### ✅ **Semana 1: Optimizaciones Base**
- [ ] Implementar field selection en servicios críticos
- [ ] Configurar cache HTTP con ETags
- [ ] Optimizar queries principales del backend
- [ ] Implementar code splitting básico

### ✅ **Semana 2: Performance Frontend**
- [ ] Memoización de componentes costosos
- [ ] Virtual scrolling en listas grandes
- [ ] Lazy loading de rutas y componentes
- [ ] Optimizar re-renders con React.memo

### ✅ **Semana 3: Monitoreo y Refinamiento**
- [ ] Implementar métricas de performance
- [ ] Configurar alertas de performance lenta
- [ ] Analizar bundle size y optimizar
- [ ] Performance testing con datos reales

### ✅ **Semana 4: Performance Avanzada**
- [ ] Service Worker para cache inteligente
- [ ] Preloading predictivo de rutas
- [ ] Optimización de imágenes y assets
- [ ] Fine-tuning basado en métricas

---

**🚀 Con estas optimizaciones lograrás una aplicación significativamente más rápida y eficiente, mejorando dramáticamente la experiencia del usuario.**
