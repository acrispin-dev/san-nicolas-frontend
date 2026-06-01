# 🏢 API de Gestión de Proveedores

## 🎯 Introducción

La API de Proveedores gestiona toda la información de las empresas y personas que proporcionan servicios o productos para el manejo de contenedores, incluyendo servicios portuarios, transporte, documentación y otros servicios logísticos.

## 📊 Modelo de Datos

### 🏗️ **Entidad Principal**

```java
// ProveedorEntity.java
@Entity
@Table(name = "proveedores")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProveedorEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nombre;
    
    @Column(length = 50)
    private String razonSocial;
    
    @Column(length = 11, unique = true)
    private String ruc;
    
    @Column(length = 15)
    private String telefono;
    
    @Column(length = 100)
    private String email;
    
    @Embedded
    private DireccionEmbeddable direccion;
    
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private TipoProveedor tipo;
    
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private CategoriaProveedor categoria;
    
    @Column(columnDefinition = "TEXT")
    private String observaciones;
    
    @Column(nullable = false)
    private Boolean activo = true;
    
    @Column(precision = 10, scale = 2)
    private BigDecimal limiteCredito;
    
    @Column(length = 3)
    private String monedaCredito = "PEN";
    
    @Column
    private Integer diasCredito = 0;
    
    @OneToMany(mappedBy = "proveedor", fetch = FetchType.LAZY)
    private List<GastoEntity> gastos = new ArrayList<>();
    
    @OneToMany(mappedBy = "proveedor", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<ContactoProveedorEntity> contactos = new ArrayList<>();
    
    @OneToMany(mappedBy = "proveedor", fetch = FetchType.LAZY)
    private List<PagoEntity> pagos = new ArrayList<>();
    
    @CreationTimestamp
    private LocalDateTime fechaCreacion;
    
    @UpdateTimestamp
    private LocalDateTime fechaActualizacion;
    
    @Column
    private LocalDateTime ultimaTransaccion;
    
    // Métodos de negocio
    public BigDecimal getTotalGastos() {
        return gastos.stream()
            .map(GastoEntity::getMonto)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    
    public BigDecimal getSaldoPendiente() {
        BigDecimal totalGastos = getTotalGastos();
        BigDecimal totalPagos = pagos.stream()
            .map(PagoEntity::getMonto)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        return totalGastos.subtract(totalPagos);
    }
    
    public boolean isLimiteCreditoExcedido() {
        return limiteCredito != null && 
               getSaldoPendiente().compareTo(limiteCredito) > 0;
    }
}

// Enumeraciones
public enum TipoProveedor {
    PERSONA_NATURAL, PERSONA_JURIDICA, EXTRANJERO
}

public enum CategoriaProveedor {
    TRANSPORTE, PORTUARIO, DOCUMENTACION, ADUANAS, 
    ALMACENAJE, SEGURO, OTROS
}

// Dirección embebida
@Embeddable
@Data
public class DireccionEmbeddable {
    @Column(length = 200)
    private String direccion;
    
    @Column(length = 50)
    private String distrito;
    
    @Column(length = 50)
    private String provincia;
    
    @Column(length = 50)
    private String departamento;
    
    @Column(length = 10)
    private String codigoPostal;
    
    @Column(length = 50)
    private String pais = "PERÚ";
}

// Contactos del proveedor
@Entity
@Table(name = "contactos_proveedor")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContactoProveedorEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nombre;
    
    @Column(length = 50)
    private String cargo;
    
    @Column(length = 100)
    private String email;
    
    @Column(length = 15)
    private String telefono;
    
    @Column(length = 15)
    private String celular;
    
    @Column
    private Boolean principal = false;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proveedor_id", nullable = false)
    private ProveedorEntity proveedor;
    
    @CreationTimestamp
    private LocalDateTime fechaCreacion;
}
```

### 📝 **DTOs**

```java
// CreateProveedorDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Valid
public class CreateProveedorDto {
    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100, message = "El nombre no puede exceder 100 caracteres")
    private String nombre;
    
    @Size(max = 50, message = "La razón social no puede exceder 50 caracteres")
    private String razonSocial;
    
    @Pattern(regexp = "^[0-9]{11}$", message = "El RUC debe tener 11 dígitos")
    private String ruc;
    
    @Pattern(regexp = "^[0-9+\\-\\s()]{7,15}$", message = "Formato de teléfono inválido")
    private String telefono;
    
    @Email(message = "Email inválido")
    @Size(max = 100, message = "El email no puede exceder 100 caracteres")
    private String email;
    
    @Valid
    private DireccionDto direccion;
    
    @NotNull(message = "El tipo de proveedor es obligatorio")
    private TipoProveedor tipo;
    
    @NotNull(message = "La categoría es obligatoria")
    private CategoriaProveedor categoria;
    
    @Size(max = 1000, message = "Las observaciones no pueden exceder 1000 caracteres")
    private String observaciones;
    
    @DecimalMin(value = "0.0", message = "El límite de crédito debe ser positivo")
    @Digits(integer = 8, fraction = 2, message = "Formato de límite de crédito inválido")
    private BigDecimal limiteCredito;
    
    @Pattern(regexp = "^(PEN|USD|EUR)$", message = "Moneda inválida")
    private String monedaCredito = "PEN";
    
    @Min(value = 0, message = "Los días de crédito deben ser positivos")
    @Max(value = 365, message = "Los días de crédito no pueden exceder 365")
    private Integer diasCredito = 0;
    
    @Valid
    private List<CreateContactoDto> contactos = new ArrayList<>();
}

// UpdateProveedorDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Valid
public class UpdateProveedorDto {
    @Size(max = 100, message = "El nombre no puede exceder 100 caracteres")
    private String nombre;
    
    @Size(max = 50, message = "La razón social no puede exceder 50 caracteres")
    private String razonSocial;
    
    @Pattern(regexp = "^[0-9+\\-\\s()]{7,15}$", message = "Formato de teléfono inválido")
    private String telefono;
    
    @Email(message = "Email inválido")
    private String email;
    
    @Valid
    private DireccionDto direccion;
    
    private CategoriaProveedor categoria;
    
    @Size(max = 1000, message = "Las observaciones no pueden exceder 1000 caracteres")
    private String observaciones;
    
    private Boolean activo;
    
    @DecimalMin(value = "0.0", message = "El límite de crédito debe ser positivo")
    private BigDecimal limiteCredito;
    
    private String monedaCredito;
    
    @Min(value = 0, message = "Los días de crédito deben ser positivos")
    @Max(value = 365, message = "Los días de crédito no pueden exceder 365")
    private Integer diasCredito;
}

// ProveedorResponseDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ProveedorResponseDto {
    private Long id;
    private String nombre;
    private String razonSocial;
    private String ruc;
    private String telefono;
    private String email;
    private DireccionDto direccion;
    private TipoProveedor tipo;
    private CategoriaProveedor categoria;
    private String observaciones;
    private Boolean activo;
    private BigDecimal limiteCredito;
    private String monedaCredito;
    private Integer diasCredito;
    
    // Campos calculados
    private BigDecimal totalGastos;
    private BigDecimal saldoPendiente;
    private Boolean limiteCreditoExcedido;
    private LocalDateTime ultimaTransaccion;
    
    // Relaciones opcionales
    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    private List<ContactoDto> contactos;
    
    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    private List<GastoResumenDto> gastosRecientes;
    
    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    private EstadisticasProveedorDto estadisticas;
    
    // Metadatos
    private LocalDateTime fechaCreacion;
    private LocalDateTime fechaActualizacion;
}

// ProveedorListDto.java - Para listados optimizados
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProveedorListDto {
    private Long id;
    private String nombre;
    private String ruc;
    private String email;
    private CategoriaProveedor categoria;
    private Boolean activo;
    private BigDecimal saldoPendiente;
    private Boolean limiteCreditoExcedido;
    private LocalDateTime ultimaTransaccion;
}

// EstadisticasProveedorDto.java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EstadisticasProveedorDto {
    private Integer totalGastos;
    private BigDecimal montoTotalGastos;
    private BigDecimal promedioPorGasto;
    private Integer gastosUltimos30Dias;
    private BigDecimal montoUltimos30Dias;
    private Map<String, BigDecimal> gastosPorMoneda;
    private List<GastoMensualDto> tendenciaUltimos12Meses;
}
```

## 🔌 Endpoints de la API

### 1. **Listar Proveedores**

```http
GET /proveedores
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción | Ejemplo |
|-----------|------|-------------|---------|
| `page` | `integer` | Número de página (0-based) | `0` |
| `pageSize` | `integer` | Tamaño de página (max 100) | `20` |
| `sort` | `string` | Campo de ordenamiento | `nombre,asc` |
| `nombre` | `string` | Filtro por nombre (like) | `transportes` |
| `ruc` | `string` | Filtro por RUC | `20123456789` |
| `categoria` | `string` | Filtro por categoría | `TRANSPORTE` |
| `activo` | `boolean` | Filtro por estado | `true` |
| `conSaldo` | `boolean` | Solo con saldo pendiente | `true` |
| `fields` | `string` | Selección de campos | `id,nombre,saldoPendiente` |

#### Ejemplo de Request

```http
GET /proveedores?page=0&pageSize=10&categoria=TRANSPORTE&activo=true&fields=id,nombre,ruc,saldoPendiente
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "data": [
        {
            "id": 1,
            "nombre": "Transportes Rápidos SAC",
            "ruc": "20123456789",
            "saldoPendiente": 5500.00
        },
        {
            "id": 2,
            "nombre": "Logística del Pacífico EIRL",
            "ruc": "20987654321",
            "saldoPendiente": 0.00
        }
    ],
    "meta": {
        "page": 0,
        "pageSize": 10,
        "totalElements": 25,
        "totalPages": 3,
        "hasNext": true,
        "hasPrevious": false
    }
}
```

### 2. **Obtener Proveedor por ID**

```http
GET /proveedores/{id}
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `fields` | `string` | Campos a incluir |
| `includeStats` | `boolean` | Incluir estadísticas |
| `includeContactos` | `boolean` | Incluir contactos |
| `includeGastos` | `boolean` | Incluir gastos recientes |

#### Ejemplo de Request

```http
GET /proveedores/1?includeStats=true&includeContactos=true
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "id": 1,
    "nombre": "Transportes Rápidos SAC",
    "razonSocial": "Transportes Rápidos Sociedad Anónima Cerrada",
    "ruc": "20123456789",
    "telefono": "01-234-5678",
    "email": "contacto@transportesrapidos.com",
    "direccion": {
        "direccion": "Av. Industrial 123",
        "distrito": "Callao",
        "provincia": "Callao",
        "departamento": "Lima",
        "codigoPostal": "07001",
        "pais": "PERÚ"
    },
    "tipo": "PERSONA_JURIDICA",
    "categoria": "TRANSPORTE",
    "observaciones": "Proveedor principal de transporte terrestre",
    "activo": true,
    "limiteCredito": 10000.00,
    "monedaCredito": "PEN",
    "diasCredito": 30,
    "totalGastos": 45600.00,
    "saldoPendiente": 5500.00,
    "limiteCreditoExcedido": false,
    "ultimaTransaccion": "2024-01-15T10:30:00",
    "contactos": [
        {
            "id": 1,
            "nombre": "Juan Pérez",
            "cargo": "Gerente Comercial",
            "email": "juan.perez@transportesrapidos.com",
            "telefono": "01-234-5678",
            "celular": "999-123-456",
            "principal": true
        }
    ],
    "estadisticas": {
        "totalGastos": 45,
        "montoTotalGastos": 45600.00,
        "promedioPorGasto": 1013.33,
        "gastosUltimos30Dias": 3,
        "montoUltimos30Dias": 2100.00,
        "gastosPorMoneda": {
            "PEN": 35600.00,
            "USD": 10000.00
        },
        "tendenciaUltimos12Meses": [
            {
                "mes": "2024-01",
                "totalGastos": 3,
                "montoTotal": 2100.00
            }
        ]
    },
    "fechaCreacion": "2023-06-15T08:00:00",
    "fechaActualizacion": "2024-01-15T10:30:00"
}
```

### 3. **Crear Proveedor**

```http
POST /proveedores
```

#### Ejemplo de Request

```json
{
    "nombre": "Servicios Portuarios del Sur EIRL",
    "razonSocial": "Servicios Portuarios del Sur Empresa Individual de Responsabilidad Limitada",
    "ruc": "20556789123",
    "telefono": "054-789-456",
    "email": "contacto@sportusur.com",
    "direccion": {
        "direccion": "Av. Portuaria 456",
        "distrito": "Matarani",
        "provincia": "Islay",
        "departamento": "Arequipa",
        "codigoPostal": "04720"
    },
    "tipo": "PERSONA_JURIDICA",
    "categoria": "PORTUARIO",
    "observaciones": "Especialista en maniobras portuarias en el sur del país",
    "limiteCredito": 15000.00,
    "monedaCredito": "USD",
    "diasCredito": 45,
    "contactos": [
        {
            "nombre": "María González",
            "cargo": "Gerente General",
            "email": "maria.gonzalez@sportusur.com",
            "telefono": "054-789-456",
            "celular": "987-654-321",
            "principal": true
        },
        {
            "nombre": "Carlos Ramírez",
            "cargo": "Jefe de Operaciones",
            "email": "carlos.ramirez@sportusur.com",
            "celular": "965-432-789",
            "principal": false
        }
    ]
}
```

#### Ejemplo de Response

```json
{
    "id": 15,
    "nombre": "Servicios Portuarios del Sur EIRL",
    "razonSocial": "Servicios Portuarios del Sur Empresa Individual de Responsabilidad Limitada",
    "ruc": "20556789123",
    "telefono": "054-789-456",
    "email": "contacto@sportusur.com",
    "direccion": {
        "direccion": "Av. Portuaria 456",
        "distrito": "Matarani",
        "provincia": "Islay",
        "departamento": "Arequipa",
        "codigoPostal": "04720",
        "pais": "PERÚ"
    },
    "tipo": "PERSONA_JURIDICA",
    "categoria": "PORTUARIO",
    "observaciones": "Especialista en maniobras portuarias en el sur del país",
    "activo": true,
    "limiteCredito": 15000.00,
    "monedaCredito": "USD",
    "diasCredito": 45,
    "totalGastos": 0.00,
    "saldoPendiente": 0.00,
    "limiteCreditoExcedido": false,
    "contactos": [
        {
            "id": 25,
            "nombre": "María González",
            "cargo": "Gerente General",
            "email": "maria.gonzalez@sportusur.com",
            "telefono": "054-789-456",
            "celular": "987-654-321",
            "principal": true
        },
        {
            "id": 26,
            "nombre": "Carlos Ramírez",
            "cargo": "Jefe de Operaciones",
            "email": "carlos.ramirez@sportusur.com",
            "celular": "965-432-789",
            "principal": false
        }
    ],
    "fechaCreacion": "2024-01-20T14:30:00",
    "fechaActualizacion": "2024-01-20T14:30:00"
}
```

### 4. **Actualizar Proveedor**

```http
PUT /proveedores/{id}
```

#### Ejemplo de Request

```json
{
    "telefono": "054-789-999",
    "email": "nuevo@sportusur.com",
    "limiteCredito": 20000.00,
    "observaciones": "Proveedor certificado ISO 9001. Servicios portuarios de alta calidad."
}
```

### 5. **Buscar Proveedores**

```http
GET /proveedores/buscar
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `q` | `string` | Término de búsqueda |
| `fields` | `string` | Campos donde buscar |
| `categoria` | `string` | Filtro por categoría |
| `limit` | `integer` | Límite de resultados |

#### Ejemplo de Request

```http
GET /proveedores/buscar?q=transport&fields=nombre,ruc&limit=5
Authorization: Bearer {token}
```

#### Ejemplo de Response

```json
{
    "data": [
        {
            "id": 1,
            "nombre": "Transportes Rápidos SAC",
            "ruc": "20123456789",
            "categoria": "TRANSPORTE",
            "activo": true
        },
        {
            "id": 8,
            "nombre": "Transportes del Norte EIRL",
            "ruc": "20445566778",
            "categoria": "TRANSPORTE",
            "activo": true
        }
    ]
}
```

### 6. **Obtener Estadísticas de Proveedor**

```http
GET /proveedores/{id}/estadisticas
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `desde` | `date` | Fecha de inicio |
| `hasta` | `date` | Fecha de fin |
| `moneda` | `string` | Filtro por moneda |

#### Ejemplo de Response

```json
{
    "proveedorId": 1,
    "periodo": {
        "desde": "2023-01-01",
        "hasta": "2024-01-20"
    },
    "resumen": {
        "totalGastos": 45,
        "montoTotal": 45600.00,
        "promedioPorGasto": 1013.33,
        "gastoMayor": 5600.00,
        "gastoMenor": 150.00
    },
    "porMoneda": {
        "PEN": {
            "cantidad": 35,
            "monto": 35600.00
        },
        "USD": {
            "cantidad": 10,
            "monto": 10000.00
        }
    },
    "tendenciaMensual": [
        {
            "mes": "2023-01",
            "gastos": 3,
            "monto": 2800.00
        },
        {
            "mes": "2023-02",
            "gastos": 4,
            "monto": 3200.00
        }
    ],
    "porCategoria": {
        "TRANSPORTE_TERRESTRE": 25600.00,
        "MANIOBRAS": 12000.00,
        "DOCUMENTACION": 8000.00
    }
}
```

### 7. **Gestión de Contactos**

#### 7.1 Agregar Contacto

```http
POST /proveedores/{id}/contactos
```

```json
{
    "nombre": "Ana Torres",
    "cargo": "Asistente Administrativa",
    "email": "ana.torres@proveedor.com",
    "telefono": "01-555-1234",
    "celular": "999-888-777",
    "principal": false
}
```

#### 7.2 Actualizar Contacto

```http
PUT /proveedores/{proveedorId}/contactos/{contactoId}
```

#### 7.3 Eliminar Contacto

```http
DELETE /proveedores/{proveedorId}/contactos/{contactoId}
```

### 8. **Reportes y Análisis**

#### 8.1 Ranking de Proveedores

```http
GET /proveedores/ranking
```

#### Parámetros de Query

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `criterio` | `string` | `monto`, `frecuencia`, `puntualidad` |
| `periodo` | `string` | `mes`, `trimestre`, `año` |
| `limite` | `integer` | Número de proveedores |

#### Ejemplo de Response

```json
{
    "criterio": "monto",
    "periodo": "2024",
    "fechaGeneracion": "2024-01-20T15:00:00",
    "ranking": [
        {
            "posicion": 1,
            "proveedor": {
                "id": 1,
                "nombre": "Transportes Rápidos SAC",
                "categoria": "TRANSPORTE"
            },
            "metricas": {
                "montoTotal": 45600.00,
                "transacciones": 45,
                "promedio": 1013.33,
                "porcentajeDelTotal": 25.4
            }
        },
        {
            "posicion": 2,
            "proveedor": {
                "id": 5,
                "nombre": "Servicios Aduaneros Premium",
                "categoria": "ADUANAS"
            },
            "metricas": {
                "montoTotal": 38200.00,
                "transacciones": 28,
                "promedio": 1364.29,
                "porcentajeDelTotal": 21.3
            }
        }
    ]
}
```

#### 8.2 Análisis de Pagos

```http
GET /proveedores/analisis-pagos
```

#### Ejemplo de Response

```json
{
    "resumenGeneral": {
        "totalProveedores": 25,
        "proveedoresConSaldo": 8,
        "montoTotalPendiente": 45600.00,
        "promedioSaldoPorProveedor": 5700.00
    },
    "alertas": {
        "limiteCreditoExcedido": [
            {
                "proveedorId": 3,
                "nombre": "Almacenes del Puerto SAC",
                "limiteCredito": 5000.00,
                "saldoActual": 6800.00,
                "exceso": 1800.00
            }
        ],
        "vencimientosProximos": [
            {
                "proveedorId": 1,
                "nombre": "Transportes Rápidos SAC",
                "montoVencimiento": 2400.00,
                "fechaVencimiento": "2024-01-25",
                "diasVencimiento": 5
            }
        ]
    },
    "distribucionPorCategoria": {
        "TRANSPORTE": {
            "proveedores": 8,
            "saldoPendiente": 18500.00
        },
        "PORTUARIO": {
            "proveedores": 5,
            "saldoPendiente": 12300.00
        },
        "ADUANAS": {
            "proveedores": 4,
            "saldoPendiente": 9800.00
        }
    }
}
```

## 🔧 Implementación del Service

```java
// ProveedorService.java
@Service
@Transactional
@Slf4j
public class ProveedorService {
    
    @Autowired
    private ProveedorRepository repository;
    
    @Autowired
    private ContactoProveedorRepository contactoRepository;
    
    @Autowired
    private GastoRepository gastoRepository;
    
    @Cacheable(value = "proveedores", key = "#params.toString()")
    public Page<ProveedorResponseDto> findAll(
            ProveedorSearchCriteria params, 
            Pageable pageable,
            Set<String> fields) {
        
        Specification<ProveedorEntity> spec = buildSpecification(params);
        Page<ProveedorEntity> entities = repository.findAll(spec, pageable);
        
        return entities.map(entity -> convertToDto(entity, fields));
    }
    
    public ProveedorResponseDto findById(Long id, Set<String> fields, boolean includeStats) {
        ProveedorEntity entity = repository.findById(id)
            .orElseThrow(() -> new ProveedorNotFoundException(id));
            
        ProveedorResponseDto dto = convertToDto(entity, fields);
        
        if (includeStats) {
            EstadisticasProveedorDto stats = calculateEstadisticas(entity);
            dto.setEstadisticas(stats);
        }
        
        return dto;
    }
    
    public ProveedorResponseDto create(CreateProveedorDto createDto) {
        // Validaciones de negocio
        validateCreateProveedor(createDto);
        
        // Verificar RUC único
        if (createDto.getRuc() != null && repository.existsByRuc(createDto.getRuc())) {
            throw new BusinessRuleException(
                "Ya existe un proveedor con este RUC",
                "Duplicate RUC: " + createDto.getRuc()
            );
        }
        
        ProveedorEntity entity = mapToEntity(createDto);
        ProveedorEntity saved = repository.save(entity);
        
        log.info("Proveedor created: {} (ID: {})", saved.getNombre(), saved.getId());
        return convertToDto(saved, Set.of());
    }
    
    public ProveedorResponseDto update(Long id, UpdateProveedorDto updateDto) {
        ProveedorEntity entity = repository.findById(id)
            .orElseThrow(() -> new ProveedorNotFoundException(id));
            
        updateEntityFromDto(entity, updateDto);
        ProveedorEntity updated = repository.save(entity);
        
        log.info("Proveedor updated: {} (ID: {})", updated.getNombre(), updated.getId());
        return convertToDto(updated, Set.of());
    }
    
    public List<ProveedorListDto> search(String query, Set<String> searchFields, int limit) {
        List<ProveedorEntity> entities = repository.findBySearchTerm(
            query, searchFields, PageRequest.of(0, limit)
        );
        
        return entities.stream()
            .map(this::convertToListDto)
            .collect(Collectors.toList());
    }
    
    public EstadisticasProveedorDto getEstadisticas(
            Long id, 
            LocalDateTime desde, 
            LocalDateTime hasta,
            String moneda) {
        
        ProveedorEntity entity = repository.findById(id)
            .orElseThrow(() -> new ProveedorNotFoundException(id));
            
        return calculateEstadisticasDetalladas(entity, desde, hasta, moneda);
    }
    
    public List<ProveedorRankingDto> getRanking(
            String criterio, 
            String periodo, 
            int limite) {
        
        LocalDateTime[] fechas = parsePeriodo(periodo);
        
        switch (criterio.toLowerCase()) {
            case "monto":
                return repository.findRankingByMonto(fechas[0], fechas[1], 
                    PageRequest.of(0, limite));
                    
            case "frecuencia":
                return repository.findRankingByFrecuencia(fechas[0], fechas[1], 
                    PageRequest.of(0, limite));
                    
            default:
                throw new IllegalArgumentException("Criterio inválido: " + criterio);
        }
    }
    
    private void validateCreateProveedor(CreateProveedorDto dto) {
        List<String> errors = new ArrayList<>();
        
        // Validar RUC según tipo
        if (dto.getTipo() == TipoProveedor.PERSONA_JURIDICA && 
            (dto.getRuc() == null || !dto.getRuc().startsWith("20"))) {
            errors.add("Las personas jurídicas deben tener RUC que inicie con 20");
        }
        
        if (dto.getTipo() == TipoProveedor.PERSONA_NATURAL && 
            dto.getRuc() != null && !dto.getRuc().startsWith("10")) {
            errors.add("Las personas naturales deben tener RUC que inicie con 10");
        }
        
        // Validar límite de crédito
        if (dto.getLimiteCredito() != null && dto.getLimiteCredito().compareTo(BigDecimal.ZERO) < 0) {
            errors.add("El límite de crédito no puede ser negativo");
        }
        
        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }
    }
    
    private EstadisticasProveedorDto calculateEstadisticas(ProveedorEntity entity) {
        LocalDateTime hace12Meses = LocalDateTime.now().minusMonths(12);
        
        List<GastoEntity> gastos = gastoRepository.findByProveedorAndFechaAfter(
            entity, hace12Meses
        );
        
        return EstadisticasProveedorDto.builder()
            .totalGastos(gastos.size())
            .montoTotalGastos(gastos.stream()
                .map(GastoEntity::getMonto)
                .reduce(BigDecimal.ZERO, BigDecimal::add))
            .promedioPorGasto(gastos.stream()
                .map(GastoEntity::getMonto)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(gastos.size()), RoundingMode.HALF_UP))
            .gastosUltimos30Dias((int) gastos.stream()
                .filter(g -> g.getFecha().isAfter(LocalDateTime.now().minusDays(30)))
                .count())
            .gastosPorMoneda(gastos.stream()
                .collect(Collectors.groupingBy(
                    GastoEntity::getMoneda,
                    Collectors.reducing(BigDecimal.ZERO, 
                        GastoEntity::getMonto, BigDecimal::add))))
            .build();
    }
}
```

## 🎨 Implementación Frontend

### React Hook

```typescript
// hooks/useProveedores.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface ProveedorFilters {
    page?: number;
    pageSize?: number;
    nombre?: string;
    categoria?: string;
    activo?: boolean;
    conSaldo?: boolean;
}

export const useProveedores = (filters: ProveedorFilters = {}) => {
    return useQuery({
        queryKey: ['proveedores', filters],
        queryFn: () => proveedorService.list(filters),
        staleTime: 5 * 60 * 1000, // 5 minutos
    });
};

export const useProveedor = (id: number, options: {
    includeStats?: boolean;
    includeContactos?: boolean;
} = {}) => {
    return useQuery({
        queryKey: ['proveedor', id, options],
        queryFn: () => proveedorService.getById(id, options),
        enabled: !!id,
    });
};

export const useCreateProveedor = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: proveedorService.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['proveedores'] });
        }
    });
};

export const useProveedorSearch = (query: string) => {
    return useQuery({
        queryKey: ['proveedores-search', query],
        queryFn: () => proveedorService.search(query),
        enabled: query.length >= 2,
        staleTime: 30 * 1000, // 30 segundos
    });
};
```

### Componente de Lista

```typescript
// components/ProveedorList.tsx
import React, { useState } from 'react';
import { useProveedores } from '../hooks/useProveedores';

const ProveedorList: React.FC = () => {
    const [filters, setFilters] = useState({
        page: 0,
        pageSize: 20,
        activo: true
    });
    
    const { data, isLoading, error } = useProveedores(filters);
    
    if (isLoading) return <ProveedorListSkeleton />;
    if (error) return <ErrorState error={error} />;
    
    return (
        <div className="proveedor-list">
            <div className="list-header">
                <h2>Proveedores</h2>
                <ProveedorFilters 
                    filters={filters} 
                    onChange={setFilters} 
                />
            </div>
            
            <div className="list-content">
                {data?.data.map(proveedor => (
                    <ProveedorCard 
                        key={proveedor.id}
                        proveedor={proveedor}
                        onEdit={handleEdit}
                        onView={handleView}
                    />
                ))}
            </div>
            
            <Pagination 
                meta={data?.meta}
                onPageChange={(page) => setFilters(prev => ({ ...prev, page }))}
            />
        </div>
    );
};

const ProveedorCard: React.FC<{
    proveedor: ProveedorListDto;
    onEdit: (id: number) => void;
    onView: (id: number) => void;
}> = ({ proveedor, onEdit, onView }) => {
    return (
        <div className="proveedor-card">
            <div className="card-header">
                <h3>{proveedor.nombre}</h3>
                <span className={`status-badge ${proveedor.activo ? 'active' : 'inactive'}`}>
                    {proveedor.activo ? 'Activo' : 'Inactivo'}
                </span>
            </div>
            
            <div className="card-body">
                <div className="info-row">
                    <span className="label">RUC:</span>
                    <span>{proveedor.ruc}</span>
                </div>
                <div className="info-row">
                    <span className="label">Categoría:</span>
                    <span>{proveedor.categoria}</span>
                </div>
                <div className="info-row">
                    <span className="label">Saldo Pendiente:</span>
                    <span className={`amount ${proveedor.saldoPendiente > 0 ? 'pending' : 'clear'}`}>
                        S/ {proveedor.saldoPendiente.toFixed(2)}
                    </span>
                </div>
                {proveedor.limiteCreditoExcedido && (
                    <div className="alert alert-warning">
                        ⚠️ Límite de crédito excedido
                    </div>
                )}
            </div>
            
            <div className="card-actions">
                <button onClick={() => onView(proveedor.id)}>Ver</button>
                <button onClick={() => onEdit(proveedor.id)}>Editar</button>
            </div>
        </div>
    );
};
```

---

**🏢 Esta documentación completa de la API de Proveedores incluye todos los aspectos necesarios para una gestión eficiente de proveedores con funcionalidades avanzadas de análisis y reporting.**
