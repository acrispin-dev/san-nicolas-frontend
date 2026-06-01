# 📊 Modelos de Datos y Relaciones

## 🎯 Visión General

El sistema maneja múltiples entidades relacionadas que representan el flujo completo de gestión de contenedores, desde la importación hasta la gestión financiera.

## 🗂️ Entidades Principales

### 📦 **Contenedores (ContenedorEntity)**
**Propósito**: Gestión central de contenedores marítimos

```java
@Entity
@Table(name = "contenedores")
public class ContenedorEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true, length = 11)
    private String codigo;  // Código ISO 6346 (ej: TCLU1234567)
    
    @Column(length = 4)
    private String tipo;    // 20ST, 40ST, 40HC, etc.
    
    @Column(length = 32)
    private String estado;  // EN_TRANSITO, PENDIENTE, LIBERADO, etc.
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "naviera_id")
    private NavieraEntity naviera;
    
    @Column(name = "naviera_id", insertable = false, updatable = false)
    private Long navieraId;
    
    private LocalDateTime eta;        // Estimated Time of Arrival
    private LocalDateTime etd;        // Estimated Time of Departure
    private LocalDateTime fechaEta;   // Fecha ETA actualizada
    private LocalDateTime fechaEtd;   // Fecha ETD actualizada
    
    @Column(precision = 10, scale = 2)
    private BigDecimal costoTotal;    // Costo acumulado del contenedor
    
    // Auditoría
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long createdById;
    
    // Relaciones
    @OneToMany(mappedBy = "contenedor", cascade = CascadeType.ALL)
    private List<GastoEntity> gastos = new ArrayList<>();
    
    @OneToMany(mappedBy = "contenedor", cascade = CascadeType.ALL)
    private List<IngresoEntity> ingresos = new ArrayList<>();
    
    @OneToMany(mappedBy = "contenedor", cascade = CascadeType.ALL)
    private List<PagoProveedorEntity> pagos = new ArrayList<>();
}
```

**Estados Comunes**:
- `PENDIENTE`: Contenedor registrado, pendiente de llegada
- `EN_TRANSITO`: En viaje hacia destino
- `PUERTO`: Arribó al puerto
- `LIBERADO`: Liberado de aduana
- `ENTREGADO`: Entregado al cliente final
- `VACIO`: Contenedor vacío, listo para retorno

### 🏭 **Proveedores (ProveedorEntity)**
**Propósito**: Gestión de proveedores de servicios

```java
@Entity
@Table(name = "proveedores")
public class ProveedorEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 191)
    private String nombre;
    
    @Column(length = 20)
    private String ruc;
    
    @Column(length = 191)
    private String direccion;
    
    @Column(length = 20)
    private String telefono;
    
    @Column(length = 100)
    private String email;
    
    @Column(length = 500)
    private String observaciones;
    
    // Relación con camal (si es proveedor de camal)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camal_id")
    private CamalOrigenEntity camal;
    
    @Column(name = "camal_id", insertable = false, updatable = false)
    private Long camalId;
    
    @Column
    private Boolean esCamal = false;  // Indica si es proveedor de camal
    
    // Auditoría
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime deletedAt;  // Soft delete
    
    // Relaciones
    @OneToMany(mappedBy = "proveedor")
    private List<GastoEntity> gastos = new ArrayList<>();
    
    @OneToMany(mappedBy = "proveedor")
    private List<PagoProveedorEntity> pagos = new ArrayList<>();
}
```

### 💰 **Gastos (GastoEntity)**
**Propósito**: Registro de gastos asociados a contenedores

```java
@Entity
@Table(name = "gastos")
@SQLDelete(sql = "UPDATE gastos SET deleted_at = NOW() WHERE id = ?")
@Where(clause = "deleted_at IS NULL")
public class GastoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private LocalDateTime fecha;
    
    @Column(nullable = false, length = 500)
    private String descripcion;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal monto;
    
    @Column(nullable = false, length = 3)
    private String moneda;  // PEN, USD, EUR
    
    // Relaciones
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id", nullable = false)
    private GastoCategoriaEntity categoria;
    
    @Column(name = "categoria_id", insertable = false, updatable = false)
    private Long categoriaId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proveedor_id")
    private ProveedorEntity proveedor;
    
    @Column(name = "proveedor_id", insertable = false, updatable = false)
    private Long proveedorId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contenedor_id")
    private ContenedorEntity contenedor;
    
    @Column(name = "contenedor_id", insertable = false, updatable = false)
    private Long contenedorId;
    
    // Auditoría
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime deletedAt;
    private Long createdById;
    
    // Relación con movimientos de inventario
    @OneToMany(mappedBy = "gasto")
    private List<MovimientoInventarioEntity> movimientos = new ArrayList<>();
}
```

### 📈 **Ingresos (IngresoEntity)**
**Propósito**: Registro de ingresos del negocio

```java
@Entity
@Table(name = "ingresos")
@SQLDelete(sql = "UPDATE ingresos SET deleted_at = NOW() WHERE id = ?")
@Where(clause = "deleted_at IS NULL")
public class IngresoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private LocalDateTime fecha;
    
    @Column(nullable = false, length = 500)
    private String descripcion;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal monto;
    
    @Column(nullable = false, length = 3)
    private String moneda;
    
    // Relaciones
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id", nullable = false)
    private IngresoCategoriaEntity categoria;
    
    @Column(name = "categoria_id", insertable = false, updatable = false)
    private Long categoriaId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contenedor_id")
    private ContenedorEntity contenedor;
    
    @Column(name = "contenedor_id", insertable = false, updatable = false)
    private Long contenedorId;
    
    // Auditoría
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime deletedAt;
    private Long createdById;
}
```

### 💳 **Pagos a Proveedores (PagoProveedorEntity)**
**Propósito**: Gestión de pagos a proveedores

```java
@Entity
@Table(name = "pagos_proveedor")
@SQLDelete(sql = "UPDATE pagos_proveedor SET deleted_at = NOW() WHERE id = ?")
@Where(clause = "deleted_at IS NULL")
public class PagoProveedorEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private LocalDateTime fecha;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal monto;
    
    @Column(nullable = false, length = 3)
    private String moneda;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PagoProveedorEstado estado;
    
    @Column(length = 191)
    private String referencia;  // Referencia externa o número de operación
    
    @Column(length = 500)
    private String observaciones;
    
    // Relaciones
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proveedor_id", nullable = false)
    private ProveedorEntity proveedor;
    
    @Column(name = "proveedor_id", insertable = false, updatable = false)
    private Long proveedorId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contenedor_id")
    private ContenedorEntity contenedor;
    
    @Column(name = "contenedor_id", insertable = false, updatable = false)
    private Long contenedorId;
    
    // Auditoría
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime deletedAt;
    private Long createdById;
}

public enum PagoProveedorEstado {
    PENDIENTE,     // Pago pendiente de realizar
    PROGRAMADO,    // Pago programado para fecha específica
    PROCESANDO,    // Pago en proceso
    PAGADO,        // Pago completado
    CANCELADO,     // Pago cancelado
    RECHAZADO      // Pago rechazado por banco
}
```

## 🗂️ Entidades de Catálogo

### 🚢 **Navieras (NavieraEntity)**
```java
@Entity
@Table(name = "navieras")
public class NavieraEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nombre;
    
    @Column(length = 10)
    private String codigo;
    
    @Column(length = 500)
    private String observaciones;
    
    @Column
    private Boolean activa = true;
    
    // Relación con contenedores
    @OneToMany(mappedBy = "naviera")
    private List<ContenedorEntity> contenedores = new ArrayList<>();
}
```

### 📋 **Categorías de Gastos (GastoCategoriaEntity)**
```java
@Entity
@Table(name = "gasto_categorias")
public class GastoCategoriaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nombre;
    
    @Column(length = 50)
    private String codigo;  // Ej: TRANSPORTE, ADUANA, ALMACENAJE
    
    @Column(length = 500)
    private String descripcion;
    
    @Column
    private Boolean activa = true;
    
    // Relación con gastos
    @OneToMany(mappedBy = "categoria")
    private List<GastoEntity> gastos = new ArrayList<>();
}
```

### 📈 **Categorías de Ingresos (IngresoCategoriaEntity)**
```java
@Entity
@Table(name = "ingreso_categorias")
public class IngresoCategoriaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nombre;
    
    @Column(length = 50)
    private String codigo;  // Ej: VENTA, SERVICIO, COMISION
    
    @Column(length = 500)
    private String descripcion;
    
    @Column
    private Boolean activa = true;
    
    // Relación con ingresos
    @OneToMany(mappedBy = "categoria")
    private List<IngresoEntity> ingresos = new ArrayList<>();
}
```

## 🥩 Entidades de Inventario

### 🏭 **Camales de Origen (CamalOrigenEntity)**
```java
@Entity
@Table(name = "camal_origen")
public class CamalOrigenEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nombre;
    
    @Column(length = 191)
    private String ubicacion;
    
    @Column(length = 20)
    private String telefono;
    
    @Column(length = 500)
    private String observaciones;
    
    @Column
    private Boolean activo = true;
    
    // Relaciones
    @OneToMany(mappedBy = "camal")
    private List<ProveedorEntity> proveedores = new ArrayList<>();
    
    @OneToMany(mappedBy = "camalOrigen")
    private List<MovimientoInventarioEntity> movimientos = new ArrayList<>();
}
```

### 📦 **Items de Empaque (ItemEmpaqueCatalogoEntity)**
```java
@Entity
@Table(name = "item_empaque_catalogo")
public class ItemEmpaqueCatalogoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nombre;
    
    @Column(length = 20)
    private String codigo;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Tipo tipo;
    
    @Column(length = 20)
    private String unidadMedida;  // kg, lb, unidad, caja
    
    @Column(precision = 10, scale = 3)
    private BigDecimal pesoPromedio;  // Peso promedio por unidad
    
    @Column(length = 500)
    private String descripcion;
    
    @Column
    private Boolean activo = true;
    
    public enum Tipo {
        CORTE_BOVINO,    // Cortes de carne bovina
        CORTE_OVINO,     // Cortes de carne ovina
        VISCERA,         // Vísceras
        SUBPRODUCTO,     // Subproductos cárnicos
        EMPAQUE,         // Material de empaque
        INSUMO           // Insumos varios
    }
    
    // Relación con movimientos de inventario
    @OneToMany(mappedBy = "item")
    private List<MovimientoInventarioEntity> movimientos = new ArrayList<>();
}
```

### 📊 **Movimientos de Inventario (MovimientoInventarioEntity)**
```java
@Entity
@Table(name = "movimiento_inventario")
public class MovimientoInventarioEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private LocalDateTime fecha;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoMovimiento tipo;
    
    @Column(nullable = false, precision = 10, scale = 3)
    private BigDecimal cantidad;
    
    @Column(length = 20)
    private String unidad;
    
    @Column(precision = 10, scale = 2)
    private BigDecimal costoUnitario;
    
    @Column(precision = 10, scale = 2)
    private BigDecimal costoTotal;
    
    @Column(length = 500)
    private String observaciones;
    
    // Relaciones
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "item_id", nullable = false)
    private ItemEmpaqueCatalogoEntity item;
    
    @Column(name = "item_id", insertable = false, updatable = false)
    private Long itemId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camal_origen_id")
    private CamalOrigenEntity camalOrigen;
    
    @Column(name = "camal_origen_id", insertable = false, updatable = false)
    private Long camalOrigenId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "gasto_id")
    private GastoEntity gasto;  // Vinculación con gasto que generó entrada
    
    @Column(name = "gasto_id", insertable = false, updatable = false)
    private Long gastoId;
    
    // Auditoría
    private LocalDateTime createdAt;
    private Long createdById;
    
    public enum TipoMovimiento {
        ENTRADA,         // Entrada de mercadería
        SALIDA,          // Salida de mercadería
        AJUSTE_POSITIVO, // Ajuste de inventario (incremento)
        AJUSTE_NEGATIVO, // Ajuste de inventario (decremento)
        TRANSFERENCIA    // Transferencia entre ubicaciones
    }
}
```

## 👥 Entidades de Usuarios y Seguridad

### 👤 **Usuarios (UserEntity)**
```java
@Entity
@Table(name = "users")
public class UserEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true, length = 100)
    private String email;
    
    @Column(nullable = false, length = 100)
    private String nombre;
    
    @Column(nullable = false)
    private String password;
    
    @Column
    private Boolean activo = true;
    
    @Column
    private LocalDateTime lastLogin;
    
    // Auditoría
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Relaciones
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "user_roles",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    private Set<RoleEntity> roles = new HashSet<>();
}
```

### 🛡️ **Roles (RoleEntity)**
```java
@Entity
@Table(name = "roles")
public class RoleEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true, length = 50)
    private String name;  // USER, ADMIN, OPERADOR
    
    @Column(length = 500)
    private String description;
    
    // Relación con usuarios
    @ManyToMany(mappedBy = "roles")
    private Set<UserEntity> users = new HashSet<>();
}
```

## 🔗 Diagrama de Relaciones

```mermaid
erDiagram
    CONTENEDORES ||--o{ GASTOS : "tiene"
    CONTENEDORES ||--o{ INGRESOS : "genera"
    CONTENEDORES ||--o{ PAGOS_PROVEEDOR : "relacionado"
    CONTENEDORES }o--|| NAVIERAS : "transportado_por"
    
    PROVEEDORES ||--o{ GASTOS : "cobra"
    PROVEEDORES ||--o{ PAGOS_PROVEEDOR : "recibe"
    PROVEEDORES }o--|| CAMAL_ORIGEN : "opera_en"
    
    GASTOS }o--|| GASTO_CATEGORIAS : "pertenece_a"
    GASTOS ||--o{ MOVIMIENTO_INVENTARIO : "genera"
    
    INGRESOS }o--|| INGRESO_CATEGORIAS : "pertenece_a"
    
    MOVIMIENTO_INVENTARIO }o--|| ITEM_EMPAQUE_CATALOGO : "mueve"
    MOVIMIENTO_INVENTARIO }o--|| CAMAL_ORIGEN : "desde"
    
    USERS ||--o{ USER_ROLES : "tiene"
    ROLES ||--o{ USER_ROLES : "asignado_a"
```

## 📊 DTOs Principales

### 🚀 **DTOs de Respuesta Optimizados**

#### ContenedorWithRelationsDto
```java
public record ContenedorWithRelationsDto(
    Long id,
    String codigo,
    String tipo,
    String estado,
    LocalDateTime eta,
    LocalDateTime etd,
    BigDecimal costoTotal,
    NavieraDto naviera,  // Incluye datos de naviera
    List<GastoResumeDto> gastosRecientes,  // Últimos 5 gastos
    EstadisticasContenedorDto estadisticas,  // Stats pre-calculadas
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
```

#### EstadisticasContenedorDto
```java
public record EstadisticasContenedorDto(
    BigDecimal totalGastosPEN,
    BigDecimal totalGastosUSD,
    BigDecimal totalIngresosPEN,
    BigDecimal totalIngresosUSD,
    BigDecimal margenPEN,
    BigDecimal margenUSD,
    Integer cantidadGastos,
    Integer cantidadIngresos,
    Integer cantidadPagosPendientes
) {}
```

### 📥 **DTOs de Request**

#### CreateContenedorDto
```java
public record CreateContenedorDto(
    @NotBlank(message = "Código es requerido")
    @Pattern(regexp = "^[A-Z]{4}[0-9]{7}$", message = "Código debe seguir formato ISO 6346")
    String codigo,
    
    @NotNull(message = "Naviera es requerida")
    Long navieraId,
    
    @Size(max = 4, message = "Tipo no puede exceder 4 caracteres")
    String tipo,
    
    @Size(max = 32, message = "Estado no puede exceder 32 caracteres")
    String estado,
    
    LocalDateTime eta,
    LocalDateTime etd
) {}
```

#### CreateGastoDto
```java
public record CreateGastoDto(
    @NotNull(message = "Fecha es requerida")
    LocalDateTime fecha,
    
    @NotNull(message = "Categoría es requerida")
    Long categoriaId,
    
    @NotBlank(message = "Descripción es requerida")
    @Size(max = 500, message = "Descripción no puede exceder 500 caracteres")
    String descripcion,
    
    @NotNull(message = "Monto es requerido")
    @DecimalMin(value = "0.0", inclusive = false, message = "Monto debe ser mayor a 0")
    @Digits(integer = 8, fraction = 2, message = "Monto inválido")
    BigDecimal monto,
    
    @NotBlank(message = "Moneda es requerida")
    @Pattern(regexp = "^(PEN|USD|EUR)$", message = "Moneda debe ser PEN, USD o EUR")
    String moneda,
    
    Long proveedorId,
    String contenedorCodigo,
    
    List<MovimientoInventarioDto> movimientos  // Para entradas de inventario
) {}
```

## 🔍 Consultas Optimizadas

### 📊 **Queries de Estadísticas**
```java
@Repository
public interface EstadisticasRepository {
    
    @Query("""
        SELECT new com.sncontenedores.dto.TotalesPorMonedaDto(
            g.moneda, 
            SUM(g.monto), 
            COUNT(g)
        )
        FROM GastoEntity g 
        WHERE g.deletedAt IS NULL 
        AND (:desde IS NULL OR g.fecha >= :desde)
        AND (:hasta IS NULL OR g.fecha <= :hasta)
        GROUP BY g.moneda
        """)
    List<TotalesPorMonedaDto> getTotalesGastosPorMoneda(
        @Param("desde") LocalDateTime desde,
        @Param("hasta") LocalDateTime hasta
    );
    
    @Query("""
        SELECT new com.sncontenedores.dto.EstadisticasContenedorDto(
            COALESCE(SUM(CASE WHEN g.moneda = 'PEN' THEN g.monto ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN g.moneda = 'USD' THEN g.monto ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN i.moneda = 'PEN' THEN i.monto ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN i.moneda = 'USD' THEN i.monto ELSE 0 END), 0),
            COUNT(DISTINCT g.id),
            COUNT(DISTINCT i.id)
        )
        FROM ContenedorEntity c
        LEFT JOIN c.gastos g ON g.deletedAt IS NULL
        LEFT JOIN c.ingresos i ON i.deletedAt IS NULL
        WHERE c.id = :contenedorId
        """)
    EstadisticasContenedorDto getEstadisticasContenedor(@Param("contenedorId") Long contenedorId);
}
```

### 🔍 **Queries con Relaciones Optimizadas**
```java
@Repository
public interface ContenedorRepository extends JpaRepository<ContenedorEntity, Long> {
    
    @Query("""
        SELECT DISTINCT c FROM ContenedorEntity c
        LEFT JOIN FETCH c.naviera n
        WHERE c.id IN :ids
        """)
    List<ContenedorEntity> findByIdsWithNaviera(@Param("ids") List<Long> ids);
    
    @Query("""
        SELECT c FROM ContenedorEntity c
        LEFT JOIN FETCH c.naviera n
        LEFT JOIN FETCH c.gastos g
        WHERE c.codigo = :codigo
        AND (g.deletedAt IS NULL OR g.deletedAt IS NOT NULL)
        """)
    Optional<ContenedorEntity> findByCodigoWithRelations(@Param("codigo") String codigo);
}
```

## 🎯 Consideraciones para Frontend

### 📱 **Patrones de Uso Recomendados**

1. **Para Listas**: Usar DTOs simples sin relaciones
2. **Para Detalles**: Usar DTOs con relaciones (`*WithRelationsDto`)
3. **Para Estadísticas**: Usar endpoints específicos de stats
4. **Para Búsquedas**: Usar filtros con DTOs de criteria

### ⚡ **Optimizaciones de Performance**

1. **Field Selection**: Especificar qué campos necesitas
2. **Paginación**: Siempre usar paginación en listas
3. **Cache**: Aprovechar ETags para evitar transferencias innecesarias
4. **Lookup**: Usar endpoints de lookup para catálogos

### 🔄 **Patrones de Actualización**

```typescript
// Patrón optimista - actualizar UI inmediatamente
async function updateContenedor(id: number, data: UpdateContenedorDto) {
    // 1. Actualizar UI optimistamente
    updateUIOptimistically(id, data);
    
    try {
        // 2. Enviar request al backend
        const response = await api.put(`/contenedores/${id}`, data);
        
        // 3. Confirmar actualización con datos del servidor
        confirmUpdate(response.data);
        
    } catch (error) {
        // 4. Revertir cambios si hay error
        revertOptimisticUpdate(id);
        throw error;
    }
}
```

---

**🎯 Los modelos están diseñados para máxima flexibilidad y performance, con DTOs optimizados para cada caso de uso específico del frontend.**
