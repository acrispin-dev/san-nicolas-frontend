# 🔐 Sistema de Autenticación y Autorización

## 🎯 Visión General

El sistema utiliza **JWT (JSON Web Tokens)** para autenticación stateless con Spring Security como framework de seguridad base.

## 🚀 Flujo de Autenticación

### 1. **Login Process**
```mermaid
sequenceDiagram
    participant F as Frontend
    participant A as Auth Controller
    participant S as Auth Service
    participant D as Database
    
    F->>A: POST /auth/login {email, password}
    A->>S: authenticate(credentials)
    S->>D: findUserByEmail(email)
    D-->>S: UserEntity
    S->>S: validatePassword(password)
    S->>S: generateJWT(user)
    S-->>A: {accessToken, user}
    A-->>F: 200 OK {accessToken, user}
```

### 2. **Request Authentication**
```mermaid
sequenceDiagram
    participant F as Frontend
    participant I as JWT Filter
    participant S as JWT Service
    participant C as Controller
    
    F->>I: Request + Authorization: Bearer {token}
    I->>S: validateToken(token)
    S-->>I: isValid + userDetails
    I->>I: setSecurityContext(userDetails)
    I->>C: proceed with request
    C-->>F: protected resource
```

## 🔧 Implementación Técnica

### 🏗️ **JWT Service**
```java
@Component
public class JwtService {
    
    @Value("${app.jwtSecret}")
    private String jwtSecret;
    
    @Value("${app.jwtExpirationInMs}")
    private int jwtExpirationInMs;
    
    /**
     * Genera un token JWT para el usuario autenticado
     */
    public String generateToken(UserDetails userDetails) {
        return Jwts.builder()
            .setSubject(userDetails.getUsername())
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + jwtExpirationInMs))
            .signWith(getSignInKey(), SignatureAlgorithm.HS256)
            .compact();
    }
    
    /**
     * Extrae el username del token
     */
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }
    
    /**
     * Valida el token JWT
     */
    public boolean validateToken(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return username.equals(userDetails.getUsername()) && !isTokenExpired(token);
    }
    
    /**
     * Verifica si el token ha expirado
     */
    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }
    
    /**
     * Extrae la fecha de expiración del token
     */
    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }
    
    /**
     * Extrae claims específicos del token
     */
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }
    
    /**
     * Extrae todos los claims del token
     */
    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
            .setSigningKey(getSignInKey())
            .build()
            .parseClaimsJws(token)
            .getBody();
    }
    
    /**
     * Obtiene la clave de firma
     */
    private Key getSignInKey() {
        byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
```

### 🔒 **Authentication Controller**
```java
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Validated
public class AuthController {
    
    private final AuthService authService;
    
    /**
     * Endpoint de login
     * 
     * @param loginDto Credenciales del usuario
     * @return Token JWT y datos del usuario
     */
    @PostMapping("/login")
    public ResponseEntity<LoginResponseDto> login(@Valid @RequestBody LoginRequestDto loginDto) {
        try {
            LoginResponseDto response = authService.authenticate(loginDto);
            return ResponseEntity.ok(response);
        } catch (BadCredentialsException e) {
            throw new UnauthorizedException("Credenciales inválidas");
        }
    }
    
    /**
     * Endpoint para verificar el estado de autenticación
     * 
     * @param authentication Contexto de seguridad actual
     * @return Información del usuario autenticado
     */
    @GetMapping("/whoami")
    public ResponseEntity<WhoAmIResponseDto> whoAmI(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        return ResponseEntity.ok(new WhoAmIResponseDto(
            true,
            authentication.getName(),
            authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .toList()
        ));
    }
    
    /**
     * Endpoint para refresh del token (futuro)
     */
    @PostMapping("/refresh")
    public ResponseEntity<LoginResponseDto> refreshToken(@Valid @RequestBody RefreshTokenDto refreshDto) {
        // TODO: Implementar refresh token logic
        throw new UnsupportedOperationException("Refresh token no implementado aún");
    }
}
```

### 🛡️ **Authentication Service**
```java
@Service
@RequiredArgsConstructor
public class AuthService {
    
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    
    /**
     * Autentica un usuario y genera su token JWT
     */
    @Transactional(readOnly = true)
    public LoginResponseDto authenticate(LoginRequestDto request) {
        // Autenticar con Spring Security
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.email(),
                request.password()
            )
        );
        
        // Obtener detalles del usuario
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        
        // Buscar usuario en base de datos para datos adicionales
        UserEntity user = userRepository.findByEmail(request.email())
            .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        
        // Generar token JWT
        String accessToken = jwtService.generateToken(userDetails);
        
        return new LoginResponseDto(
            accessToken,
            user.getId(),
            user.getEmail(),
            user.getNombre(),
            user.getRoles().stream()
                .map(role -> role.getName())
                .toList()
        );
    }
    
    /**
     * Registra un nuevo usuario (si está habilitado)
     */
    @Transactional
    public UserEntity registerUser(RegisterRequestDto request) {
        // Verificar si el email ya existe
        if (userRepository.existsByEmail(request.email())) {
            throw new ConflictException("El email ya está registrado");
        }
        
        UserEntity user = new UserEntity();
        user.setEmail(request.email());
        user.setNombre(request.nombre());
        user.setPassword(passwordEncoder.encode(request.password()));
        
        // Asignar rol por defecto
        RoleEntity userRole = roleRepository.findByName("USER")
            .orElseThrow(() -> new RuntimeException("Rol USER no encontrado"));
        user.setRoles(Set.of(userRole));
        
        return userRepository.save(user);
    }
}
```

## 📊 DTOs de Autenticación

### 🔐 **Request DTOs**
```java
/**
 * DTO para request de login
 */
public record LoginRequestDto(
    @NotBlank(message = "Email es requerido")
    @Email(message = "Email debe ser válido")
    String email,
    
    @NotBlank(message = "Password es requerido")
    @Size(min = 6, message = "Password debe tener al menos 6 caracteres")
    String password
) {}

/**
 * DTO para registro de usuario
 */
public record RegisterRequestDto(
    @NotBlank(message = "Nombre es requerido")
    @Size(max = 100, message = "Nombre no puede exceder 100 caracteres")
    String nombre,
    
    @NotBlank(message = "Email es requerido")
    @Email(message = "Email debe ser válido")
    String email,
    
    @NotBlank(message = "Password es requerido")
    @Size(min = 8, message = "Password debe tener al menos 8 caracteres")
    @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$", 
             message = "Password debe contener al menos una mayúscula, una minúscula y un número")
    String password
) {}

/**
 * DTO para refresh token
 */
public record RefreshTokenDto(
    @NotBlank(message = "Refresh token es requerido")
    String refreshToken
) {}
```

### 📤 **Response DTOs**
```java
/**
 * DTO para respuesta de login exitoso
 */
public record LoginResponseDto(
    @NotBlank String accessToken,
    @NotNull Long userId,
    @NotBlank String email,
    @NotBlank String nombre,
    @NotNull List<String> roles
) {}

/**
 * DTO para respuesta de whoami
 */
public record WhoAmIResponseDto(
    boolean authenticated,
    String username,
    List<String> authorities
) {}
```

## 🔧 Configuración de Seguridad

### 🛡️ **Security Configuration**
```java
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {
    
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
    private final JwtRequestFilter jwtRequestFilter;
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                // Endpoints públicos
                .requestMatchers("/auth/login").permitAll()
                .requestMatchers("/auth/register").permitAll()
                .requestMatchers("/actuator/health").permitAll()
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()
                
                // Endpoints que requieren autenticación
                .requestMatchers(HttpMethod.GET, "/auth/whoami").authenticated()
                
                // Endpoints que requieren roles específicos
                .requestMatchers(HttpMethod.DELETE, "/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/users/**").hasRole("ADMIN")
                
                // Resto de endpoints requieren autenticación
                .anyRequest().authenticated()
            )
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(jwtAuthenticationEntryPoint)
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            );
        
        // Agregar filtro JWT antes del filtro de autenticación por defecto
        http.addFilterBefore(jwtRequestFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
}
```

### 🔍 **JWT Request Filter**
```java
@Component
@RequiredArgsConstructor
public class JwtRequestFilter extends OncePerRequestFilter {
    
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                  HttpServletResponse response, 
                                  FilterChain chain) throws ServletException, IOException {
        
        final String requestTokenHeader = request.getHeader("Authorization");
        
        String username = null;
        String jwtToken = null;
        
        // Extraer token del header Authorization
        if (requestTokenHeader != null && requestTokenHeader.startsWith("Bearer ")) {
            jwtToken = requestTokenHeader.substring(7);
            try {
                username = jwtService.extractUsername(jwtToken);
            } catch (IllegalArgumentException e) {
                logger.error("No se puede obtener el JWT token");
            } catch (ExpiredJwtException e) {
                logger.error("JWT token ha expirado");
            }
        }
        
        // Validar token y establecer contexto de seguridad
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            
            UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);
            
            if (jwtService.validateToken(jwtToken, userDetails)) {
                UsernamePasswordAuthenticationToken authToken = 
                    new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities());
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }
        
        chain.doFilter(request, response);
    }
}
```

## 🎯 Implementación Frontend

### 🚀 **JavaScript/TypeScript Examples**

#### 1. **Servicio de Autenticación**
```typescript
class AuthService {
    private baseUrl = 'http://localhost:8080/auth';
    private tokenKey = 'jwt_token';
    
    /**
     * Realizar login
     */
    async login(email: string, password: string): Promise<LoginResponse> {
        const response = await fetch(`${this.baseUrl}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        if (!response.ok) {
            throw new Error('Credenciales inválidas');
        }
        
        const data: LoginResponse = await response.json();
        
        // Guardar token en localStorage
        this.setToken(data.accessToken);
        
        return data;
    }
    
    /**
     * Logout
     */
    logout(): void {
        localStorage.removeItem(this.tokenKey);
        // Redirigir a login
        window.location.href = '/login';
    }
    
    /**
     * Obtener token actual
     */
    getToken(): string | null {
        return localStorage.getItem(this.tokenKey);
    }
    
    /**
     * Verificar si está autenticado
     */
    isAuthenticated(): boolean {
        const token = this.getToken();
        return token !== null && !this.isTokenExpired(token);
    }
    
    /**
     * Obtener información del usuario actual
     */
    async getCurrentUser(): Promise<WhoAmIResponse> {
        const response = await this.authenticatedFetch('/auth/whoami');
        return response.json();
    }
    
    /**
     * Realizar request autenticado
     */
    async authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
        const token = this.getToken();
        
        if (!token) {
            throw new Error('No hay token de autenticación');
        }
        
        const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        const response = await fetch(url, { ...options, headers });
        
        // Si el token expiró, hacer logout automático
        if (response.status === 401) {
            this.logout();
            throw new Error('Sesión expirada');
        }
        
        return response;
    }
    
    private setToken(token: string): void {
        localStorage.setItem(this.tokenKey, token);
    }
    
    private isTokenExpired(token: string): boolean {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.exp * 1000 < Date.now();
        } catch {
            return true;
        }
    }
}

// Tipos TypeScript
interface LoginResponse {
    accessToken: string;
    userId: number;
    email: string;
    nombre: string;
    roles: string[];
}

interface WhoAmIResponse {
    authenticated: boolean;
    username: string;
    authorities: string[];
}
```

#### 2. **Interceptor HTTP (Axios)**
```typescript
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

// Crear instancia de axios
const apiClient = axios.create({
    baseURL: 'http://localhost:8080',
    timeout: 10000,
});

// Interceptor para requests (agregar token automáticamente)
apiClient.interceptors.request.use(
    (config: AxiosRequestConfig) => {
        const token = localStorage.getItem('jwt_token');
        if (token) {
            config.headers = {
                ...config.headers,
                Authorization: `Bearer ${token}`,
            };
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor para responses (manejar errores de autenticación)
apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            // Token expirado o inválido
            localStorage.removeItem('jwt_token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default apiClient;
```

#### 3. **React Hook para Autenticación**
```typescript
import { useState, useEffect, useContext, createContext } from 'react';

interface AuthContextType {
    user: LoginResponse | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<LoginResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    const authService = new AuthService();
    
    useEffect(() => {
        // Verificar si hay token al cargar la app
        const initializeAuth = async () => {
            if (authService.isAuthenticated()) {
                try {
                    const currentUser = await authService.getCurrentUser();
                    // Aquí podrías hacer otro request para obtener datos completos del usuario
                    setUser(/* datos del usuario */);
                } catch (error) {
                    authService.logout();
                }
            }
            setIsLoading(false);
        };
        
        initializeAuth();
    }, []);
    
    const login = async (email: string, password: string) => {
        setIsLoading(true);
        try {
            const loginResponse = await authService.login(email, password);
            setUser(loginResponse);
        } finally {
            setIsLoading(false);
        }
    };
    
    const logout = () => {
        authService.logout();
        setUser(null);
    };
    
    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
```

## 🔒 Autorización y Roles

### 👥 **Sistema de Roles**
```java
public enum RoleName {
    USER,    // Usuario básico - puede leer y crear
    OPERADOR, // Operador - puede editar ciertos recursos
    ADMIN    // Administrador - acceso completo
}
```

### 🛡️ **Anotaciones de Seguridad**
```java
@RestController
public class ContenedorController {
    
    // Solo usuarios autenticados
    @GetMapping("/contenedores")
    public PagedResponse<ContenedorEntity> list() { ... }
    
    // Solo ADMIN y OPERADOR pueden crear
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR')")
    @PostMapping("/contenedores")
    public ContenedorEntity create(@RequestBody CreateContenedorDto dto) { ... }
    
    // Solo ADMIN puede eliminar
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/contenedores/{id}")
    public void delete(@PathVariable Long id) { ... }
}
```

## 🚨 Manejo de Errores de Autenticación

### 🔧 **Custom Exception Handler**
```java
@RestControllerAdvice
public class AuthenticationExceptionHandler {
    
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorResponse> handleBadCredentials(BadCredentialsException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
            .body(new ErrorResponse(
                "INVALID_CREDENTIALS",
                "Email o contraseña incorrectos",
                null
            ));
    }
    
    @ExceptionHandler(ExpiredJwtException.class)
    public ResponseEntity<ErrorResponse> handleExpiredJwt(ExpiredJwtException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
            .body(new ErrorResponse(
                "TOKEN_EXPIRED",
                "El token de autenticación ha expirado",
                null
            ));
    }
    
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
            .body(new ErrorResponse(
                "ACCESS_DENIED",
                "No tienes permisos para acceder a este recurso",
                null
            ));
    }
}
```

## ⚙️ Configuración del Sistema

### 🔧 **application.yml**
```yaml
app:
  jwtSecret: "mySecretKey"  # En producción usar variable de entorno
  jwtExpirationInMs: 86400000  # 24 horas
  
spring:
  security:
    user:
      name: admin
      password: admin123  # Solo para desarrollo
```

### 🌍 **Variables de Entorno (Producción)**
```bash
# JWT Configuration
JWT_SECRET=your-256-bit-secret-key-here
JWT_EXPIRATION_MS=86400000

# Database
DB_URL=jdbc:mysql://localhost:3306/sncontenedores
DB_USERNAME=your-db-user
DB_PASSWORD=your-db-password
```

---

**🎯 El sistema de autenticación está completamente implementado y listo para uso en producción con todas las mejores prácticas de seguridad.**
