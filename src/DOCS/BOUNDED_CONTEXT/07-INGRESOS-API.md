# 💵 API de Gestión de Ingresos

## 🎯 Introducción

La API de Ingresos gestiona todos los ingresos económicos relacionados con el manejo de contenedores, incluyendo ingresos por servicios prestados, ventas de contenedores, alquileres, depósitos recibidos y otros conceptos de entrada de dinero al negocio.

## 📊 Modelo de Datos

### 🏗️ **Entidad Principal**

```java
// IngresoEntity.java
@Entity
@Table(name = "ingreso")
@SQLDelete(sql = "UPDATE ingreso SET deleted_at = NOW(3) WHERE id=?")
@Where(clause = "deleted_at IS NULL")
@Getter @Setter
public class IngresoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private LocalDateTime fecha;
    
    @Column(name = "categoria_id", nullable = false)
    private Long categoriaId;
    
    @Column(length = 512, nullable = false)
    private String concepto;
    
    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal monto;
    
    @Column(length = 3, nullable = false)
    private String moneda; // PEN | USD
    
    @Column(name = "contenedor_id")
    private Long contenedorId;
    
    @Column(name = "created_by_id")
    private Long createdById;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
    
    @PrePersist
    void prePersist() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
    }
    
    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
```

### 📝 **DTOs**

```java
// CreateIngresoDto.java
public record CreateIngresoDto(
    @NotNull(message = "La fecha es obligatoria")
    LocalDateTime fecha,
    
    @NotNull(message = "La categoría es obligatoria")
    Long categoriaId,
    
    @NotBlank(message = "El concepto es obligatorio")
    @Size(max = 512, message = "El concepto no puede exceder 512 caracteres")
    String concepto,
    
    @NotNull(message = "El monto es obligatorio")
    @DecimalMin(value = "0.01", message = "El monto debe ser mayor a 0")
    @Digits(integer = 10, fraction = 2, message = "Formato de monto inválido")
    BigDecimal monto,
    
    @NotBlank(message = "La moneda es obligatoria")
    @Pattern(regexp = "PEN|USD", message = "Moneda debe ser PEN o USD")
    String moneda,
    
    @Size(max = 64, message = "El código de contenedor no puede exceder 64 caracteres")
    String contenedorCodigo
) {}

// UpdateIngresoDto.java
public record UpdateIngresoDto(
    @NotNull(message = "La fecha es obligatoria")
    LocalDateTime fecha,
    
    @NotNull(message = "La categoría es obligatoria")
    Long categoriaId,
    
    @NotBlank(message = "El concepto es obligatorio")
    @Size(max = 512, message = "El concepto no puede exceder 512 caracteres")
    String concepto,
    
    @NotNull(message = "El monto es obligatorio")
    @DecimalMin(value = "0.01", message = "El monto debe ser mayor a 0")
    @Digits(integer = 10, fraction = 2, message = "Formato de monto inválido")
    BigDecimal monto,
    
    @NotBlank(message = "La moneda es obligatoria")
    @Pattern(regexp = "PEN|USD", message = "Moneda debe ser PEN o USD")
    String moneda,
    
    @Size(max = 64, message = "El código de contenedor no puede exceder 64 caracteres")
    String contenedorCodigo
) {}

// IngresoResponseDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class IngresoResponseDto {
    private Long id;
    private LocalDateTime fecha;
    private Long categoriaId;
    private String categoriaNombre;
    private String concepto;
    private BigDecimal monto;
    private String moneda;
    private Long contenedorId;
    private String contenedorCodigo;
    private Long createdById;
    private String createdByUsername;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Campos calculados
    private BigDecimal montoEnPEN;
    private BigDecimal montoEnUSD;
    
    // Relaciones opcionales
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private CategoriaDto categoria;
    
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private ContenedorDto contenedor;
    
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private UsuarioDto createdBy;
}

// IngresoListDto.java - Para listados optimizados
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IngresoListDto {
    private Long id;
    private LocalDateTime fecha;
    private String categoriaNombre;
    private String concepto;
    private BigDecimal monto;
    private String moneda;
    private String contenedorCodigo;
    private String createdByUsername;
    private LocalDateTime createdAt;
}

// EstadisticasIngresoDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EstadisticasIngresoDto {
    private Integer totalIngresos;
    private BigDecimal montoTotalPEN;
    private BigDecimal montoTotalUSD;
    private BigDecimal promedioIngresosPEN;
    private BigDecimal promedioIngresosUSD;
    private BigDecimal ingresoMayorPEN;
    private BigDecimal ingresoMayorUSD;
    private BigDecimal ingresoMenorPEN;
    private BigDecimal ingresoMenorUSD;
    
    // Distribuciones
    private Map<String, BigDecimal> ingresosPorCategoria;
    private Map<String, BigDecimal> ingresosPorMoneda;
    private List<IngresoMensualDto> tendenciaUltimos12Meses;
    
    // Comparaciones
    private BigDecimal crecimientoMensual;
    private BigDecimal crecimientoAnual;
    private String periodoAnalisis;
}

// IngresoMensualDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IngresoMensualDto {
    private String mes;
    private Integer cantidad;
    private BigDecimal montoPEN;
    private BigDecimal montoUSD;
    private BigDecimal montoTotal;
}
```

## 🔌 Endpoints de la API

### 1. **Listar Ingresos**

```http
GET /ingresos
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción | Ejemplo |
|-----------|------|-------------|---------|
| `page` | `integer` | Número de página (0-based) | `0` |
| `pageSize` | `integer` | Tamaño de página (max 200) | `20` |
| `sort` | `string` | Campo de ordenamiento | `fecha,desc` |
| `categoriaId` | `long` | Filtro por categoría | `1` |
| `contenedorId` | `long` | Filtro por contenedor | `5` |
| `search` | `string` | Búsqueda en concepto | `venta` |
| `desde` | `datetime` | Fecha desde (ISO 8601) | `2024-01-01T00:00:00` |
| `hasta` | `datetime` | Fecha hasta (ISO 8601) | `2024-01-31T23:59:59` |

#### Ejemplo de Request

```http
GET /ingresos?page=0&pageSize=10&categoriaId=1&desde=2024-01-01T00:00:00&hasta=2024-01-31T23:59:59&sort=fecha,desc
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "data": [
        {
            "id": 1,
            "fecha": "2024-01-15T10:30:00",
            "categoriaId": 1,
            "categoriaNombre": "Servicios de Importación",
            "concepto": "Servicio de gestión de importación contenedor TCLU1234567",
            "monto": 2500.00,
            "moneda": "PEN",
            "contenedorId": 5,
            "contenedorCodigo": "TCLU1234567",
            "createdById": 2,
            "createdByUsername": "admin",
            "createdAt": "2024-01-15T10:30:00",
            "updatedAt": "2024-01-15T10:30:00"
        },
        {
            "id": 2,
            "fecha": "2024-01-14T14:20:00",
            "categoriaId": 3,
            "categoriaNombre": "Venta de Contenedores",
            "concepto": "Venta de contenedor usado MSKU9876543",
            "monto": 8000.00,
            "moneda": "USD",
            "contenedorId": 8,
            "contenedorCodigo": "MSKU9876543",
            "createdById": 1,
            "createdByUsername": "operador1",
            "createdAt": "2024-01-14T14:20:00",
            "updatedAt": "2024-01-14T14:20:00"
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

### 2. **Obtener Ingreso por ID**

```http
GET /ingresos/{id}
```

#### Ejemplo de Request

```http
GET /ingresos/1
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "id": 1,
    "fecha": "2024-01-15T10:30:00",
    "categoriaId": 1,
    "categoriaNombre": "Servicios de Importación",
    "concepto": "Servicio de gestión de importación contenedor TCLU1234567",
    "monto": 2500.00,
    "moneda": "PEN",
    "montoEnPEN": 2500.00,
    "montoEnUSD": 675.68,
    "contenedorId": 5,
    "contenedorCodigo": "TCLU1234567",
    "createdById": 2,
    "createdByUsername": "admin",
    "categoria": {
        "id": 1,
        "nombre": "Servicios de Importación",
        "descripcion": "Ingresos por servicios de gestión de importaciones",
        "activo": true
    },
    "contenedor": {
        "id": 5,
        "codigo": "TCLU1234567",
        "tipo": "40HC",
        "estado": "ENTREGADO",
        "naviera": "MSC"
    },
    "createdBy": {
        "id": 2,
        "username": "admin",
        "nombre": "Administrador Sistema"
    },
    "createdAt": "2024-01-15T10:30:00",
    "updatedAt": "2024-01-15T10:30:00"
}
```

### 3. **Crear Ingreso**

```http
POST /ingresos
```

**Permisos requeridos**: `ADMIN` o `OPERADOR`

#### Ejemplo de Request

```json
{
    "fecha": "2024-01-20T16:45:00",
    "categoriaId": 2,
    "concepto": "Alquiler de contenedor refrigerado por 30 días",
    "monto": 1800.00,
    "moneda": "USD",
    "contenedorCodigo": "GESU5566778"
}
```

#### Ejemplo de Response

```json
{
    "id": 15,
    "fecha": "2024-01-20T16:45:00",
    "categoriaId": 2,
    "categoriaNombre": "Alquiler de Contenedores",
    "concepto": "Alquiler de contenedor refrigerado por 30 días",
    "monto": 1800.00,
    "moneda": "USD",
    "contenedorId": 12,
    "contenedorCodigo": "GESU5566778",
    "createdById": 2,
    "createdByUsername": "admin",
    "createdAt": "2024-01-20T16:45:00",
    "updatedAt": "2024-01-20T16:45:00"
}
```

### 4. **Actualizar Ingreso**

```http
PUT /ingresos/{id}
```

**Permisos requeridos**: `ADMIN` o `OPERADOR`

#### Ejemplo de Request

```json
{
    "fecha": "2024-01-20T16:45:00",
    "categoriaId": 2,
    "concepto": "Alquiler de contenedor refrigerado por 45 días (extendido)",
    "monto": 2700.00,
    "moneda": "USD",
    "contenedorCodigo": "GESU5566778"
}
```

#### Ejemplo de Response

```json
{
    "id": 15,
    "fecha": "2024-01-20T16:45:00",
    "categoriaId": 2,
    "categoriaNombre": "Alquiler de Contenedores",
    "concepto": "Alquiler de contenedor refrigerado por 45 días (extendido)",
    "monto": 2700.00,
    "moneda": "USD",
    "contenedorId": 12,
    "contenedorCodigo": "GESU5566778",
    "createdById": 2,
    "createdByUsername": "admin",
    "createdAt": "2024-01-20T16:45:00",
    "updatedAt": "2024-01-20T17:30:00"
}
```

### 5. **Eliminar Ingreso**

```http
DELETE /ingresos/{id}
```

**Permisos requeridos**: `ADMIN`

#### Ejemplo de Request

```http
DELETE /ingresos/15
Authorization: Bearer {token}
```

#### Ejemplo de Response

```http
204 No Content
```

### 6. **Buscar Ingresos**

```http
GET /ingresos/buscar
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `q` | `string` | Término de búsqueda |
| `campos` | `string` | Campos donde buscar |
| `limite` | `integer` | Límite de resultados |

#### Ejemplo de Request

```http
GET /ingresos/buscar?q=venta&campos=concepto&limite=10
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "data": [
        {
            "id": 2,
            "fecha": "2024-01-14T14:20:00",
            "categoriaNombre": "Venta de Contenedores",
            "concepto": "Venta de contenedor usado MSKU9876543",
            "monto": 8000.00,
            "moneda": "USD",
            "contenedorCodigo": "MSKU9876543"
        },
        {
            "id": 8,
            "fecha": "2024-01-12T09:15:00",
            "categoriaNombre": "Venta de Contenedores",
            "concepto": "Venta de contenedor reparado TCLU5555666",
            "monto": 12000.00,
            "moneda": "USD",
            "contenedorCodigo": "TCLU5555666"
        }
    ]
}
```

### 7. **Estadísticas de Ingresos**

```http
GET /ingresos/estadisticas
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `desde` | `datetime` | Fecha de inicio |
| `hasta` | `datetime` | Fecha de fin |
| `categoriaId` | `long` | Filtro por categoría |
| `moneda` | `string` | Filtro por moneda |

#### Ejemplo de Request

```http
GET /ingresos/estadisticas?desde=2023-01-01T00:00:00&hasta=2024-01-20T23:59:59
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "periodoAnalisis": "2023-01-01 al 2024-01-20",
    "resumenGeneral": {
        "totalIngresos": 156,
        "montoTotalPEN": 285600.00,
        "montoTotalUSD": 64800.00,
        "promedioIngresosPEN": 1831.28,
        "promedioIngresosUSD": 2160.00,
        "ingresoMayorPEN": 15000.00,
        "ingresoMayorUSD": 12000.00,
        "ingresoMenorPEN": 150.00,
        "ingresoMenorUSD": 200.00
    },
    "distribucionPorCategoria": {
        "Servicios de Importación": {
            "cantidad": 45,
            "montoPEN": 125600.00,
            "montoUSD": 18200.00,
            "porcentaje": 35.2
        },
        "Alquiler de Contenedores": {
            "cantidad": 32,
            "montoPEN": 96000.00,
            "montoUSD": 28600.00,
            "porcentaje": 28.8
        },
        "Venta de Contenedores": {
            "cantidad": 15,
            "montoPEN": 45000.00,
            "montoUSD": 15000.00,
            "porcentaje": 22.1
        },
        "Servicios Varios": {
            "cantidad": 28,
            "montoPEN": 19000.00,
            "montoUSD": 3000.00,
            "porcentaje": 13.9
        }
    },
    "ingresosPorMoneda": {
        "PEN": {
            "cantidad": 126,
            "monto": 285600.00,
            "porcentaje": 73.6
        },
        "USD": {
            "cantidad": 30,
            "monto": 64800.00,
            "porcentaje": 26.4
        }
    },
    "tendenciaUltimos12Meses": [
        {
            "mes": "2023-02",
            "cantidad": 8,
            "montoPEN": 18500.00,
            "montoUSD": 4200.00,
            "montoTotal": 33812.00
        },
        {
            "mes": "2023-03",
            "cantidad": 12,
            "montoPEN": 24600.00,
            "montoUSD": 6800.00,
            "montoTotal": 49640.00
        }
    ],
    "crecimiento": {
        "mensual": 8.5,
        "anual": 24.3,
        "comparativoAnioAnterior": 18.7
    },
    "proyecciones": {
        "ingresoEstimadoFinAno": 420000.00,
        "tendenciaActual": "CRECIENTE",
        "confianzaProyeccion": 0.85
    }
}
```

### 8. **Reportes y Análisis**

#### 8.1 Reporte de Ingresos Mensuales

```http
GET /ingresos/reportes/mensual
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `ano` | `integer` | Año del reporte |
| `mes` | `integer` | Mes específico (opcional) |
| `moneda` | `string` | Filtro por moneda |
| `formato` | `string` | `json`, `pdf`, `excel` |

#### Ejemplo de Request

```http
GET /ingresos/reportes/mensual?ano=2024&formato=json
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "titulo": "Reporte Mensual de Ingresos - 2024",
    "fechaGeneracion": "2024-01-20T18:00:00",
    "resumenAnual": {
        "totalIngresos": 24,
        "montoTotalPEN": 56800.00,
        "montoTotalUSD": 18200.00,
        "objetivoAnual": 500000.00,
        "porcentajeCumplimiento": 18.4
    },
    "detallesPorMes": [
        {
            "mes": 1,
            "nombre": "Enero",
            "ingresos": {
                "cantidad": 24,
                "montoPEN": 56800.00,
                "montoUSD": 18200.00,
                "montoTotalEquivalente": 124416.00
            },
            "comparativo": {
                "mesAnterior": 15.2,
                "anoAnterior": 22.8
            },
            "topCategorias": [
                {
                    "categoria": "Servicios de Importación",
                    "monto": 28400.00,
                    "porcentaje": 45.6
                },
                {
                    "categoria": "Alquiler de Contenedores",
                    "monto": 22100.00,
                    "porcentaje": 35.4
                }
            ]
        }
    ],
    "analisis": {
        "tendencia": "CRECIENTE",
        "variabilidad": "MODERADA",
        "estacionalidad": "BAJA",
        "recomendaciones": [
            "Mantener estrategia actual en servicios de importación",
            "Evaluar oportunidades de crecimiento en alquileres",
            "Diversificar fuentes de ingresos"
        ]
    }
}
```

#### 8.2 Análisis de Rentabilidad por Contenedor

```http
GET /ingresos/analisis/rentabilidad-contenedor
```

#### Ejemplo de Request

```http
GET /ingresos/analisis/rentabilidad-contenedor?contenedorId=5
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "contenedor": {
        "id": 5,
        "codigo": "TCLU1234567",
        "tipo": "40HC",
        "fechaIngreso": "2023-08-15T10:00:00"
    },
    "resumenRentabilidad": {
        "totalIngresos": 15600.00,
        "totalGastos": 8900.00,
        "utilidadBruta": 6700.00,
        "margenRentabilidad": 42.95,
        "retornoInversion": 1.75
    },
    "detalleIngresos": [
        {
            "fecha": "2023-08-20T14:30:00",
            "concepto": "Servicio de gestión de importación",
            "monto": 2500.00,
            "moneda": "PEN"
        },
        {
            "fecha": "2023-09-15T10:15:00",
            "concepto": "Alquiler por 30 días",
            "monto": 1800.00,
            "moneda": "USD"
        }
    ],
    "proyeccionFutura": {
        "ingresosPotenciales": 8400.00,
        "tiempoEstimadoRecuperacion": "4 meses",
        "valorResidualEstimado": 12000.00
    }
}
```

## 🔧 Implementación del Service

```java
// IngresoService.java
@Service
@Transactional
@Slf4j
public class IngresoService {
    
    @Autowired
    private IngresoRepository repository;
    
    @Autowired
    private ContenedorResolverService contenedorResolver;
    
    @Autowired
    private CategoriaService categoriaService;
    
    @Autowired
    private TipoCambioService tipoCambioService;
    
    @Cacheable(value = "ingresos", key = "#params.toString()")
    public PagedResponse<IngresoListDto> list(
            PaginationQuery params,
            Long categoriaId,
            Long contenedorId,
            String search,
            LocalDateTime desde,
            LocalDateTime hasta) {
        
        // Validar rango de fechas
        if (desde != null && hasta != null && desde.isAfter(hasta)) {
            throw new IllegalArgumentException("Rango de fechas inválido: 'desde' debe ser <= 'hasta'.");
        }
        
        Pageable pageable = params.toPageable();
        Specification<IngresoEntity> spec = buildSpecification(
            categoriaId, contenedorId, search, desde, hasta
        );
        
        Page<IngresoEntity> entities = repository.findAll(spec, pageable);
        return entities.map(this::convertToListDto);
    }
    
    public IngresoResponseDto findById(Long id) {
        IngresoEntity entity = repository.findById(id)
            .orElseThrow(() -> new IngresoNotFoundException(id));
        return convertToResponseDto(entity);
    }
    
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR')")
    public IngresoResponseDto create(CreateIngresoDto dto) {
        // Validaciones de negocio
        validateCreateIngreso(dto);
        
        IngresoEntity entity = new IngresoEntity();
        mapFromCreateDto(entity, dto);
        
        // Resolver contenedor si se proporciona código
        if (StringUtils.hasText(dto.contenedorCodigo())) {
            Long contenedorId = contenedorResolver.resolverCodigoAId(dto.contenedorCodigo());
            entity.setContenedorId(contenedorId);
        }
        
        entity.setCreatedById(getCurrentUserId());
        
        IngresoEntity saved = repository.save(entity);
        log.info("Ingreso created: {} - {} {} (ID: {})", 
            saved.getConcepto(), saved.getMonto(), saved.getMoneda(), saved.getId());
        
        return convertToResponseDto(saved);
    }
    
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR')")
    public IngresoResponseDto update(Long id, UpdateIngresoDto dto) {
        IngresoEntity entity = repository.findById(id)
            .orElseThrow(() -> new IngresoNotFoundException(id));
        
        // Validaciones de negocio
        validateUpdateIngreso(entity, dto);
        
        mapFromUpdateDto(entity, dto);
        
        // Resolver contenedor si se proporciona código
        if (StringUtils.hasText(dto.contenedorCodigo())) {
            Long contenedorId = contenedorResolver.resolverCodigoAId(dto.contenedorCodigo());
            entity.setContenedorId(contenedorId);
        } else {
            entity.setContenedorId(null);
        }
        
        IngresoEntity updated = repository.save(entity);
        log.info("Ingreso updated: {} (ID: {})", updated.getConcepto(), updated.getId());
        
        return convertToResponseDto(updated);
    }
    
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new IngresoNotFoundException(id);
        }
        
        repository.deleteById(id); // Soft delete por @SQLDelete
        log.info("Ingreso deleted: ID {}", id);
    }
    
    public List<IngresoListDto> search(String query, Set<String> campos, int limite) {
        List<IngresoEntity> entities = repository.findBySearchTermInFields(
            query, campos, PageRequest.of(0, limite)
        );
        
        return entities.stream()
            .map(this::convertToListDto)
            .collect(Collectors.toList());
    }
    
    public EstadisticasIngresoDto getEstadisticas(
            LocalDateTime desde,
            LocalDateTime hasta,
            Long categoriaId,
            String moneda) {
        
        List<IngresoEntity> ingresos = repository.findForEstadisticas(
            desde, hasta, categoriaId, moneda
        );
        
        return calculateEstadisticas(ingresos, desde, hasta);
    }
    
    private void validateCreateIngreso(CreateIngresoDto dto) {
        List<String> errors = new ArrayList<>();
        
        // Validar fecha no futura
        if (dto.fecha().isAfter(LocalDateTime.now())) {
            errors.add("La fecha del ingreso no puede ser futura");
        }
        
        // Validar categoría existe
        if (!categoriaService.existsById(dto.categoriaId())) {
            errors.add("La categoría especificada no existe");
        }
        
        // Validar moneda
        if (!Arrays.asList("PEN", "USD").contains(dto.moneda())) {
            errors.add("Moneda inválida. Debe ser PEN o USD");
        }
        
        // Validar monto razonable
        if (dto.monto().compareTo(new BigDecimal("1000000")) > 0) {
            errors.add("El monto parece excesivamente alto. Favor verificar.");
        }
        
        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }
    }
    
    private EstadisticasIngresoDto calculateEstadisticas(
            List<IngresoEntity> ingresos, 
            LocalDateTime desde, 
            LocalDateTime hasta) {
        
        if (ingresos.isEmpty()) {
            return EstadisticasIngresoDto.builder()
                .totalIngresos(0)
                .montoTotalPEN(BigDecimal.ZERO)
                .montoTotalUSD(BigDecimal.ZERO)
                .periodoAnalisis(formatPeriodo(desde, hasta))
                .build();
        }
        
        // Separar por moneda
        List<IngresoEntity> ingresosPEN = ingresos.stream()
            .filter(i -> "PEN".equals(i.getMoneda()))
            .collect(Collectors.toList());
        
        List<IngresoEntity> ingresosUSD = ingresos.stream()
            .filter(i -> "USD".equals(i.getMoneda()))
            .collect(Collectors.toList());
        
        // Calcular estadísticas
        EstadisticasIngresoDto stats = EstadisticasIngresoDto.builder()
            .totalIngresos(ingresos.size())
            .montoTotalPEN(sumarMontos(ingresosPEN))
            .montoTotalUSD(sumarMontos(ingresosUSD))
            .promedioIngresosPEN(calcularPromedio(ingresosPEN))
            .promedioIngresosUSD(calcularPromedio(ingresosUSD))
            .ingresoMayorPEN(encontrarMayor(ingresosPEN))
            .ingresoMayorUSD(encontrarMayor(ingresosUSD))
            .ingresoMenorPEN(encontrarMenor(ingresosPEN))
            .ingresoMenorUSD(encontrarMenor(ingresosUSD))
            .ingresosPorCategoria(agruparPorCategoria(ingresos))
            .ingresosPorMoneda(agruparPorMoneda(ingresos))
            .tendenciaUltimos12Meses(calcularTendenciaMensual(ingresos))
            .crecimientoMensual(calcularCrecimientoMensual(ingresos))
            .crecimientoAnual(calcularCrecimientoAnual(ingresos))
            .periodoAnalisis(formatPeriodo(desde, hasta))
            .build();
        
        return stats;
    }
    
    private BigDecimal sumarMontos(List<IngresoEntity> ingresos) {
        return ingresos.stream()
            .map(IngresoEntity::getMonto)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    
    private BigDecimal calcularPromedio(List<IngresoEntity> ingresos) {
        if (ingresos.isEmpty()) return BigDecimal.ZERO;
        
        BigDecimal suma = sumarMontos(ingresos);
        return suma.divide(BigDecimal.valueOf(ingresos.size()), 2, RoundingMode.HALF_UP);
    }
    
    private Map<String, BigDecimal> agruparPorCategoria(List<IngresoEntity> ingresos) {
        return ingresos.stream()
            .collect(Collectors.groupingBy(
                i -> categoriaService.findById(i.getCategoriaId()).getNombre(),
                Collectors.reducing(BigDecimal.ZERO, 
                    IngresoEntity::getMonto, BigDecimal::add)
            ));
    }
    
    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return null;
        
        Object principal = auth.getPrincipal();
        if (principal instanceof Long) return (Long) principal;
        
        try {
            return Long.valueOf(auth.getName());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
```

## 🎨 Implementación Frontend

### React Hook

```typescript
// hooks/useIngresos.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface IngresoFilters {
    page?: number;
    pageSize?: number;
    categoriaId?: number;
    contenedorId?: number;
    search?: string;
    desde?: string;
    hasta?: string;
    sort?: string;
}

export const useIngresos = (filters: IngresoFilters = {}) => {
    return useQuery({
        queryKey: ['ingresos', filters],
        queryFn: () => ingresoService.list(filters),
        staleTime: 2 * 60 * 1000, // 2 minutos
        keepPreviousData: true,
    });
};

export const useIngreso = (id: number) => {
    return useQuery({
        queryKey: ['ingreso', id],
        queryFn: () => ingresoService.getById(id),
        enabled: !!id,
    });
};

export const useCreateIngreso = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ingresoService.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ingresos'] });
            queryClient.invalidateQueries({ queryKey: ['estadisticas-ingresos'] });
        }
    });
};

export const useUpdateIngreso = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: UpdateIngresoDto }) => 
            ingresoService.update(id, data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['ingresos'] });
            queryClient.invalidateQueries({ queryKey: ['ingreso', data.id] });
            queryClient.invalidateQueries({ queryKey: ['estadisticas-ingresos'] });
        }
    });
};

export const useDeleteIngreso = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ingresoService.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ingresos'] });
            queryClient.invalidateQueries({ queryKey: ['estadisticas-ingresos'] });
        }
    });
};

export const useEstadisticasIngresos = (filters: {
    desde?: string;
    hasta?: string;
    categoriaId?: number;
    moneda?: string;
} = {}) => {
    return useQuery({
        queryKey: ['estadisticas-ingresos', filters],
        queryFn: () => ingresoService.getEstadisticas(filters),
        staleTime: 5 * 60 * 1000, // 5 minutos
    });
};
```

### Servicio de API

```typescript
// services/ingresoService.ts
class IngresoService {
    private baseURL = '/api/ingresos';
    
    async list(filters: IngresoFilters = {}): Promise<PagedResponse<IngresoListDto>> {
        const params = new URLSearchParams();
        
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                params.append(key, value.toString());
            }
        });
        
        const response = await this.authenticatedFetch(
            `${this.baseURL}?${params.toString()}`
        );
        return response.json();
    }
    
    async getById(id: number): Promise<IngresoResponseDto> {
        const response = await this.authenticatedFetch(`${this.baseURL}/${id}`);
        if (!response.ok) {
            throw new Error(`Error al obtener ingreso: ${response.statusText}`);
        }
        return response.json();
    }
    
    async create(data: CreateIngresoDto): Promise<IngresoResponseDto> {
        const response = await this.authenticatedFetch(this.baseURL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new ValidationError(error.message, error.errors);
        }
        
        return response.json();
    }
    
    async update(id: number, data: UpdateIngresoDto): Promise<IngresoResponseDto> {
        const response = await this.authenticatedFetch(`${this.baseURL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new ValidationError(error.message, error.errors);
        }
        
        return response.json();
    }
    
    async delete(id: number): Promise<void> {
        const response = await this.authenticatedFetch(`${this.baseURL}/${id}`, {
            method: 'DELETE',
        });
        
        if (!response.ok) {
            throw new Error(`Error al eliminar ingreso: ${response.statusText}`);
        }
    }
    
    async search(query: string, campos: string[] = ['concepto'], limite: number = 10) {
        const params = new URLSearchParams({
            q: query,
            campos: campos.join(','),
            limite: limite.toString(),
        });
        
        const response = await this.authenticatedFetch(
            `${this.baseURL}/buscar?${params.toString()}`
        );
        return response.json();
    }
    
    async getEstadisticas(filters: {
        desde?: string;
        hasta?: string;
        categoriaId?: number;
        moneda?: string;
    } = {}): Promise<EstadisticasIngresoDto> {
        const params = new URLSearchParams();
        
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                params.append(key, value.toString());
            }
        });
        
        const response = await this.authenticatedFetch(
            `${this.baseURL}/estadisticas?${params.toString()}`
        );
        return response.json();
    }
    
    private async authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
        const token = localStorage.getItem('auth_token');
        
        return fetch(url, {
            ...options,
            headers: {
                ...options.headers,
                Authorization: `Bearer ${token}`,
            },
        });
    }
}

export const ingresoService = new IngresoService();
```

### Componente Principal de Lista

```typescript
// components/IngresosList.tsx
import React, { useState, useMemo } from 'react';
import { useIngresos, useDeleteIngreso } from '../hooks/useIngresos';
import { IngresoFilters } from '../types';
import { formatCurrency, formatDateTime } from '../utils';

const IngresosList: React.FC = () => {
    const [filters, setFilters] = useState<IngresoFilters>({
        page: 0,
        pageSize: 20,
        sort: 'fecha,desc'
    });
    
    const { data, isLoading, error } = useIngresos(filters);
    const deleteIngreso = useDeleteIngreso();
    
    const handleFilterChange = (newFilters: Partial<IngresoFilters>) => {
        setFilters(prev => ({ ...prev, ...newFilters, page: 0 }));
    };
    
    const handleDelete = async (id: number) => {
        if (window.confirm('¿Está seguro de eliminar este ingreso?')) {
            try {
                await deleteIngreso.mutateAsync(id);
                // Mostrar notificación de éxito
            } catch (error) {
                // Mostrar notificación de error
            }
        }
    };
    
    const totalAmount = useMemo(() => {
        if (!data?.data) return { PEN: 0, USD: 0 };
        
        return data.data.reduce((acc, ingreso) => {
            acc[ingreso.moneda] += ingreso.monto;
            return acc;
        }, { PEN: 0, USD: 0 });
    }, [data]);
    
    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorAlert error={error} />;
    
    return (
        <div className="ingresos-page">
            <div className="page-header">
                <h1>💵 Gestión de Ingresos</h1>
                <div className="header-actions">
                    <IngresoCreateButton />
                    <ExportButton filters={filters} />
                </div>
            </div>
            
            <div className="filters-section">
                <IngresoFilters 
                    filters={filters} 
                    onChange={handleFilterChange} 
                />
                
                <div className="summary-cards">
                    <SummaryCard 
                        title="Total PEN" 
                        value={formatCurrency(totalAmount.PEN, 'PEN')}
                        icon="💰"
                    />
                    <SummaryCard 
                        title="Total USD" 
                        value={formatCurrency(totalAmount.USD, 'USD')}
                        icon="💵"
                    />
                    <SummaryCard 
                        title="Total Registros" 
                        value={data?.meta.totalElements || 0}
                        icon="📊"
                    />
                </div>
            </div>
            
            <div className="table-container">
                <IngresoTable 
                    ingresos={data?.data || []}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    loading={deleteIngreso.isLoading}
                />
                
                <Pagination 
                    meta={data?.meta}
                    onPageChange={(page) => setFilters(prev => ({ ...prev, page }))}
                />
            </div>
        </div>
    );
};

const IngresoTable: React.FC<{
    ingresos: IngresoListDto[];
    onEdit: (id: number) => void;
    onDelete: (id: number) => void;
    loading: boolean;
}> = ({ ingresos, onEdit, onDelete, loading }) => {
    return (
        <table className="ingresos-table">
            <thead>
                <tr>
                    <th>Fecha</th>
                    <th>Categoría</th>
                    <th>Concepto</th>
                    <th>Monto</th>
                    <th>Contenedor</th>
                    <th>Usuario</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                {ingresos.map(ingreso => (
                    <tr key={ingreso.id}>
                        <td>{formatDateTime(ingreso.fecha)}</td>
                        <td>
                            <span className="categoria-badge">
                                {ingreso.categoriaNombre}
                            </span>
                        </td>
                        <td className="concepto-cell">
                            {ingreso.concepto}
                        </td>
                        <td className={`amount ${ingreso.moneda}`}>
                            {formatCurrency(ingreso.monto, ingreso.moneda)}
                        </td>
                        <td>
                            {ingreso.contenedorCodigo && (
                                <span className="contenedor-link">
                                    {ingreso.contenedorCodigo}
                                </span>
                            )}
                        </td>
                        <td>{ingreso.createdByUsername}</td>
                        <td>
                            <div className="action-buttons">
                                <button 
                                    onClick={() => onEdit(ingreso.id)}
                                    className="btn btn-sm btn-primary"
                                >
                                    ✏️
                                </button>
                                <button 
                                    onClick={() => onDelete(ingreso.id)}
                                    className="btn btn-sm btn-danger"
                                    disabled={loading}
                                >
                                    🗑️
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

export default IngresosList;
```

## 🔒 Seguridad y Validaciones

### Validaciones Backend

```java
// Custom validators
@Target({ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = IngresoValidator.class)
public @interface ValidIngreso {
    String message() default "Datos de ingreso inválidos";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}

public class IngresoValidator implements ConstraintValidator<ValidIngreso, Object> {
    
    @Override
    public boolean isValid(Object value, ConstraintValidatorContext context) {
        if (value instanceof CreateIngresoDto dto) {
            return validateCreateIngreso(dto, context);
        }
        if (value instanceof UpdateIngresoDto dto) {
            return validateUpdateIngreso(dto, context);
        }
        return true;
    }
    
    private boolean validateCreateIngreso(CreateIngresoDto dto, ConstraintValidatorContext context) {
        boolean valid = true;
        
        // Validar fecha no futura más de 1 día
        if (dto.fecha().isAfter(LocalDateTime.now().plusDays(1))) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate(
                "La fecha del ingreso no puede ser futura"
            ).addPropertyNode("fecha").addConstraintViolation();
            valid = false;
        }
        
        // Validar monto según moneda
        if ("USD".equals(dto.moneda()) && dto.monto().compareTo(new BigDecimal("50000")) > 0) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate(
                "Montos en USD superiores a $50,000 requieren aprobación especial"
            ).addPropertyNode("monto").addConstraintViolation();
            valid = false;
        }
        
        return valid;
    }
}
```

### Auditoria

```java
// IngresoAuditListener.java
@Component
public class IngresoAuditListener {
    
    @EventListener
    public void handleIngresoCreated(IngresoCreatedEvent event) {
        AuditRecord audit = AuditRecord.builder()
            .entityType("INGRESO")
            .entityId(event.getIngresoId())
            .action("CREATE")
            .userId(event.getUserId())
            .details(Map.of(
                "monto", event.getMonto(),
                "moneda", event.getMoneda(),
                "categoria", event.getCategoria()
            ))
            .timestamp(LocalDateTime.now())
            .build();
            
        auditService.save(audit);
    }
    
    @EventListener
    public void handleIngresoUpdated(IngresoUpdatedEvent event) {
        // Lógica de auditoría para actualizaciones
    }
    
    @EventListener
    public void handleIngresoDeleted(IngresoDeletedEvent event) {
        // Lógica de auditoría para eliminaciones
    }
}
```

---

**💵 Esta documentación completa de la API de Ingresos proporciona todas las funcionalidades necesarias para gestionar eficientemente los ingresos del negocio con capacidades avanzadas de análisis, reportes y auditoría.**
