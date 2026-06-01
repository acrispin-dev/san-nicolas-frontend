# 📦 API Completa de Contenedores

## 🎯 Visión General

La API de contenedores es el núcleo del sistema, gestionando el ciclo completo de vida de los contenedores marítimos desde registro hasta entrega final.

## 🚀 Endpoints Principales

### 📋 **Listado de Contenedores**

#### `GET /contenedores`
**Propósito**: Obtener lista paginada de contenedores con filtros avanzados

**Autenticación**: ✅ Requerida

**Query Parameters**:
```typescript
interface ContenedorListParams {
    // Paginación
    page?: number;          // Página (default: 1)
    pageSize?: number;      // Elementos por página (default: 20, max: 200)
    sort?: string;          // Ordenamiento (ej: "codigo,desc" o "eta,asc")
    
    // Filtros de búsqueda
    codigo?: string;        // Filtro por código (búsqueda parcial)
    navieraId?: number;     // Filtrar por ID de naviera
    estado?: string;        // Filtrar por estado específico
    tipo?: string;          // Filtrar por tipo de contenedor
    
    // Filtros de fecha
    desde?: string;         // Fecha ETA desde (ISO format)
    hasta?: string;         // Fecha ETA hasta (ISO format)
    desdeEtd?: string;      // Fecha ETD desde (ISO format)
    hastaEtd?: string;      // Fecha ETD hasta (ISO format)
    
    // Búsqueda textual
    search?: string;        // Búsqueda en múltiples campos
}
```

**Response Example**:
```json
{
  "data": [
    {
      "id": 1,
      "codigo": "TCLU1234567",
      "tipo": "40HC",
      "estado": "EN_TRANSITO",
      "navieraId": 1,
      "eta": "2024-08-20T14:30:00",
      "etd": "2024-08-15T09:00:00",
      "costoTotal": 5750.50,
      "createdAt": "2024-08-10T10:00:00",
      "updatedAt": "2024-08-16T15:30:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "totalElements": 156,
    "totalPages": 8,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

**Frontend Implementation**:
```typescript
class ContenedorService {
    async list(params: ContenedorListParams = {}): Promise<PagedResponse<Contenedor>> {
        const queryString = new URLSearchParams();
        
        // Agregar parámetros de paginación
        if (params.page) queryString.set('page', params.page.toString());
        if (params.pageSize) queryString.set('pageSize', params.pageSize.toString());
        if (params.sort) queryString.set('sort', params.sort);
        
        // Agregar filtros
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && key !== 'page' && key !== 'pageSize' && key !== 'sort') {
                queryString.set(key, value.toString());
            }
        });
        
        const response = await this.authenticatedFetch(`/contenedores?${queryString}`);
        return response.json();
    }
}

// Uso en componente
const [contenedores, setContenedores] = useState<PagedResponse<Contenedor>>();
const [loading, setLoading] = useState(false);

const loadContenedores = async (params: ContenedorListParams) => {
    setLoading(true);
    try {
        const data = await contenedorService.list(params);
        setContenedores(data);
    } catch (error) {
        console.error('Error cargando contenedores:', error);
    } finally {
        setLoading(false);
    }
};
```

### 🔍 **Búsqueda por Código**

#### `GET /contenedores/buscar/{codigo}`
**Propósito**: Buscar un contenedor específico por su código ISO

**Autenticación**: ✅ Requerida

**Path Parameters**:
- `codigo` (string): Código ISO del contenedor (ej: TCLU1234567)

**Response Example**:
```json
{
  "id": 1,
  "codigo": "TCLU1234567",
  "tipo": "40HC",
  "estado": "LIBERADO",
  "navieraId": 1,
  "eta": "2024-08-20T14:30:00",
  "etd": "2024-08-15T09:00:00",
  "fechaEta": "2024-08-20T16:45:00",
  "fechaEtd": "2024-08-15T08:30:00",
  "costoTotal": 8920.75,
  "createdAt": "2024-08-10T10:00:00",
  "updatedAt": "2024-08-20T16:45:00",
  "createdById": 1
}
```

**Error Responses**:
- `404 Not Found`: Contenedor no encontrado
- `400 Bad Request`: Código inválido

**Frontend Implementation**:
```typescript
async searchByCodigo(codigo: string): Promise<Contenedor> {
    if (!codigo || codigo.length !== 11) {
        throw new Error('Código debe tener 11 caracteres');
    }
    
    const response = await this.authenticatedFetch(`/contenedores/buscar/${codigo.toUpperCase()}`);
    
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('Contenedor no encontrado');
        }
        throw new Error('Error buscando contenedor');
    }
    
    return response.json();
}

// Uso con validación
const [searchCode, setSearchCode] = useState('');
const [foundContainer, setFoundContainer] = useState<Contenedor | null>(null);

const handleSearch = async () => {
    if (searchCode.length === 11) {
        try {
            const container = await contenedorService.searchByCodigo(searchCode);
            setFoundContainer(container);
        } catch (error) {
            setFoundContainer(null);
            alert(error.message);
        }
    }
};
```

### ➕ **Crear Contenedor**

#### `POST /contenedores`
**Propósito**: Registrar un nuevo contenedor en el sistema

**Autenticación**: ✅ Requerida (roles: ADMIN, OPERADOR)

**Request Body**:
```typescript
interface CreateContenedorDto {
    codigo: string;         // Requerido, formato ISO 6346 (11 chars)
    navieraId: number;      // Requerido, ID de naviera existente
    tipo?: string;          // Opcional, max 4 chars (20ST, 40ST, 40HC)
    estado?: string;        // Opcional, max 32 chars
    eta?: string;           // Opcional, fecha ISO
    etd?: string;           // Opcional, fecha ISO
}
```

**Validation Rules**:
- `codigo`: Obligatorio, único, formato: 4 letras + 7 números
- `navieraId`: Obligatorio, debe existir en base de datos
- `tipo`: Opcional, valores comunes: 20ST, 40ST, 40HC, 45HC
- `estado`: Opcional, valores comunes: PENDIENTE, EN_TRANSITO, PUERTO, LIBERADO

**Request Example**:
```json
{
  "codigo": "TCLU1234567",
  "navieraId": 1,
  "tipo": "40HC",
  "estado": "PENDIENTE",
  "eta": "2024-08-25T14:00:00",
  "etd": "2024-08-20T10:00:00"
}
```

**Response Example (201 Created)**:
```json
{
  "id": 15,
  "codigo": "TCLU1234567",
  "tipo": "40HC",
  "estado": "PENDIENTE",
  "navieraId": 1,
  "eta": "2024-08-25T14:00:00",
  "etd": "2024-08-20T10:00:00",
  "costoTotal": 0.00,
  "createdAt": "2024-08-16T10:30:00",
  "updatedAt": "2024-08-16T10:30:00",
  "createdById": 1
}
```

**Error Responses**:
```json
// 400 Bad Request - Validación
{
  "error": "VALIDATION_ERROR",
  "message": "Datos inválidos",
  "details": {
    "codigo": "Código ya existe",
    "navieraId": "Naviera no encontrada"
  }
}

// 409 Conflict - Código duplicado
{
  "error": "DUPLICATE_CODE",
  "message": "El código TCLU1234567 ya está registrado",
  "existingId": 8
}
```

**Frontend Implementation**:
```typescript
interface CreateContenedorForm {
    codigo: string;
    navieraId: number;
    tipo: string;
    estado: string;
    eta: Date | null;
    etd: Date | null;
}

class ContenedorService {
    async create(data: CreateContenedorDto): Promise<Contenedor> {
        // Validación local
        this.validateCreateData(data);
        
        const response = await this.authenticatedFetch('/contenedores', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error creando contenedor');
        }
        
        return response.json();
    }
    
    private validateCreateData(data: CreateContenedorDto): void {
        if (!data.codigo || !/^[A-Z]{4}[0-9]{7}$/.test(data.codigo)) {
            throw new Error('Código debe seguir formato ISO 6346 (4 letras + 7 números)');
        }
        
        if (!data.navieraId || data.navieraId <= 0) {
            throw new Error('Debe seleccionar una naviera válida');
        }
    }
}

// Componente React de ejemplo
const CreateContenedorForm: React.FC = () => {
    const [form, setForm] = useState<CreateContenedorForm>({
        codigo: '',
        navieraId: 0,
        tipo: '',
        estado: 'PENDIENTE',
        eta: null,
        etd: null
    });
    
    const [navieras, setNavieras] = useState<Naviera[]>([]);
    const [loading, setLoading] = useState(false);
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const newContainer = await contenedorService.create({
                codigo: form.codigo.toUpperCase(),
                navieraId: form.navieraId,
                tipo: form.tipo || undefined,
                estado: form.estado || undefined,
                eta: form.eta?.toISOString(),
                etd: form.etd?.toISOString()
            });
            
            console.log('Contenedor creado:', newContainer);
            // Redirigir o limpiar formulario
            
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Código (ej: TCLU1234567)"
                value={form.codigo}
                onChange={(e) => setForm(prev => ({...prev, codigo: e.target.value}))}
                maxLength={11}
                required
            />
            
            <select
                value={form.navieraId}
                onChange={(e) => setForm(prev => ({...prev, navieraId: parseInt(e.target.value)}))}
                required
            >
                <option value="">Seleccionar Naviera</option>
                {navieras.map(naviera => (
                    <option key={naviera.id} value={naviera.id}>
                        {naviera.nombre}
                    </option>
                ))}
            </select>
            
            <button type="submit" disabled={loading}>
                {loading ? 'Creando...' : 'Crear Contenedor'}
            </button>
        </form>
    );
};
```

### ✏️ **Actualizar Contenedor**

#### `PUT /contenedores/{id}`
**Propósito**: Actualizar datos de un contenedor existente

**Autenticación**: ✅ Requerida (roles: ADMIN, OPERADOR)

**Path Parameters**:
- `id` (number): ID del contenedor a actualizar

**Request Body**: Mismo formato que CREATE, todos los campos opcionales
```typescript
interface UpdateContenedorDto {
    codigo?: string;        // Opcional, debe ser único si se cambia
    navieraId?: number;     // Opcional, debe existir
    tipo?: string;          // Opcional
    estado?: string;        // Opcional
    eta?: string;           // Opcional
    etd?: string;           // Opcional
}
```

**Response**: Contenedor actualizado con `updatedAt` modificado

**Frontend Implementation**:
```typescript
async update(id: number, data: UpdateContenedorDto): Promise<Contenedor> {
    const response = await this.authenticatedFetch(`/contenedores/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error actualizando contenedor');
    }
    
    return response.json();
}

// Actualización optimista
async updateOptimistic(id: number, changes: Partial<Contenedor>): Promise<void> {
    // 1. Actualizar UI inmediatamente
    this.updateUI(id, changes);
    
    try {
        // 2. Enviar cambios al servidor
        const updated = await this.update(id, changes);
        
        // 3. Confirmar con datos del servidor
        this.updateUI(id, updated);
        
    } catch (error) {
        // 4. Revertir cambios en caso de error
        this.revertUI(id);
        throw error;
    }
}
```

### 🗑️ **Eliminar Contenedor**

#### `DELETE /contenedores/{id}`
**Propósito**: Eliminar un contenedor (soft delete)

**Autenticación**: ✅ Requerida (rol: ADMIN únicamente)

**Path Parameters**:
- `id` (number): ID del contenedor a eliminar

**Response**: `204 No Content` si es exitoso

**Consideraciones**:
- Es un soft delete (marca `deleted_at`)
- No elimina registros relacionados (gastos, ingresos, pagos)
- Solo usuarios ADMIN pueden eliminar

**Frontend Implementation**:
```typescript
async delete(id: number): Promise<void> {
    if (!confirm('¿Está seguro de eliminar este contenedor?')) {
        return;
    }
    
    const response = await this.authenticatedFetch(`/contenedores/${id}`, {
        method: 'DELETE'
    });
    
    if (!response.ok) {
        if (response.status === 403) {
            throw new Error('No tiene permisos para eliminar contenedores');
        }
        throw new Error('Error eliminando contenedor');
    }
    
    // Actualizar lista local
    this.removeFromList(id);
}
```

## 🚀 Endpoints Optimizados (Fase 2)

### ⚡ **Contenedores con Relaciones**

#### `GET /contenedores/with-relations`
**Propósito**: Obtener múltiples contenedores con sus relaciones cargadas

**Características**:
- Evita N+1 queries con JOIN FETCH
- Incluye datos de naviera pre-cargados
- Soporte para field selection
- Cache inteligente con ETags

**Query Parameters**:
```typescript
interface WithRelationsParams {
    ids?: string;           // IDs separados por coma (ej: "1,2,3")
    fields?: string;        // Campos a incluir (field selection)
    page?: number;
    pageSize?: number;
}
```

**Field Selection Examples**:
```bash
# Solo campos básicos
GET /contenedores/with-relations?fields=id,codigo,estado

# Incluir datos de naviera
GET /contenedores/with-relations?fields=id,codigo,naviera.nombre,naviera.codigo

# Incluir estadísticas
GET /contenedores/with-relations?fields=*,estadisticas
```

**Response con Field Selection**:
```json
{
  "data": [
    {
      "id": 1,
      "codigo": "TCLU1234567",
      "estado": "LIBERADO",
      "naviera": {
        "id": 1,
        "nombre": "MSC",
        "codigo": "MSC"
      }
    }
  ],
  "meta": {
    "fieldsUsed": ["id", "codigo", "estado", "naviera.nombre", "naviera.codigo"],
    "optimized": true
  }
}
```

#### `GET /contenedores/{id}/with-relations`
**Propósito**: Obtener un contenedor específico con todas sus relaciones

**Features**:
- Incluye naviera, gastos recientes, estadísticas
- Cache inteligente con ETag
- Field selection disponible

**Response Example**:
```json
{
  "id": 1,
  "codigo": "TCLU1234567",
  "tipo": "40HC",
  "estado": "LIBERADO",
  "eta": "2024-08-20T14:30:00",
  "etd": "2024-08-15T09:00:00",
  "costoTotal": 8920.75,
  "naviera": {
    "id": 1,
    "nombre": "MSC Mediterranean Shipping Company",
    "codigo": "MSC"
  },
  "gastosRecientes": [
    {
      "id": 45,
      "fecha": "2024-08-18T10:00:00",
      "descripcion": "Transporte terrestre",
      "monto": 450.00,
      "moneda": "PEN"
    }
  ],
  "estadisticas": {
    "totalGastosPEN": 2450.50,
    "totalGastosUSD": 890.25,
    "totalIngresosPEN": 0.00,
    "totalIngresosUSD": 0.00,
    "cantidadGastos": 8,
    "cantidadIngresos": 0,
    "cantidadPagosPendientes": 2
  },
  "createdAt": "2024-08-10T10:00:00",
  "updatedAt": "2024-08-20T16:45:00"
}
```

**Frontend Implementation**:
```typescript
async getWithRelations(id: number, fields?: string[]): Promise<ContenedorWithRelations> {
    const params = new URLSearchParams();
    if (fields && fields.length > 0) {
        params.set('fields', fields.join(','));
    }
    
    const url = `/contenedores/${id}/with-relations${params.toString() ? '?' + params.toString() : ''}`;
    
    const response = await this.authenticatedFetch(url, {
        headers: {
            'If-None-Match': this.getETag(url) // Cache con ETag
        }
    });
    
    if (response.status === 304) {
        // Usar datos del cache
        return this.getCachedData(url);
    }
    
    const data = await response.json();
    
    // Guardar ETag para próximas requests
    const etag = response.headers.get('ETag');
    if (etag) {
        this.saveETag(url, etag);
    }
    
    return data;
}

// Uso optimizado para detalles
const ContenedorDetail: React.FC<{id: number}> = ({id}) => {
    const [contenedor, setContenedor] = useState<ContenedorWithRelations>();
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        loadContenedor();
    }, [id]);
    
    const loadContenedor = async () => {
        try {
            // Solo cargar campos necesarios para la vista
            const data = await contenedorService.getWithRelations(id, [
                'id', 'codigo', 'tipo', 'estado', 'eta', 'etd',
                'naviera.nombre', 'estadisticas', 'gastosRecientes'
            ]);
            setContenedor(data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };
    
    if (loading) return <div>Cargando...</div>;
    if (!contenedor) return <div>Contenedor no encontrado</div>;
    
    return (
        <div>
            <h1>{contenedor.codigo}</h1>
            <p>Estado: {contenedor.estado}</p>
            <p>Naviera: {contenedor.naviera?.nombre}</p>
            <p>Total Gastos PEN: {contenedor.estadisticas?.totalGastosPEN}</p>
            
            <h3>Gastos Recientes</h3>
            {contenedor.gastosRecientes?.map(gasto => (
                <div key={gasto.id}>
                    {gasto.descripcion} - {gasto.moneda} {gasto.monto}
                </div>
            ))}
        </div>
    );
};
```

## 📊 Estados del Contenedor

### 🔄 **Flujo de Estados Típico**
```
PENDIENTE → EN_TRANSITO → PUERTO → ADUANA → LIBERADO → ENTREGADO → VACIO
```

### 📋 **Estados Disponibles**
```typescript
enum ContenedorEstado {
    PENDIENTE = 'PENDIENTE',           // Registrado, esperando embarque
    EN_TRANSITO = 'EN_TRANSITO',       // En viaje marítimo
    PUERTO = 'PUERTO',                 // Arribó al puerto
    ADUANA = 'ADUANA',                 // En proceso aduanero
    LIBERADO = 'LIBERADO',             // Liberado de aduana
    ENTREGADO = 'ENTREGADO',           // Entregado al cliente
    VACIO = 'VACIO',                   // Vacío, listo para retorno
    DEVUELTO = 'DEVUELTO',             // Devuelto a naviera
    RETENIDO = 'RETENIDO',             // Retenido por autoridades
    DAÑADO = 'DAÑADO'                  // Contenedor dañado
}
```

### 🎨 **Colores Recomendados para UI**
```typescript
const estadoColors = {
    PENDIENTE: '#fbbf24',      // Amarillo - Esperando
    EN_TRANSITO: '#3b82f6',    // Azul - En movimiento
    PUERTO: '#8b5cf6',         // Púrpura - En puerto
    ADUANA: '#f59e0b',         // Naranja - En proceso
    LIBERADO: '#10b981',       // Verde - Completado
    ENTREGADO: '#059669',      // Verde oscuro - Finalizado
    VACIO: '#6b7280',          // Gris - Neutro
    DEVUELTO: '#374151',       // Gris oscuro - Finalizado
    RETENIDO: '#ef4444',       // Rojo - Problema
    DAÑADO: '#dc2626'          // Rojo oscuro - Crítico
};
```

## 🔍 Filtros Avanzados

### 📊 **Filtros Combinados**
```typescript
interface AdvancedFilters {
    // Filtros básicos
    codigo?: string;
    estado?: ContenedorEstado[];    // Múltiples estados
    navieraId?: number[];           // Múltiples navieras
    tipo?: string[];                // Múltiples tipos
    
    // Filtros de fecha
    etaRange?: {
        from: Date;
        to: Date;
    };
    etdRange?: {
        from: Date;
        to: Date;
    };
    createdRange?: {
        from: Date;
        to: Date;
    };
    
    // Filtros de costo
    costoMin?: number;
    costoMax?: number;
    monedaCosto?: 'PEN' | 'USD';
    
    // Filtros de actividad
    hasGastos?: boolean;            // Contenedores con gastos
    hasIngresos?: boolean;          // Contenedores con ingresos
    hasPendingPayments?: boolean;   // Con pagos pendientes
    
    // Ordenamiento
    sortBy?: 'codigo' | 'eta' | 'etd' | 'costoTotal' | 'createdAt';
    sortOrder?: 'asc' | 'desc';
}
```

### 🔍 **Frontend Filter Component**
```typescript
const ContenedorFilters: React.FC = () => {
    const [filters, setFilters] = useState<AdvancedFilters>({});
    const [navieras, setNavieras] = useState<Naviera[]>([]);
    
    const handleFilterChange = (key: keyof AdvancedFilters, value: any) => {
        setFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };
    
    const clearFilters = () => {
        setFilters({});
    };
    
    return (
        <div className="filters-panel">
            {/* Código */}
            <input
                type="text"
                placeholder="Código contenedor"
                value={filters.codigo || ''}
                onChange={(e) => handleFilterChange('codigo', e.target.value)}
            />
            
            {/* Estados múltiples */}
            <MultiSelect
                options={Object.values(ContenedorEstado)}
                value={filters.estado || []}
                onChange={(values) => handleFilterChange('estado', values)}
                placeholder="Seleccionar estados"
            />
            
            {/* Navieras múltiples */}
            <MultiSelect
                options={navieras}
                value={filters.navieraId || []}
                onChange={(values) => handleFilterChange('navieraId', values)}
                placeholder="Seleccionar navieras"
                displayKey="nombre"
                valueKey="id"
            />
            
            {/* Rango de fechas ETA */}
            <DateRangePicker
                value={filters.etaRange}
                onChange={(range) => handleFilterChange('etaRange', range)}
                placeholder="Rango ETA"
            />
            
            {/* Filtros de costo */}
            <div className="cost-filters">
                <input
                    type="number"
                    placeholder="Costo mínimo"
                    value={filters.costoMin || ''}
                    onChange={(e) => handleFilterChange('costoMin', parseFloat(e.target.value))}
                />
                <input
                    type="number"
                    placeholder="Costo máximo"
                    value={filters.costoMax || ''}
                    onChange={(e) => handleFilterChange('costoMax', parseFloat(e.target.value))}
                />
            </div>
            
            {/* Checkboxes para filtros booleanos */}
            <label>
                <input
                    type="checkbox"
                    checked={filters.hasGastos || false}
                    onChange={(e) => handleFilterChange('hasGastos', e.target.checked)}
                />
                Con gastos registrados
            </label>
            
            <button onClick={clearFilters}>
                Limpiar Filtros
            </button>
        </div>
    );
};
```

## 🎯 Mejores Prácticas Frontend

### ⚡ **Performance Optimization**

1. **Paginación Inteligente**:
```typescript
// Cargar solo lo necesario
const defaultPageSize = 20;
const maxPageSize = 100;

// Virtual scrolling para listas grandes
const VirtualizedContenedorList: React.FC = () => {
    const [items, setItems] = useState<Contenedor[]>([]);
    const [hasMore, setHasMore] = useState(true);
    
    const loadMore = useCallback(async () => {
        // Implementar infinite scroll
    }, []);
    
    return (
        <VirtualList
            items={items}
            itemHeight={60}
            onLoadMore={loadMore}
            hasMore={hasMore}
        />
    );
};
```

2. **Cache Inteligente**:
```typescript
// Usar React Query para cache automático
const useContenedores = (filters: AdvancedFilters) => {
    return useQuery({
        queryKey: ['contenedores', filters],
        queryFn: () => contenedorService.list(filters),
        staleTime: 5 * 60 * 1000, // 5 minutos
        gcTime: 10 * 60 * 1000,   // 10 minutos
    });
};
```

3. **Optimistic Updates**:
```typescript
const useUpdateContenedor = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({id, data}: {id: number, data: UpdateContenedorDto}) => 
            contenedorService.update(id, data),
        
        onMutate: async ({id, data}) => {
            // Cancelar queries en curso
            await queryClient.cancelQueries(['contenedores']);
            
            // Guardar estado anterior
            const previous = queryClient.getQueryData(['contenedores']);
            
            // Actualizar optimísticamente
            queryClient.setQueryData(['contenedores'], (old: any) => ({
                ...old,
                data: old.data.map((item: Contenedor) => 
                    item.id === id ? {...item, ...data} : item
                )
            }));
            
            return {previous};
        },
        
        onError: (err, variables, context) => {
            // Revertir en caso de error
            if (context?.previous) {
                queryClient.setQueryData(['contenedores'], context.previous);
            }
        },
        
        onSettled: () => {
            // Refrescar después de mutación
            queryClient.invalidateQueries(['contenedores']);
        }
    });
};
```

---

**🎯 La API de contenedores está completamente optimizada para desarrollo frontend eficiente con todas las funcionalidades necesarias para gestión completa del ciclo de vida.**
