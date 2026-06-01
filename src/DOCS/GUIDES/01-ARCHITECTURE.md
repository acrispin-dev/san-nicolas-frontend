# 🏗️ Arquitectura del Sistema Backend

## 🎯 Visión General

El sistema backend está construido con **Spring Boot 3** y sigue una arquitectura modular basada en **Domain-Driven Design (DDD)** con optimizaciones enterprise de 3 fases.

## 📊 Arquitectura de Alto Nivel

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   (React/Vue)   │◄──►│  (Spring Boot)  │◄──►│   (MySQL)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   Cache Layer   │
                    │   (Caffeine)    │
                    └─────────────────┘
```

## 🎯 Principios de Diseño

### 1. **Separation of Concerns**
```
Controller → Service → Repository → Database
     ↓         ↓          ↓
   DTOs    Business   Data Access
          Logic      Layer
```

### 2. **Dependency Injection**
- Constructor injection (recomendado)
- Service layer independiente
- Repository layer abstraction

### 3. **API-First Design**
- RESTful APIs consistentes
- Versionado implícito
- Response formats estandarizados

## 📁 Estructura del Proyecto

### 🗂️ **Organización por Dominio**
```
src/main/java/com/sncontenedores/
├── auth/                    # Autenticación y autorización
│   ├── AuthController.java
│   ├── AuthService.java
│   ├── JwtService.java
│   └── dto/
├── contenedores/           # Dominio de contenedores
│   ├── ContenedorController.java
│   ├── ContenedorService.java
│   ├── ContenedorRepository.java
│   ├── ContenedorEntity.java
│   └── dto/
├── proveedores/            # Dominio de proveedores
├── gastos/                 # Dominio de gastos
├── ingresos/              # Dominio de ingresos
├── pagos/                 # Dominio de pagos
├── catalogos/             # Catálogos del sistema
├── inventario/            # Gestión de inventario
└── common/                # Funcionalidades compartidas
    ├── api/               # APIs base y utilidades
    ├── cache/             # Gestión de cache
    ├── security/          # Configuración de seguridad
    ├── notifications/     # Sistema de notificaciones
    ├── jobs/              # Background jobs
    ├── monitoring/        # Monitoreo del sistema
    └── ratelimit/         # Rate limiting
```

### 🎯 **Patrón por Dominio**
Cada dominio sigue la estructura:
```
dominio/
├── Controller.java        # REST endpoints
├── Service.java          # Business logic
├── Repository.java       # Data access
├── Entity.java          # JPA entity
└── dto/                 # Data Transfer Objects
    ├── CreateDto.java
    ├── UpdateDto.java
    └── FilterDto.java
```

## 🚀 Evolución del Sistema (3 Fases)

### 📊 **Fase 1: APIs Optimizadas**
**Objetivo**: Migrar lógica de frontend a backend

**Características**:
- APIs de estadísticas pre-calculadas
- Búsquedas avanzadas server-side
- Agregaciones optimizadas en base de datos

**Beneficios**:
- Reducción del 80% en cálculos frontend
- Mejora significativa en tiempo de respuesta
- Menor consumo de ancho de banda

### ⚡ **Fase 2: Cache Inteligente**
**Objetivo**: Optimizaciones de performance avanzadas

**Características**:
- Field selection dinámica
- ETags para cache HTTP
- Endpoints con relaciones optimizadas
- Sistema de lookup inteligente

**Beneficios**:
- 90% reducción en llamadas API duplicadas
- 60% reducción en bandwidth con field selection
- Cache inteligente con invalidación automática

### 🏢 **Fase 3: Funcionalidades Enterprise**
**Objetivo**: Capacidades de nivel enterprise

**Características**:
- Notificaciones en tiempo real
- Background jobs asíncronos
- Dashboard de monitoreo del sistema
- Rate limiting inteligente

**Beneficios**:
- Escalabilidad controlada
- Visibilidad completa del sistema
- Procesamiento asíncrono sin bloqueos

## 🔧 Stack Tecnológico

### 🏗️ **Backend Core**
```yaml
Framework: Spring Boot 3.2+
Language: Java 17+
Build Tool: Maven
Database: MySQL 8.0+
ORM: JPA/Hibernate
Cache: Caffeine (en memoria)
Security: Spring Security + JWT
Validation: Bean Validation (JSR-303)
Documentation: OpenAPI 3 (Swagger)
```

### 📚 **Dependencias Principales**
```xml
<!-- Core Framework -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>

<!-- Database -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
    <groupId>mysql</groupId>
    <artifactId>mysql-connector-java</artifactId>
</dependency>

<!-- Security -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt</artifactId>
</dependency>

<!-- Cache -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-cache</artifactId>
</dependency>
<dependency>
    <groupId>com.github.ben-manes.caffeine</groupId>
    <artifactId>caffeine</artifactId>
</dependency>
```

## 📊 Patrones de Diseño Implementados

### 1. **Repository Pattern**
```java
@Repository
public interface ContenedorRepository extends JpaRepository<ContenedorEntity, Long> {
    
    @Query("SELECT c FROM ContenedorEntity c WHERE c.codigo = :codigo")
    Optional<ContenedorEntity> findByCodigo(@Param("codigo") String codigo);
    
    @Query("SELECT c FROM ContenedorEntity c JOIN FETCH c.naviera WHERE c.id IN :ids")
    List<ContenedorEntity> findByIdsWithNaviera(@Param("ids") List<Long> ids);
}
```

### 2. **Service Layer Pattern**
```java
@Service
@Transactional
@RequiredArgsConstructor
public class ContenedorService {
    
    private final ContenedorRepository repository;
    private final NotificationService notificationService;
    
    public ContenedorEntity create(CreateContenedorDto dto) {
        // Business logic
        ContenedorEntity entity = new ContenedorEntity();
        // ... mapping logic
        
        ContenedorEntity saved = repository.save(entity);
        
        // Notification
        notificationService.notifyEntityCreated("contenedor", saved.getId(), 
            Map.of("codigo", saved.getCodigo()));
            
        return saved;
    }
}
```

### 3. **DTO Pattern**
```java
// Request DTO
public record CreateContenedorDto(
    @NotBlank String codigo,
    @NotNull Long navieraId,
    String estado,
    LocalDateTime eta,
    LocalDateTime etd
) {}

// Response DTO
public record ContenedorWithRelationsDto(
    Long id,
    String codigo,
    String estado,
    NavieraDto naviera,
    LocalDateTime eta,
    LocalDateTime etd
) {}
```

### 4. **Builder Pattern** (Para DTOs complejos)
```java
public class OptimizedResponse<T> {
    private T data;
    private Map<String, Object> meta;
    
    public static <T> OptimizedResponseBuilder<T> builder() {
        return new OptimizedResponseBuilder<>();
    }
    
    public static class OptimizedResponseBuilder<T> {
        // Builder implementation
    }
}
```

## 🔒 Seguridad y Autorización

### 🛡️ **Spring Security Configuration**
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/auth/login").permitAll()
                .requestMatchers("/actuator/health").permitAll()
                .requestMatchers(HttpMethod.DELETE, "/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
            .build();
    }
}
```

### 🔐 **JWT Implementation**
```java
@Component
public class JwtService {
    
    public String generateToken(UserDetails userDetails) {
        return Jwts.builder()
            .setSubject(userDetails.getUsername())
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + JWT_EXPIRATION))
            .signWith(getSignInKey(), SignatureAlgorithm.HS256)
            .compact();
    }
    
    public boolean validateToken(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return username.equals(userDetails.getUsername()) && !isTokenExpired(token);
    }
}
```

## 🚀 Performance y Optimizaciones

### ⚡ **Cache Strategy**
```java
@Service
public class LookupService {
    
    @Cacheable(value = "navieras", unless = "#result.isEmpty()")
    public List<NavieraDto> getAllNavieras() {
        return navieraRepository.findAllActive()
            .stream()
            .map(this::toDto)
            .toList();
    }
    
    @CacheEvict(value = "navieras", allEntries = true)
    public void invalidateNavierasCache() {
        // Cache invalidation
    }
}
```

### 📊 **Database Optimizations**
```java
@Repository
public interface ContenedorRepository extends JpaRepository<ContenedorEntity, Long> {
    
    // Evita N+1 queries con JOIN FETCH
    @Query("""
        SELECT c FROM ContenedorEntity c 
        JOIN FETCH c.naviera n 
        WHERE c.id IN :ids
        """)
    List<ContenedorEntity> findByIdsWithNaviera(@Param("ids") List<Long> ids);
    
    // Agregaciones optimizadas
    @Query("""
        SELECT new com.sncontenedores.dto.ContenedorStatsDto(
            c.estado, 
            COUNT(c), 
            AVG(c.costoTotal)
        ) 
        FROM ContenedorEntity c 
        GROUP BY c.estado
        """)
    List<ContenedorStatsDto> getEstadisticasPorEstado();
}
```

## 🔄 Interceptors y Middleware

### 📡 **Rate Limiting Interceptor**
```java
@Component
public class RateLimitInterceptor implements HandlerInterceptor {
    
    @Override
    public boolean preHandle(HttpServletRequest request, 
                           HttpServletResponse response, 
                           Object handler) throws Exception {
        
        String userType = determineUserType(request);
        String key = extractUserKey(request);
        
        if (!rateLimitService.allowRequest(userType, key, 1)) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("X-RateLimit-Remaining", "0");
            return false;
        }
        
        return true;
    }
}
```

### 📊 **Monitoring Interceptor**
```java
@Component
public class MonitoringInterceptor implements HandlerInterceptor {
    
    @Override
    public boolean preHandle(HttpServletRequest request, 
                           HttpServletResponse response, 
                           Object handler) throws Exception {
        request.setAttribute("startTime", System.currentTimeMillis());
        return true;
    }
    
    @Override
    public void afterCompletion(HttpServletRequest request, 
                              HttpServletResponse response, 
                              Object handler, Exception ex) throws Exception {
        
        long startTime = (Long) request.getAttribute("startTime");
        long responseTime = System.currentTimeMillis() - startTime;
        
        monitoringService.recordRequest(
            request.getRequestURI(),
            request.getMethod(),
            response.getStatus(),
            responseTime
        );
    }
}
```

## 🎯 Convenciones de Desarrollo

### 📝 **Naming Conventions**
- **Entities**: `[Domain]Entity.java` (ej: `ContenedorEntity.java`)
- **DTOs**: `[Action][Domain]Dto.java` (ej: `CreateContenedorDto.java`)
- **Services**: `[Domain]Service.java` (ej: `ContenedorService.java`)
- **Controllers**: `[Domain]Controller.java` (ej: `ContenedorController.java`)
- **Repositories**: `[Domain]Repository.java` (ej: `ContenedorRepository.java`)

### 🔄 **HTTP Methods Convention**
- `GET` - Lectura de datos
- `POST` - Creación de recursos
- `PUT` - Actualización completa
- `PATCH` - Actualización parcial (no implementado aún)
- `DELETE` - Eliminación (soft delete)

### 📊 **Response Format Convention**
```java
// Lista paginada
{
  "data": [...],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "totalElements": 100,
    "totalPages": 5
  }
}

// Respuesta única
{
  "id": 1,
  "codigo": "TCLU1234567",
  "estado": "EN_TRANSITO",
  "createdAt": "2024-08-16T10:00:00",
  "updatedAt": "2024-08-16T10:00:00"
}

// Error response
{
  "error": "VALIDATION_ERROR",
  "message": "Código de contenedor inválido",
  "details": {
    "field": "codigo",
    "rejectedValue": "invalid"
  },
  "timestamp": "2024-08-16T10:00:00"
}
```

## 🚀 Próximos Pasos de Arquitectura

### 🔮 **Roadmap Futuro**
1. **Microservices Migration**: Dividir dominios en servicios independientes
2. **Event-Driven Architecture**: Implementar eventos async entre servicios  
3. **GraphQL Layer**: API flexible para queries complejas
4. **Redis Integration**: Cache distribuido para múltiples instancias
5. **Message Queues**: RabbitMQ/Kafka para comunicación asíncrona

### 📊 **Métricas de Monitoreo**
- Response times por endpoint
- Cache hit rates
- Error rates por dominio
- API usage patterns
- Database query performance

---

**🎯 Esta arquitectura está diseñada para evolucionar gradualmente manteniendo la compatibilidad hacia atrás y facilitando el desarrollo frontend.**
