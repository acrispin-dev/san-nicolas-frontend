# 💰 API de Gestión de Gastos

## 🎯 Introducción

La API de Gastos maneja todos los costos asociados al manejo de contenedores, incluyendo transporte, servicios portuarios, documentación, seguros y otros gastos operativos. Incluye funcionalidades avanzadas de categorización, análisis de costos y control presupuestario.

## 📊 Modelo de Datos

### 🏗️ **Entidad Principal**

```java
// GastoEntity.java
@Entity
@Table(name = "gastos")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GastoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 200)
    private String descripcion;
    
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal monto;
    
    @Column(nullable = false, length = 3)
    private String moneda;
    
    @Column(nullable = false)
    private LocalDateTime fecha;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contenedor_id", nullable = false)
    private ContenedorEntity contenedor;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proveedor_id", nullable = false)
    private ProveedorEntity proveedor;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id", nullable = false)
    private GastoCategoriaEntity categoria;
    
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private EstadoGasto estado = EstadoGasto.PENDIENTE;
    
    @Column(length = 50)
    private String numeroFactura;
    
    @Column(length = 20)
    private String tipoDocumento;
    
    @Column
    private LocalDate fechaVencimiento;
    
    @Column(columnDefinition = "TEXT")
    private String observaciones;
    
    @OneToMany(mappedBy = "gasto", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<DocumentoGastoEntity> documentos = new ArrayList<>();
    
    @OneToMany(mappedBy = "gasto", fetch = FetchType.LAZY)
    private List<PagoEntity> pagos = new ArrayList<>();
    
    @Embedded
    private AprobacionEmbeddable aprobacion;
    
    @Column(precision = 12, scale = 2)
    private BigDecimal montoAprobado;
    
    @Column(precision = 12, scale = 2)
    private BigDecimal montoPagado = BigDecimal.ZERO;
    
    @Column(nullable = false)
    private Boolean facturable = true;
    
    @Column(length = 100)
    private String centroCosto;
    
    @CreationTimestamp
    private LocalDateTime fechaCreacion;
    
    @UpdateTimestamp
    private LocalDateTime fechaActualizacion;
    
    @Column
    private Long creadoPor;
    
    @Column
    private Long aprobadoPor;
    
    // Métodos de negocio
    public BigDecimal getSaldoPendiente() {
        return monto.subtract(montoPagado);
    }
    
    public boolean isVencido() {
        return fechaVencimiento != null && 
               fechaVencimiento.isBefore(LocalDate.now()) &&
               getSaldoPendiente().compareTo(BigDecimal.ZERO) > 0;
    }
    
    public boolean isPagadoCompleto() {
        return montoPagado.compareTo(monto) >= 0;
    }
    
    public int getDiasVencimiento() {
        if (fechaVencimiento == null) return 0;
        return (int) ChronoUnit.DAYS.between(LocalDate.now(), fechaVencimiento);
    }
}

// Enumeraciones
public enum EstadoGasto {
    PENDIENTE, APROBADO, RECHAZADO, PAGADO, PARCIALMENTE_PAGADO, VENCIDO
}

public enum TipoDocumento {
    FACTURA, BOLETA, RECIBO, NOTA_DEBITO, NOTA_CREDITO, COMPROBANTE_PAGO
}

// Aprobación embebida
@Embeddable
@Data
public class AprobacionEmbeddable {
    @Column
    private LocalDateTime fechaAprobacion;
    
    @Column
    private Long aprobadoPor;
    
    @Column(length = 500)
    private String comentarioAprobacion;
    
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private EstadoAprobacion estadoAprobacion = EstadoAprobacion.PENDIENTE;
}

public enum EstadoAprobacion {
    PENDIENTE, APROBADO, RECHAZADO, REVISION
}

// Documentos asociados al gasto
@Entity
@Table(name = "documentos_gasto")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentoGastoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nombre;
    
    @Column(nullable = false, length = 200)
    private String rutaArchivo;
    
    @Column(length = 50)
    private String tipoMime;
    
    @Column
    private Long tamanoBytes;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "gasto_id", nullable = false)
    private GastoEntity gasto;
    
    @CreationTimestamp
    private LocalDateTime fechaSubida;
    
    @Column
    private Long subidoPor;
}

// Categorías de gastos
@Entity
@Table(name = "gasto_categorias")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GastoCategoriaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100, unique = true)
    private String nombre;
    
    @Column(length = 10)
    private String codigo;
    
    @Column(columnDefinition = "TEXT")
    private String descripcion;
    
    @Column(nullable = false)
    private Boolean activo = true;
    
    @Column(precision = 12, scale = 2)
    private BigDecimal presupuestoMensual;
    
    @Column(length = 3)
    private String monedaPresupuesto = "PEN";
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_padre_id")
    private GastoCategoriaEntity categoriaPadre;
    
    @OneToMany(mappedBy = "categoriaPadre", fetch = FetchType.LAZY)
    private List<GastoCategoriaEntity> subcategorias = new ArrayList<>();
    
    @OneToMany(mappedBy = "categoria", fetch = FetchType.LAZY)
    private List<GastoEntity> gastos = new ArrayList<>();
    
    @CreationTimestamp
    private LocalDateTime fechaCreacion;
    
    @UpdateTimestamp
    private LocalDateTime fechaActualizacion;
}
```

### 📝 **DTOs**

```java
// CreateGastoDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Valid
public class CreateGastoDto {
    @NotBlank(message = "La descripción es obligatoria")
    @Size(max = 200, message = "La descripción no puede exceder 200 caracteres")
    private String descripcion;
    
    @NotNull(message = "El monto es obligatorio")
    @DecimalMin(value = "0.01", message = "El monto debe ser mayor a 0")
    @Digits(integer = 10, fraction = 2, message = "Formato de monto inválido")
    private BigDecimal monto;
    
    @NotBlank(message = "La moneda es obligatoria")
    @Pattern(regexp = "^(PEN|USD|EUR)$", message = "Moneda inválida")
    private String moneda;
    
    @NotNull(message = "La fecha es obligatoria")
    @PastOrPresent(message = "La fecha no puede ser futura")
    private LocalDateTime fecha;
    
    @NotNull(message = "El contenedor es obligatorio")
    @Positive(message = "ID de contenedor inválido")
    private Long contenedorId;
    
    @NotNull(message = "El proveedor es obligatorio")
    @Positive(message = "ID de proveedor inválido")
    private Long proveedorId;
    
    @NotNull(message = "La categoría es obligatoria")
    @Positive(message = "ID de categoría inválido")
    private Long categoriaId;
    
    @Pattern(regexp = "^[A-Z0-9\\-]{1,50}$", message = "Formato de número de factura inválido")
    private String numeroFactura;
    
    @Valid
    private TipoDocumento tipoDocumento;
    
    @Future(message = "La fecha de vencimiento debe ser futura")
    private LocalDate fechaVencimiento;
    
    @Size(max = 1000, message = "Las observaciones no pueden exceder 1000 caracteres")
    private String observaciones;
    
    private Boolean facturable = true;
    
    @Size(max = 100, message = "El centro de costo no puede exceder 100 caracteres")
    private String centroCosto;
    
    @Valid
    private List<CreateDocumentoDto> documentos = new ArrayList<>();
}

// UpdateGastoDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Valid
public class UpdateGastoDto {
    @Size(max = 200, message = "La descripción no puede exceder 200 caracteres")
    private String descripcion;
    
    @DecimalMin(value = "0.01", message = "El monto debe ser mayor a 0")
    @Digits(integer = 10, fraction = 2, message = "Formato de monto inválido")
    private BigDecimal monto;
    
    @Pattern(regexp = "^(PEN|USD|EUR)$", message = "Moneda inválida")
    private String moneda;
    
    @PastOrPresent(message = "La fecha no puede ser futura")
    private LocalDateTime fecha;
    
    @Positive(message = "ID de proveedor inválido")
    private Long proveedorId;
    
    @Positive(message = "ID de categoría inválido")
    private Long categoriaId;
    
    private String numeroFactura;
    private TipoDocumento tipoDocumento;
    private LocalDate fechaVencimiento;
    private String observaciones;
    private Boolean facturable;
    private String centroCosto;
}

// GastoResponseDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class GastoResponseDto {
    private Long id;
    private String descripcion;
    private BigDecimal monto;
    private String moneda;
    private LocalDateTime fecha;
    private EstadoGasto estado;
    private String numeroFactura;
    private TipoDocumento tipoDocumento;
    private LocalDate fechaVencimiento;
    private String observaciones;
    private Boolean facturable;
    private String centroCosto;
    
    // Campos calculados
    private BigDecimal saldoPendiente;
    private BigDecimal montoPagado;
    private Boolean vencido;
    private Integer diasVencimiento;
    private Boolean pagadoCompleto;
    
    // Relaciones
    private ContenedorResumenDto contenedor;
    private ProveedorResumenDto proveedor;
    private GastoCategoriaDto categoria;
    
    // Aprobación
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private AprobacionDto aprobacion;
    
    // Documentos y pagos (opcionales)
    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    private List<DocumentoGastoDto> documentos;
    
    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    private List<PagoResumenDto> pagos;
    
    // Metadatos
    private LocalDateTime fechaCreacion;
    private LocalDateTime fechaActualizacion;
    private UsuarioResumenDto creadoPor;
    private UsuarioResumenDto aprobadoPor;
}

// GastoListDto.java - Para listados optimizados
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GastoListDto {
    private Long id;
    private String descripcion;
    private BigDecimal monto;
    private String moneda;
    private LocalDateTime fecha;
    private EstadoGasto estado;
    private String numeroFactura;
    private LocalDate fechaVencimiento;
    private BigDecimal saldoPendiente;
    private Boolean vencido;
    
    // Referencias simplificadas
    private String contenedorCodigo;
    private String proveedorNombre;
    private String categoriaNombre;
}

// ResumenGastosDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumenGastosDto {
    private LocalDateTime fechaGeneracion;
    private FiltrosAplicadosDto filtros;
    
    private ResumenGeneralDto resumenGeneral;
    private Map<String, BigDecimal> totalPorMoneda;
    private Map<String, BigDecimal> totalPorCategoria;
    private Map<String, BigDecimal> totalPorProveedor;
    private Map<EstadoGasto, Integer> cantidadPorEstado;
    
    private List<GastoMensualDto> tendenciaMensual;
    private List<AlertaGastoDto> alertas;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResumenGeneralDto {
        private Integer totalGastos;
        private BigDecimal montoTotal;
        private BigDecimal promedioGasto;
        private BigDecimal gastoMayor;
        private BigDecimal gastoMenor;
        private Integer gastosVencidos;
        private BigDecimal montoVencido;
        private Integer gastosPendientesAprobacion;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AlertaGastoDto {
        private TipoAlerta tipo;
        private String mensaje;
        private BigDecimal monto;
        private LocalDate fecha;
        private String referencia;
    }
    
    public enum TipoAlerta {
        VENCIMIENTO_PROXIMO, LIMITE_PRESUPUESTO, GASTO_INUSUAL, APROBACION_PENDIENTE
    }
}
```

## 🔌 Endpoints de la API

### 1. **Listar Gastos**

```http
GET /gastos
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción | Ejemplo |
|-----------|------|-------------|---------|
| `page` | `integer` | Número de página (0-based) | `0` |
| `pageSize` | `integer` | Tamaño de página (max 100) | `20` |
| `sort` | `string` | Campo de ordenamiento | `fecha,desc` |
| `descripcion` | `string` | Filtro por descripción (like) | `transporte` |
| `contenedorId` | `long` | Filtro por contenedor | `123` |
| `proveedorId` | `long` | Filtro por proveedor | `456` |
| `categoriaId` | `long` | Filtro por categoría | `789` |
| `estado` | `string` | Filtro por estado | `PENDIENTE` |
| `moneda` | `string` | Filtro por moneda | `PEN` |
| `fechaDesde` | `date` | Fecha de inicio | `2024-01-01` |
| `fechaHasta` | `date` | Fecha de fin | `2024-01-31` |
| `montoMinimo` | `decimal` | Monto mínimo | `100.00` |
| `montoMaximo` | `decimal` | Monto máximo | `5000.00` |
| `vencidos` | `boolean` | Solo gastos vencidos | `true` |
| `pendientesAprobacion` | `boolean` | Solo pendientes de aprobación | `true` |
| `fields` | `string` | Selección de campos | `id,descripcion,monto,estado` |

#### Ejemplo de Request

```http
GET /gastos?page=0&pageSize=10&estado=PENDIENTE&moneda=PEN&fechaDesde=2024-01-01&sort=fecha,desc
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "data": [
        {
            "id": 1,
            "descripcion": "Transporte terrestre Callao-Lima",
            "monto": 850.00,
            "moneda": "PEN",
            "fecha": "2024-01-15T14:30:00",
            "estado": "PENDIENTE",
            "numeroFactura": "F001-00123",
            "fechaVencimiento": "2024-02-15",
            "saldoPendiente": 850.00,
            "vencido": false,
            "diasVencimiento": 31,
            "contenedorCodigo": "ABCD1234567",
            "proveedorNombre": "Transportes Rápidos SAC",
            "categoriaNombre": "Transporte Terrestre"
        },
        {
            "id": 2,
            "descripcion": "Maniobras portuarias y estiba",
            "monto": 1200.00,
            "moneda": "PEN",
            "fecha": "2024-01-14T09:15:00",
            "estado": "APROBADO",
            "numeroFactura": "F002-00456",
            "fechaVencimiento": "2024-02-14",
            "saldoPendiente": 1200.00,
            "vencido": false,
            "diasVencimiento": 30,
            "contenedorCodigo": "EFGH7654321",
            "proveedorNombre": "Servicios Portuarios del Sur",
            "categoriaNombre": "Servicios Portuarios"
        }
    ],
    "meta": {
        "page": 0,
        "pageSize": 10,
        "totalElements": 45,
        "totalPages": 5,
        "hasNext": true,
        "hasPrevious": false
    }
}
```

### 2. **Obtener Gasto por ID**

```http
GET /gastos/{id}
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `fields` | `string` | Campos a incluir |
| `includeDocumentos` | `boolean` | Incluir documentos |
| `includePagos` | `boolean` | Incluir historial de pagos |

#### Ejemplo de Request

```http
GET /gastos/1?includeDocumentos=true&includePagos=true
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "id": 1,
    "descripcion": "Transporte terrestre Callao-Lima",
    "monto": 850.00,
    "moneda": "PEN",
    "fecha": "2024-01-15T14:30:00",
    "estado": "APROBADO",
    "numeroFactura": "F001-00123",
    "tipoDocumento": "FACTURA",
    "fechaVencimiento": "2024-02-15",
    "observaciones": "Transporte urgente solicitado por cliente",
    "facturable": true,
    "centroCosto": "OPERACIONES",
    "saldoPendiente": 850.00,
    "montoPagado": 0.00,
    "vencido": false,
    "diasVencimiento": 31,
    "pagadoCompleto": false,
    "contenedor": {
        "id": 123,
        "codigo": "ABCD1234567",
        "estado": "EN_TRANSITO",
        "naviera": {
            "id": 1,
            "nombre": "Maersk Line"
        }
    },
    "proveedor": {
        "id": 1,
        "nombre": "Transportes Rápidos SAC",
        "ruc": "20123456789",
        "categoria": "TRANSPORTE"
    },
    "categoria": {
        "id": 1,
        "nombre": "Transporte Terrestre",
        "codigo": "TT",
        "descripcion": "Servicios de transporte por carretera"
    },
    "aprobacion": {
        "fechaAprobacion": "2024-01-16T09:00:00",
        "aprobadoPor": {
            "id": 5,
            "nombre": "Carlos Mendoza",
            "email": "carlos.mendoza@sncontenedores.com"
        },
        "comentarioAprobacion": "Aprobado según procedimiento estándar",
        "estadoAprobacion": "APROBADO"
    },
    "documentos": [
        {
            "id": 1,
            "nombre": "factura_F001-00123.pdf",
            "rutaArchivo": "/uploads/gastos/1/factura_F001-00123.pdf",
            "tipoMime": "application/pdf",
            "tamanoBytes": 245760,
            "fechaSubida": "2024-01-15T14:35:00",
            "subidoPor": {
                "id": 3,
                "nombre": "Ana García"
            }
        }
    ],
    "pagos": [],
    "fechaCreacion": "2024-01-15T14:30:00",
    "fechaActualizacion": "2024-01-16T09:00:00",
    "creadoPor": {
        "id": 3,
        "nombre": "Ana García",
        "email": "ana.garcia@sncontenedores.com"
    },
    "aprobadoPor": {
        "id": 5,
        "nombre": "Carlos Mendoza",
        "email": "carlos.mendoza@sncontenedores.com"
    }
}
```

### 3. **Crear Gasto**

```http
POST /gastos
```

#### Ejemplo de Request

```json
{
    "descripcion": "Seguro de carga internacional",
    "monto": 450.00,
    "moneda": "USD",
    "fecha": "2024-01-20T10:00:00",
    "contenedorId": 123,
    "proveedorId": 8,
    "categoriaId": 5,
    "numeroFactura": "SEG-2024-001",
    "tipoDocumento": "FACTURA",
    "fechaVencimiento": "2024-02-20",
    "observaciones": "Seguro para contenedor con productos electrónicos",
    "facturable": true,
    "centroCosto": "SEGUROS",
    "documentos": [
        {
            "nombre": "poliza_seguro.pdf",
            "rutaArchivo": "/temp/uploads/poliza_seguro.pdf",
            "tipoMime": "application/pdf"
        }
    ]
}
```

#### Ejemplo de Response

```json
{
    "id": 25,
    "descripcion": "Seguro de carga internacional",
    "monto": 450.00,
    "moneda": "USD",
    "fecha": "2024-01-20T10:00:00",
    "estado": "PENDIENTE",
    "numeroFactura": "SEG-2024-001",
    "tipoDocumento": "FACTURA",
    "fechaVencimiento": "2024-02-20",
    "observaciones": "Seguro para contenedor con productos electrónicos",
    "facturable": true,
    "centroCosto": "SEGUROS",
    "saldoPendiente": 450.00,
    "montoPagado": 0.00,
    "vencido": false,
    "diasVencimiento": 31,
    "pagadoCompleto": false,
    "contenedor": {
        "id": 123,
        "codigo": "ABCD1234567"
    },
    "proveedor": {
        "id": 8,
        "nombre": "Seguros Pacífico SAA"
    },
    "categoria": {
        "id": 5,
        "nombre": "Seguros"
    },
    "aprobacion": {
        "estadoAprobacion": "PENDIENTE"
    },
    "documentos": [
        {
            "id": 15,
            "nombre": "poliza_seguro.pdf",
            "rutaArchivo": "/uploads/gastos/25/poliza_seguro.pdf",
            "tipoMime": "application/pdf",
            "tamanoBytes": 187392,
            "fechaSubida": "2024-01-20T10:05:00"
        }
    ],
    "fechaCreacion": "2024-01-20T10:00:00",
    "fechaActualizacion": "2024-01-20T10:00:00"
}
```

### 4. **Actualizar Gasto**

```http
PUT /gastos/{id}
```

#### Ejemplo de Request

```json
{
    "monto": 475.00,
    "observaciones": "Seguro para contenedor con productos electrónicos - Monto ajustado por cobertura adicional",
    "fechaVencimiento": "2024-02-25"
}
```

### 5. **Aprobar/Rechazar Gasto**

```http
POST /gastos/{id}/aprobar
```

#### Ejemplo de Request

```json
{
    "aprobado": true,
    "comentario": "Gasto aprobado según presupuesto asignado",
    "montoAprobado": 450.00
}
```

#### Ejemplo de Response

```json
{
    "id": 25,
    "estado": "APROBADO",
    "aprobacion": {
        "fechaAprobacion": "2024-01-20T15:30:00",
        "aprobadoPor": {
            "id": 5,
            "nombre": "Carlos Mendoza",
            "email": "carlos.mendoza@sncontenedores.com"
        },
        "comentarioAprobacion": "Gasto aprobado según presupuesto asignado",
        "estadoAprobacion": "APROBADO"
    },
    "montoAprobado": 450.00,
    "fechaActualizacion": "2024-01-20T15:30:00"
}
```

### 6. **Resumen y Totales**

#### 6.1 Totales por Moneda

```http
GET /gastos/totales-moneda
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `fechaDesde` | `date` | Fecha de inicio |
| `fechaHasta` | `date` | Fecha de fin |
| `contenedorId` | `long` | Filtro por contenedor |
| `categoriaId` | `long` | Filtro por categoría |
| `estado` | `string` | Filtro por estado |

#### Ejemplo de Response

```json
{
    "periodo": {
        "desde": "2024-01-01",
        "hasta": "2024-01-31"
    },
    "totales": {
        "PEN": {
            "total": 45600.00,
            "cantidad": 35,
            "promedio": 1302.86
        },
        "USD": {
            "total": 12800.00,
            "cantidad": 8,
            "promedio": 1600.00
        },
        "EUR": {
            "total": 2400.00,
            "cantidad": 2,
            "promedio": 1200.00
        }
    },
    "resumen": {
        "totalGeneral": 60800.00,
        "totalGastos": 45,
        "promedioGeneral": 1351.11
    }
}
```

#### 6.2 Resumen Detallado

```http
GET /gastos/resumen
```

#### Ejemplo de Response

```json
{
    "fechaGeneracion": "2024-01-20T16:00:00",
    "filtros": {
        "fechaDesde": "2024-01-01",
        "fechaHasta": "2024-01-31",
        "moneda": null,
        "estado": null
    },
    "resumenGeneral": {
        "totalGastos": 45,
        "montoTotal": 60800.00,
        "promedioGasto": 1351.11,
        "gastoMayor": 5600.00,
        "gastoMenor": 85.00,
        "gastosVencidos": 3,
        "montoVencido": 2400.00,
        "gastosPendientesAprobacion": 8
    },
    "totalPorMoneda": {
        "PEN": 45600.00,
        "USD": 12800.00,
        "EUR": 2400.00
    },
    "totalPorCategoria": {
        "Transporte Terrestre": 18500.00,
        "Servicios Portuarios": 15200.00,
        "Documentación": 8900.00,
        "Seguros": 7800.00,
        "Almacenaje": 6200.00,
        "Otros": 4200.00
    },
    "totalPorProveedor": {
        "Transportes Rápidos SAC": 12600.00,
        "Servicios Portuarios del Sur": 9800.00,
        "Aduanas Express EIRL": 7500.00,
        "Seguros Pacífico SAA": 6200.00,
        "Almacenes del Puerto": 5100.00
    },
    "cantidadPorEstado": {
        "PENDIENTE": 15,
        "APROBADO": 18,
        "PAGADO": 10,
        "PARCIALMENTE_PAGADO": 2
    },
    "tendenciaMensual": [
        {
            "mes": "2023-12",
            "gastos": 38,
            "monto": 52400.00
        },
        {
            "mes": "2024-01",
            "gastos": 45,
            "monto": 60800.00
        }
    ],
    "alertas": [
        {
            "tipo": "VENCIMIENTO_PROXIMO",
            "mensaje": "3 gastos vencen en los próximos 7 días",
            "monto": 3200.00,
            "fecha": "2024-01-27",
            "referencia": "IDs: 23, 24, 25"
        },
        {
            "tipo": "LIMITE_PRESUPUESTO",
            "mensaje": "Categoría 'Transporte' excede presupuesto mensual",
            "monto": 18500.00,
            "fecha": "2024-01-20",
            "referencia": "Presupuesto: 15000.00"
        }
    ]
}
```

### 7. **Análisis y Reportes**

#### 7.1 Análisis por Categoría

```http
GET /gastos/analisis/categoria/{categoriaId}
```

#### Ejemplo de Response

```json
{
    "categoria": {
        "id": 1,
        "nombre": "Transporte Terrestre",
        "codigo": "TT",
        "presupuestoMensual": 15000.00
    },
    "periodo": {
        "desde": "2024-01-01",
        "hasta": "2024-01-31"
    },
    "estadisticas": {
        "totalGastos": 18,
        "montoTotal": 18500.00,
        "promedio": 1027.78,
        "gastosAprobados": 12,
        "gastosRechazados": 1,
        "gastosPendientes": 5
    },
    "presupuesto": {
        "asignado": 15000.00,
        "utilizado": 18500.00,
        "disponible": -3500.00,
        "porcentajeUso": 123.33,
        "excedido": true
    },
    "distribucionPorProveedor": [
        {
            "proveedor": {
                "id": 1,
                "nombre": "Transportes Rápidos SAC"
            },
            "gastos": 8,
            "monto": 8200.00,
            "porcentaje": 44.32
        },
        {
            "proveedor": {
                "id": 12,
                "nombre": "Logística del Norte EIRL"
            },
            "gastos": 6,
            "monto": 6500.00,
            "porcentaje": 35.14
        }
    ],
    "tendenciaSemanal": [
        {
            "semana": "2024-W01",
            "gastos": 4,
            "monto": 4200.00
        },
        {
            "semana": "2024-W02",
            "gastos": 6,
            "monto": 6800.00
        },
        {
            "semana": "2024-W03",
            "gastos": 5,
            "monto": 5100.00
        },
        {
            "semana": "2024-W04",
            "gastos": 3,
            "monto": 2400.00
        }
    ]
}
```

#### 7.2 Gastos Pendientes de Aprobación

```http
GET /gastos/pendientes-aprobacion
```

#### Ejemplo de Response

```json
{
    "resumen": {
        "totalPendientes": 8,
        "montoTotal": 12400.00,
        "antiguedadPromedio": 3.5,
        "masAntiguo": 7
    },
    "gastos": [
        {
            "id": 25,
            "descripcion": "Seguro de carga internacional",
            "monto": 450.00,
            "moneda": "USD",
            "fecha": "2024-01-15T10:00:00",
            "diasPendiente": 5,
            "contenedorCodigo": "ABCD1234567",
            "proveedorNombre": "Seguros Pacífico SAA",
            "categoriaNombre": "Seguros",
            "creadoPor": {
                "id": 3,
                "nombre": "Ana García"
            }
        }
    ],
    "alertasPorAntiguedad": {
        "masde7dias": 2,
        "masde3dias": 5,
        "masde1dia": 8
    }
}
```

#### 7.3 Proyección de Gastos

```http
GET /gastos/proyeccion
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `meses` | `integer` | Meses a proyectar |
| `metodo` | `string` | `promedio`, `tendencia`, `estacional` |

#### Ejemplo de Response

```json
{
    "metodoProyeccion": "tendencia",
    "periodoBase": {
        "desde": "2023-07-01",
        "hasta": "2024-01-31"
    },
    "proyecciones": [
        {
            "mes": "2024-02",
            "gastoEstimado": 63200.00,
            "confianza": 85.2,
            "factores": {
                "tendenciaHistorica": 58000.00,
                "estacionalidad": 1.09,
                "eventos": 0.00
            }
        },
        {
            "mes": "2024-03",
            "gastoEstimado": 65800.00,
            "confianza": 82.1,
            "factores": {
                "tendenciaHistorica": 60300.00,
                "estacionalidad": 1.09,
                "eventos": 0.00
            }
        }
    ],
    "resumenProyeccion": {
        "totalProyectado": 387600.00,
        "variacionPromedio": 4.2,
        "confianzaPromedio": 79.8
    },
    "recomendaciones": [
        "Considerar renegociar tarifas con transportistas principales",
        "Evaluar optimización de rutas para reducir costos de transporte",
        "Implementar control presupuestario más estricto en categoría 'Otros'"
    ]
}
```

## 🔧 Implementación del Service

```java
// GastoService.java
@Service
@Transactional
@Slf4j
public class GastoService {
    
    @Autowired
    private GastoRepository repository;
    
    @Autowired
    private ContenedorRepository contenedorRepository;
    
    @Autowired
    private ProveedorRepository proveedorRepository;
    
    @Autowired
    private GastoCategoriaRepository categoriaRepository;
    
    @Autowired
    private NotificationService notificationService;
    
    @Cacheable(value = "gastos-totales", key = "#filtros.toString()")
    public Map<String, TotalPorMonedaDto> getTotalesPorMoneda(GastoFiltrosDto filtros) {
        List<GastoTotalProjection> totales = repository.findTotalesPorMoneda(
            filtros.getFechaDesde(),
            filtros.getFechaHasta(),
            filtros.getContenedorId(),
            filtros.getCategoriaId(),
            filtros.getEstado()
        );
        
        return totales.stream()
            .collect(Collectors.toMap(
                GastoTotalProjection::getMoneda,
                t -> TotalPorMonedaDto.builder()
                    .total(t.getTotal())
                    .cantidad(t.getCantidad())
                    .promedio(t.getTotal().divide(
                        BigDecimal.valueOf(t.getCantidad()), 
                        RoundingMode.HALF_UP))
                    .build()
            ));
    }
    
    public Page<GastoResponseDto> findAll(
            GastoSearchCriteria criteria,
            Pageable pageable,
            Set<String> fields) {
        
        Specification<GastoEntity> spec = buildSpecification(criteria);
        Page<GastoEntity> entities = repository.findAll(spec, pageable);
        
        return entities.map(entity -> convertToDto(entity, fields));
    }
    
    public GastoResponseDto create(CreateGastoDto createDto) {
        // Validaciones de negocio
        validateCreateGasto(createDto);
        
        // Verificar existencia de relaciones
        ContenedorEntity contenedor = contenedorRepository.findById(createDto.getContenedorId())
            .orElseThrow(() -> new ContenedorNotFoundException(createDto.getContenedorId()));
            
        ProveedorEntity proveedor = proveedorRepository.findById(createDto.getProveedorId())
            .orElseThrow(() -> new ProveedorNotFoundException(createDto.getProveedorId()));
            
        GastoCategoriaEntity categoria = categoriaRepository.findById(createDto.getCategoriaId())
            .orElseThrow(() -> new CategoriaNotFoundException(createDto.getCategoriaId()));
        
        // Validar límite de crédito del proveedor
        validateLimiteCredito(proveedor, createDto.getMonto());
        
        GastoEntity entity = mapToEntity(createDto, contenedor, proveedor, categoria);
        GastoEntity saved = repository.save(entity);
        
        // Procesar documentos
        if (!createDto.getDocumentos().isEmpty()) {
            processDocumentos(saved, createDto.getDocumentos());
        }
        
        // Enviar notificaciones
        enviarNotificacionNuevoGasto(saved);
        
        log.info("Gasto created: {} - {} {} (ID: {})", 
            saved.getDescripcion(), saved.getMonto(), saved.getMoneda(), saved.getId());
            
        return convertToDto(saved, Set.of());
    }
    
    public GastoResponseDto aprobar(Long id, AprobarGastoDto aprobarDto) {
        GastoEntity entity = repository.findById(id)
            .orElseThrow(() -> new GastoNotFoundException(id));
            
        if (entity.getEstado() != EstadoGasto.PENDIENTE) {
            throw new BusinessRuleException(
                "Solo se pueden aprobar gastos en estado PENDIENTE",
                "Invalid state for approval: " + entity.getEstado()
            );
        }
        
        // Verificar permisos de aprobación
        validateApprovalPermissions(entity, aprobarDto.getMonto());
        
        if (aprobarDto.isAprobado()) {
            entity.setEstado(EstadoGasto.APROBADO);
            entity.setMontoAprobado(aprobarDto.getMontoAprobado());
            
            AprobacionEmbeddable aprobacion = AprobacionEmbeddable.builder()
                .fechaAprobacion(LocalDateTime.now())
                .aprobadoPor(getCurrentUserId())
                .comentarioAprobacion(aprobarDto.getComentario())
                .estadoAprobacion(EstadoAprobacion.APROBADO)
                .build();
                
            entity.setAprobacion(aprobacion);
            
            log.info("Gasto approved: ID {} by user {}", id, getCurrentUserId());
        } else {
            entity.setEstado(EstadoGasto.RECHAZADO);
            
            AprobacionEmbeddable aprobacion = AprobacionEmbeddable.builder()
                .fechaAprobacion(LocalDateTime.now())
                .aprobadoPor(getCurrentUserId())
                .comentarioAprobacion(aprobarDto.getComentario())
                .estadoAprobacion(EstadoAprobacion.RECHAZADO)
                .build();
                
            entity.setAprobacion(aprobacion);
            
            log.info("Gasto rejected: ID {} by user {}", id, getCurrentUserId());
        }
        
        GastoEntity updated = repository.save(entity);
        
        // Enviar notificaciones
        enviarNotificacionAprobacion(updated, aprobarDto.isAprobado());
        
        return convertToDto(updated, Set.of());
    }
    
    public ResumenGastosDto getResumen(GastoFiltrosDto filtros) {
        // Usar cache para resúmenes frecuentes
        String cacheKey = buildCacheKey(filtros);
        ResumenGastosDto cached = getCachedResumen(cacheKey);
        if (cached != null) return cached;
        
        List<GastoEntity> gastos = repository.findByFiltros(filtros);
        
        ResumenGastosDto resumen = ResumenGastosDto.builder()
            .fechaGeneracion(LocalDateTime.now())
            .filtros(FiltrosAplicadosDto.from(filtros))
            .resumenGeneral(calculateResumenGeneral(gastos))
            .totalPorMoneda(calculateTotalPorMoneda(gastos))
            .totalPorCategoria(calculateTotalPorCategoria(gastos))
            .totalPorProveedor(calculateTotalPorProveedor(gastos))
            .cantidadPorEstado(calculateCantidadPorEstado(gastos))
            .tendenciaMensual(calculateTendenciaMensual(gastos))
            .alertas(generateAlertas(gastos))
            .build();
            
        cacheResumen(cacheKey, resumen);
        return resumen;
    }
    
    private void validateCreateGasto(CreateGastoDto dto) {
        List<String> errors = new ArrayList<>();
        
        // Validar monto vs presupuesto de categoría
        GastoCategoriaEntity categoria = categoriaRepository.findById(dto.getCategoriaId())
            .orElse(null);
            
        if (categoria != null && categoria.getPresupuestoMensual() != null) {
            BigDecimal gastoMensual = repository.findTotalMensualByCategoria(
                dto.getCategoriaId(), 
                dto.getFecha().getYear(),
                dto.getFecha().getMonthValue()
            );
            
            BigDecimal proyectado = gastoMensual.add(dto.getMonto());
            if (proyectado.compareTo(categoria.getPresupuestoMensual()) > 0) {
                errors.add("El gasto excedería el presupuesto mensual de la categoría");
            }
        }
        
        // Validar duplicados por número de factura
        if (dto.getNumeroFactura() != null && 
            repository.existsByNumeroFacturaAndProveedor(
                dto.getNumeroFactura(), dto.getProveedorId())) {
            errors.add("Ya existe un gasto con este número de factura para el proveedor");
        }
        
        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }
    }
    
    private void validateLimiteCredito(ProveedorEntity proveedor, BigDecimal nuevoMonto) {
        if (proveedor.getLimiteCredito() != null) {
            BigDecimal saldoActual = proveedor.getSaldoPendiente();
            BigDecimal nuevoSaldo = saldoActual.add(nuevoMonto);
            
            if (nuevoSaldo.compareTo(proveedor.getLimiteCredito()) > 0) {
                throw new BusinessRuleException(
                    "El gasto excedería el límite de crédito del proveedor",
                    String.format("Credit limit exceeded: %s > %s", 
                        nuevoSaldo, proveedor.getLimiteCredito()),
                    Map.of(
                        "saldoActual", saldoActual,
                        "nuevoMonto", nuevoMonto,
                        "limiteCredito", proveedor.getLimiteCredito()
                    )
                );
            }
        }
    }
    
    @Async
    private void enviarNotificacionNuevoGasto(GastoEntity gasto) {
        NotificationDto notification = NotificationDto.builder()
            .tipo(TipoNotificacion.NUEVO_GASTO)
            .titulo("Nuevo Gasto Registrado")
            .mensaje(String.format("Se ha registrado un nuevo gasto: %s por %s %s",
                gasto.getDescripcion(), gasto.getMonto(), gasto.getMoneda()))
            .referencia("gasto:" + gasto.getId())
            .destinatarios(getApprovers())
            .build();
            
        notificationService.enviar(notification);
    }
}
```

## 🎨 Implementación Frontend

### React Hook para Gastos

```typescript
// hooks/useGastos.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface GastoFilters {
    page?: number;
    pageSize?: number;
    contenedorId?: number;
    proveedorId?: number;
    categoriaId?: number;
    estado?: string;
    moneda?: string;
    fechaDesde?: string;
    fechaHasta?: string;
    vencidos?: boolean;
}

export const useGastos = (filters: GastoFilters = {}) => {
    return useQuery({
        queryKey: ['gastos', filters],
        queryFn: () => gastoService.list(filters),
        staleTime: 2 * 60 * 1000, // 2 minutos
    });
};

export const useGasto = (id: number, options: {
    includeDocumentos?: boolean;
    includePagos?: boolean;
} = {}) => {
    return useQuery({
        queryKey: ['gasto', id, options],
        queryFn: () => gastoService.getById(id, options),
        enabled: !!id,
    });
};

export const useCreateGasto = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: gastoService.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['gastos'] });
            queryClient.invalidateQueries({ queryKey: ['gastos-totales'] });
            queryClient.invalidateQueries({ queryKey: ['gastos-resumen'] });
        }
    });
};

export const useAprobarGasto = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: AprobarGastoDto }) =>
            gastoService.aprobar(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['gastos'] });
            queryClient.invalidateQueries({ queryKey: ['gastos-pendientes'] });
        }
    });
};

export const useGastosResumen = (filtros: GastoFilters) => {
    return useQuery({
        queryKey: ['gastos-resumen', filtros],
        queryFn: () => gastoService.getResumen(filtros),
        staleTime: 5 * 60 * 1000, // 5 minutos
    });
};

export const useGastosTotales = (filtros: GastoFilters) => {
    return useQuery({
        queryKey: ['gastos-totales', filtros],
        queryFn: () => gastoService.getTotalesPorMoneda(filtros),
        staleTime: 10 * 60 * 1000, // 10 minutos
    });
};
```

### Dashboard de Gastos

```typescript
// components/GastosDashboard.tsx
import React, { useState } from 'react';
import { useGastosResumen, useGastosTotales } from '../hooks/useGastos';

const GastosDashboard: React.FC = () => {
    const [filtros, setFiltros] = useState({
        fechaDesde: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        fechaHasta: new Date().toISOString().split('T')[0]
    });
    
    const { data: resumen, isLoading: loadingResumen } = useGastosResumen(filtros);
    const { data: totales, isLoading: loadingTotales } = useGastosTotales(filtros);
    
    if (loadingResumen || loadingTotales) return <DashboardSkeleton />;
    
    return (
        <div className="gastos-dashboard">
            <div className="dashboard-header">
                <h1>Dashboard de Gastos</h1>
                <GastosFiltros filtros={filtros} onChange={setFiltros} />
            </div>
            
            {/* Métricas principales */}
            <div className="metrics-grid">
                <MetricCard
                    title="Total Gastos"
                    value={resumen?.resumenGeneral.totalGastos || 0}
                    format="number"
                    icon="📊"
                />
                
                <MetricCard
                    title="Monto Total (PEN)"
                    value={totales?.PEN?.total || 0}
                    format="currency"
                    currency="PEN"
                    icon="💰"
                />
                
                <MetricCard
                    title="Promedio por Gasto"
                    value={resumen?.resumenGeneral.promedioGasto || 0}
                    format="currency"
                    currency="PEN"
                    icon="📈"
                />
                
                <MetricCard
                    title="Gastos Vencidos"
                    value={resumen?.resumenGeneral.gastosVencidos || 0}
                    format="number"
                    color={resumen?.resumenGeneral.gastosVencidos > 0 ? 'danger' : 'success'}
                    icon="⚠️"
                />
            </div>
            
            {/* Alertas */}
            {resumen?.alertas && resumen.alertas.length > 0 && (
                <AlertasPanel alertas={resumen.alertas} />
            )}
            
            {/* Gráficos */}
            <div className="charts-grid">
                <div className="chart-container">
                    <h3>Distribución por Categoría</h3>
                    <PieChart data={resumen?.totalPorCategoria} />
                </div>
                
                <div className="chart-container">
                    <h3>Tendencia Mensual</h3>
                    <LineChart data={resumen?.tendenciaMensual} />
                </div>
                
                <div className="chart-container">
                    <h3>Top Proveedores</h3>
                    <BarChart data={resumen?.totalPorProveedor} limit={5} />
                </div>
                
                <div className="chart-container">
                    <h3>Estados de Gastos</h3>
                    <DonutChart data={resumen?.cantidadPorEstado} />
                </div>
            </div>
            
            {/* Resumen por moneda */}
            <div className="currency-summary">
                <h3>Resumen por Moneda</h3>
                <div className="currency-cards">
                    {Object.entries(totales || {}).map(([moneda, data]) => (
                        <CurrencyCard
                            key={moneda}
                            moneda={moneda}
                            total={data.total}
                            cantidad={data.cantidad}
                            promedio={data.promedio}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

const AlertasPanel: React.FC<{ alertas: AlertaGastoDto[] }> = ({ alertas }) => {
    return (
        <div className="alertas-panel">
            <h3>⚠️ Alertas Importantes</h3>
            <div className="alertas-list">
                {alertas.map((alerta, index) => (
                    <div key={index} className={`alerta alerta--${alerta.tipo.toLowerCase()}`}>
                        <div className="alerta-content">
                            <h4>{alerta.mensaje}</h4>
                            {alerta.monto && (
                                <p>Monto: S/ {alerta.monto.toFixed(2)}</p>
                            )}
                            {alerta.fecha && (
                                <p>Fecha: {new Date(alerta.fecha).toLocaleDateString()}</p>
                            )}
                            {alerta.referencia && (
                                <p>Referencia: {alerta.referencia}</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const CurrencyCard: React.FC<{
    moneda: string;
    total: number;
    cantidad: number;
    promedio: number;
}> = ({ moneda, total, cantidad, promedio }) => {
    return (
        <div className="currency-card">
            <div className="currency-header">
                <h4>{moneda}</h4>
                <span className="currency-symbol">{getCurrencySymbol(moneda)}</span>
            </div>
            <div className="currency-metrics">
                <div className="metric">
                    <span className="label">Total</span>
                    <span className="value">{formatCurrency(total, moneda)}</span>
                </div>
                <div className="metric">
                    <span className="label">Cantidad</span>
                    <span className="value">{cantidad}</span>
                </div>
                <div className="metric">
                    <span className="label">Promedio</span>
                    <span className="value">{formatCurrency(promedio, moneda)}</span>
                </div>
            </div>
        </div>
    );
};

const getCurrencySymbol = (moneda: string): string => {
    const symbols = { PEN: 'S/', USD: '$', EUR: '€' };
    return symbols[moneda] || moneda;
};

const formatCurrency = (amount: number, currency: string): string => {
    return new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2
    }).format(amount);
};
```

---

**💰 Esta documentación completa de la API de Gastos incluye todas las funcionalidades necesarias para una gestión eficiente de costos con análisis avanzados, control presupuestario y flujos de aprobación.**
