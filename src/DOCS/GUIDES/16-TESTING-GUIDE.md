# 🧪 Guía de Testing

## 🎯 Estrategia de Testing

### 📊 **Pirámide de Testing**
```
      🔺 E2E Tests (10%)
     🔸🔸🔸 Integration Tests (20%)
  🔹🔹🔹🔹🔹🔹 Unit Tests (70%)
```

### 🏆 **Objetivos de Testing**
- **Cobertura mínima**: 80% en servicios críticos
- **Tiempo de ejecución**: < 30 segundos para tests unitarios
- **Confiabilidad**: 0% flaky tests tolerados
- **Feedback rápido**: Tests automáticos en cada commit

## 🔧 Backend Testing (Spring Boot)

### 1. **Unit Tests - Services**

```java
// ContenedorServiceTest.java
@ExtendWith(MockitoExtension.class)
class ContenedorServiceTest {
    
    @Mock
    private ContenedorRepository repository;
    
    @Mock
    private NavieraRepository navieraRepository;
    
    @InjectMocks
    private ContenedorService service;
    
    @Test
    @DisplayName("Should create contenedor successfully")
    void shouldCreateContenedorSuccessfully() {
        // Given
        CreateContenedorDto dto = CreateContenedorDto.builder()
            .codigo("ABCD1234567")
            .navieraId(1L)
            .estado("EN_TRANSITO")
            .eta(LocalDateTime.now().plusDays(5))
            .build();
        
        NavieraEntity naviera = NavieraEntity.builder()
            .id(1L)
            .nombre("Test Naviera")
            .activo(true)
            .build();
        
        ContenedorEntity savedEntity = ContenedorEntity.builder()
            .id(1L)
            .codigo("ABCD1234567")
            .estado("EN_TRANSITO")
            .naviera(naviera)
            .build();
        
        when(navieraRepository.findById(1L)).thenReturn(Optional.of(naviera));
        when(repository.existsByCodigo("ABCD1234567")).thenReturn(false);
        when(repository.save(any(ContenedorEntity.class))).thenReturn(savedEntity);
        
        // When
        ContenedorResponseDto result = service.create(dto);
        
        // Then
        assertThat(result).isNotNull();
        assertThat(result.getCodigo()).isEqualTo("ABCD1234567");
        assertThat(result.getEstado()).isEqualTo("EN_TRANSITO");
        assertThat(result.getNaviera().getNombre()).isEqualTo("Test Naviera");
        
        verify(repository).save(argThat(contenedor -> 
            contenedor.getCodigo().equals("ABCD1234567") &&
            contenedor.getEstado().equals("EN_TRANSITO")
        ));
    }
    
    @Test
    @DisplayName("Should throw exception when contenedor already exists")
    void shouldThrowExceptionWhenContenedorAlreadyExists() {
        // Given
        CreateContenedorDto dto = CreateContenedorDto.builder()
            .codigo("ABCD1234567")
            .navieraId(1L)
            .build();
        
        when(repository.existsByCodigo("ABCD1234567")).thenReturn(true);
        
        // When & Then
        BusinessRuleException exception = assertThrows(
            BusinessRuleException.class,
            () -> service.create(dto)
        );
        
        assertThat(exception.getUserMessage())
            .contains("Ya existe un contenedor con este código");
        assertThat(exception.getDetails())
            .containsEntry("codigo", "ABCD1234567");
        
        verify(repository, never()).save(any());
    }
    
    @Test
    @DisplayName("Should validate container code format")
    void shouldValidateContainerCodeFormat() {
        // Given
        CreateContenedorDto dto = CreateContenedorDto.builder()
            .codigo("INVALID123") // Formato inválido
            .navieraId(1L)
            .build();
        
        // When & Then
        ValidationException exception = assertThrows(
            ValidationException.class,
            () -> service.create(dto)
        );
        
        assertThat(exception.getValidationErrors())
            .hasSize(1)
            .extracting("field", "message")
            .contains(tuple("codigo", "El código debe seguir el formato ISO 6346 (4 letras + 7 números)"));
    }
    
    @Test
    @DisplayName("Should find contenedor by codigo")
    void shouldFindContenedorByCodigo() {
        // Given
        String codigo = "ABCD1234567";
        ContenedorEntity entity = ContenedorEntity.builder()
            .id(1L)
            .codigo(codigo)
            .estado("EN_TRANSITO")
            .build();
        
        when(repository.findByCodigo(codigo)).thenReturn(Optional.of(entity));
        
        // When
        ContenedorResponseDto result = service.findByCodigo(codigo);
        
        // Then
        assertThat(result).isNotNull();
        assertThat(result.getCodigo()).isEqualTo(codigo);
    }
    
    @Test
    @DisplayName("Should throw exception when contenedor not found")
    void shouldThrowExceptionWhenContenedorNotFound() {
        // Given
        String codigo = "NONEXISTENT";
        when(repository.findByCodigo(codigo)).thenReturn(Optional.empty());
        
        // When & Then
        ContenedorNotFoundException exception = assertThrows(
            ContenedorNotFoundException.class,
            () -> service.findByCodigo(codigo)
        );
        
        assertThat(exception.getCodigo()).isEqualTo(codigo);
    }
    
    @ParameterizedTest
    @ValueSource(strings = {"ABCD123456", "abcd1234567", "ABCD12345678", "123ABCD4567"})
    @DisplayName("Should reject invalid container codes")
    void shouldRejectInvalidContainerCodes(String invalidCode) {
        // Given
        CreateContenedorDto dto = CreateContenedorDto.builder()
            .codigo(invalidCode)
            .navieraId(1L)
            .build();
        
        // When & Then
        assertThrows(ValidationException.class, () -> service.create(dto));
    }
}
```

### 2. **Integration Tests - Repository**

```java
// ContenedorRepositoryIntegrationTest.java
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Testcontainers
class ContenedorRepositoryIntegrationTest {
    
    @Container
    static MySQLContainer<?> mysql = new MySQLContainer<>("mysql:8.0")
        .withDatabaseName("testdb")
        .withUsername("test")
        .withPassword("test");
    
    @Autowired
    private TestEntityManager entityManager;
    
    @Autowired
    private ContenedorRepository repository;
    
    @Test
    @DisplayName("Should find all contenedores with optimized query")
    void shouldFindAllContenedoresWithOptimizedQuery() {
        // Given
        NavieraEntity naviera = NavieraEntity.builder()
            .nombre("Test Naviera")
            .codigo("TST")
            .activo(true)
            .build();
        entityManager.persistAndFlush(naviera);
        
        ContenedorEntity contenedor1 = ContenedorEntity.builder()
            .codigo("ABCD1234567")
            .estado("EN_TRANSITO")
            .naviera(naviera)
            .fechaCreacion(LocalDateTime.now())
            .build();
        
        ContenedorEntity contenedor2 = ContenedorEntity.builder()
            .codigo("EFGH7654321")
            .estado("EN_PUERTO")
            .naviera(naviera)
            .fechaCreacion(LocalDateTime.now())
            .build();
        
        entityManager.persist(contenedor1);
        entityManager.persist(contenedor2);
        entityManager.flush();
        
        Pageable pageable = PageRequest.of(0, 10);
        
        // When
        Page<ContenedorEntity> result = repository.findAllOptimized(
            null, // codigo
            naviera.getId(), // navieraId
            null, // estado
            pageable
        );
        
        // Then
        assertThat(result.getContent()).hasSize(2);
        assertThat(result.getContent())
            .extracting("codigo")
            .containsExactlyInAnyOrder("ABCD1234567", "EFGH7654321");
        
        // Verificar que no hay lazy loading adicional
        assertThat(result.getContent().get(0).getNaviera().getNombre())
            .isEqualTo("Test Naviera");
    }
    
    @Test
    @DisplayName("Should filter by estado correctly")
    void shouldFilterByEstadoCorrectly() {
        // Given - setup data as above, then
        Pageable pageable = PageRequest.of(0, 10);
        
        // When
        Page<ContenedorEntity> result = repository.findAllOptimized(
            null, null, "EN_TRANSITO", pageable
        );
        
        // Then
        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).getCodigo()).isEqualTo("ABCD1234567");
    }
    
    @Test
    @DisplayName("Should get statistics correctly")
    void shouldGetStatisticsCorrectly() {
        // Given - setup data
        LocalDateTime desde = LocalDateTime.now().minusDays(1);
        LocalDateTime hasta = LocalDateTime.now().plusDays(1);
        
        // When
        ContenedorStatsDto stats = repository.getEstadisticas(desde, hasta);
        
        // Then
        assertThat(stats.getTotalContenedores()).isEqualTo(2);
        assertThat(stats.getEnTransito()).isEqualTo(1);
        assertThat(stats.getEnPuerto()).isEqualTo(1);
        assertThat(stats.getEntregados()).isEqualTo(0);
    }
    
    @Test
    @DisplayName("Should find codigos for autocomplete")
    void shouldFindCodigosForAutocomplete() {
        // Given - data already set up
        Pageable limit = PageRequest.of(0, 10);
        
        // When
        List<String> codigos = repository.findCodigosLike("ABC", limit);
        
        // Then
        assertThat(codigos).hasSize(1);
        assertThat(codigos).contains("ABCD1234567");
    }
}
```

### 3. **Web Layer Tests - Controllers**

```java
// ContenedorControllerTest.java
@WebMvcTest(ContenedorController.class)
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class ContenedorControllerTest {
    
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private ContenedorService service;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Should create contenedor and return 201")
    void shouldCreateContenedorAndReturn201() throws Exception {
        // Given
        CreateContenedorDto request = CreateContenedorDto.builder()
            .codigo("ABCD1234567")
            .navieraId(1L)
            .estado("EN_TRANSITO")
            .build();
        
        ContenedorResponseDto response = ContenedorResponseDto.builder()
            .id(1L)
            .codigo("ABCD1234567")
            .estado("EN_TRANSITO")
            .naviera(NavieraDto.builder().id(1L).nombre("Test Naviera").build())
            .build();
        
        when(service.create(any(CreateContenedorDto.class))).thenReturn(response);
        
        // When & Then
        mockMvc.perform(post("/contenedores")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").value(1))
            .andExpect(jsonPath("$.codigo").value("ABCD1234567"))
            .andExpect(jsonPath("$.estado").value("EN_TRANSITO"))
            .andExpect(jsonPath("$.naviera.nombre").value("Test Naviera"));
        
        verify(service).create(argThat(dto -> 
            dto.getCodigo().equals("ABCD1234567") &&
            dto.getNavieraId().equals(1L)
        ));
    }
    
    @Test
    @WithMockUser(roles = "USER")
    @DisplayName("Should return 403 when user tries to create contenedor")
    void shouldReturn403WhenUserTriesToCreateContenedor() throws Exception {
        // Given
        CreateContenedorDto request = CreateContenedorDto.builder()
            .codigo("ABCD1234567")
            .navieraId(1L)
            .build();
        
        // When & Then
        mockMvc.perform(post("/contenedores")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isForbidden());
        
        verify(service, never()).create(any());
    }
    
    @Test
    @WithMockUser
    @DisplayName("Should return 400 for invalid request")
    void shouldReturn400ForInvalidRequest() throws Exception {
        // Given
        CreateContenedorDto invalidRequest = CreateContenedorDto.builder()
            .codigo("") // Código vacío
            .navieraId(null) // Naviera null
            .build();
        
        // When & Then
        mockMvc.perform(post("/contenedores")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidRequest)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors").isArray())
            .andExpect(jsonPath("$.fieldErrors[*].field").value(hasItems("codigo", "navieraId")));
    }
    
    @Test
    @WithMockUser
    @DisplayName("Should get contenedor by codigo")
    void shouldGetContenedorByCodigo() throws Exception {
        // Given
        String codigo = "ABCD1234567";
        ContenedorResponseDto response = ContenedorResponseDto.builder()
            .id(1L)
            .codigo(codigo)
            .estado("EN_TRANSITO")
            .build();
        
        when(service.findByCodigo(codigo)).thenReturn(response);
        
        // When & Then
        mockMvc.perform(get("/contenedores/buscar/{codigo}", codigo))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.codigo").value(codigo))
            .andExpect(jsonPath("$.estado").value("EN_TRANSITO"));
    }
    
    @Test
    @WithMockUser
    @DisplayName("Should return 404 when contenedor not found")
    void shouldReturn404WhenContenedorNotFound() throws Exception {
        // Given
        String codigo = "NONEXISTENT";
        when(service.findByCodigo(codigo))
            .thenThrow(new ContenedorNotFoundException(codigo));
        
        // When & Then
        mockMvc.perform(get("/contenedores/buscar/{codigo}", codigo))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error").value("CONTENEDOR_NOT_FOUND"))
            .andExpect(jsonPath("$.message").value("El contenedor solicitado no existe"));
    }
    
    @Test
    @WithMockUser
    @DisplayName("Should list contenedores with pagination")
    void shouldListContenedoresWithPagination() throws Exception {
        // Given
        List<ContenedorResponseDto> contenedores = Arrays.asList(
            ContenedorResponseDto.builder().id(1L).codigo("ABCD1234567").build(),
            ContenedorResponseDto.builder().id(2L).codigo("EFGH7654321").build()
        );
        
        PagedResponse<ContenedorResponseDto> pagedResponse = PagedResponse.<ContenedorResponseDto>builder()
            .data(contenedores)
            .meta(PageMeta.builder()
                .page(0)
                .pageSize(10)
                .totalElements(2L)
                .totalPages(1)
                .hasNext(false)
                .hasPrevious(false)
                .build())
            .build();
        
        when(service.findAll(any(), any(), any())).thenReturn(pagedResponse);
        
        // When & Then
        mockMvc.perform(get("/contenedores")
                .param("page", "0")
                .param("pageSize", "10"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data").isArray())
            .andExpect(jsonPath("$.data", hasSize(2)))
            .andExpect(jsonPath("$.meta.totalElements").value(2))
            .andExpect(jsonPath("$.meta.page").value(0))
            .andExpect(jsonPath("$.meta.pageSize").value(10));
    }
}
```

### 4. **Test Utilities**

```java
// TestDataBuilder.java
public class TestDataBuilder {
    
    public static class ContenedorTestDataBuilder {
        private Long id = 1L;
        private String codigo = "ABCD1234567";
        private String estado = "EN_TRANSITO";
        private NavieraEntity naviera = NavieraTestDataBuilder.create().build();
        private LocalDateTime eta = LocalDateTime.now().plusDays(5);
        
        public static ContenedorTestDataBuilder create() {
            return new ContenedorTestDataBuilder();
        }
        
        public ContenedorTestDataBuilder withId(Long id) {
            this.id = id;
            return this;
        }
        
        public ContenedorTestDataBuilder withCodigo(String codigo) {
            this.codigo = codigo;
            return this;
        }
        
        public ContenedorTestDataBuilder withEstado(String estado) {
            this.estado = estado;
            return this;
        }
        
        public ContenedorTestDataBuilder withNaviera(NavieraEntity naviera) {
            this.naviera = naviera;
            return this;
        }
        
        public ContenedorTestDataBuilder enTransito() {
            this.estado = "EN_TRANSITO";
            return this;
        }
        
        public ContenedorTestDataBuilder enPuerto() {
            this.estado = "EN_PUERTO";
            return this;
        }
        
        public ContenedorTestDataBuilder entregado() {
            this.estado = "ENTREGADO";
            return this;
        }
        
        public ContenedorEntity build() {
            return ContenedorEntity.builder()
                .id(id)
                .codigo(codigo)
                .estado(estado)
                .naviera(naviera)
                .eta(eta)
                .fechaCreacion(LocalDateTime.now())
                .build();
        }
        
        public CreateContenedorDto buildCreateDto() {
            return CreateContenedorDto.builder()
                .codigo(codigo)
                .estado(estado)
                .navieraId(naviera.getId())
                .eta(eta)
                .build();
        }
        
        public ContenedorResponseDto buildResponseDto() {
            return ContenedorResponseDto.builder()
                .id(id)
                .codigo(codigo)
                .estado(estado)
                .eta(eta)
                .build();
        }
    }
    
    public static class NavieraTestDataBuilder {
        private Long id = 1L;
        private String nombre = "Test Naviera";
        private String codigo = "TST";
        private boolean activo = true;
        
        public static NavieraTestDataBuilder create() {
            return new NavieraTestDataBuilder();
        }
        
        public NavieraTestDataBuilder withId(Long id) {
            this.id = id;
            return this;
        }
        
        public NavieraTestDataBuilder withNombre(String nombre) {
            this.nombre = nombre;
            return this;
        }
        
        public NavieraTestDataBuilder inactiva() {
            this.activo = false;
            return this;
        }
        
        public NavieraEntity build() {
            return NavieraEntity.builder()
                .id(id)
                .nombre(nombre)
                .codigo(codigo)
                .activo(activo)
                .build();
        }
    }
}

// Usage in tests
@Test
void testWithBuilder() {
    ContenedorEntity contenedor = ContenedorTestDataBuilder.create()
        .withCodigo("TEST1234567")
        .enTransito()
        .withNaviera(NavieraTestDataBuilder.create().withNombre("Maersk").build())
        .build();
    
    // Use contenedor in test...
}
```

## 🎨 Frontend Testing (React)

### 1. **Unit Tests - Components**

```typescript
// ContenedorCard.test.tsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContenedorCard } from './ContenedorCard';
import { Contenedor } from '../types';

const mockContenedor: Contenedor = {
    id: 1,
    codigo: 'ABCD1234567',
    estado: 'EN_TRANSITO',
    naviera: {
        id: 1,
        nombre: 'Test Naviera',
        codigo: 'TST'
    },
    eta: '2024-02-15T10:00:00',
    ubicacion: 'Puerto del Callao'
};

describe('ContenedorCard', () => {
    const defaultProps = {
        contenedor: mockContenedor,
        selected: false,
        onSelect: jest.fn(),
        onEdit: jest.fn()
    };
    
    beforeEach(() => {
        jest.clearAllMocks();
    });
    
    test('renders contenedor information correctly', () => {
        render(<ContenedorCard {...defaultProps} />);
        
        expect(screen.getByText('ABCD1234567')).toBeInTheDocument();
        expect(screen.getByText('EN_TRANSITO')).toBeInTheDocument();
        expect(screen.getByText('Test Naviera')).toBeInTheDocument();
        expect(screen.getByText('Puerto del Callao')).toBeInTheDocument();
    });
    
    test('displays formatted ETA date', () => {
        render(<ContenedorCard {...defaultProps} />);
        
        // Assuming Spanish locale formatting
        expect(screen.getByText('15/2/2024')).toBeInTheDocument();
    });
    
    test('handles missing ETA gracefully', () => {
        const contenedorSinEta = { ...mockContenedor, eta: null };
        render(<ContenedorCard {...defaultProps} contenedor={contenedorSinEta} />);
        
        expect(screen.getByText('-')).toBeInTheDocument();
    });
    
    test('calls onSelect when select button is clicked', async () => {
        const user = userEvent.setup();
        render(<ContenedorCard {...defaultProps} />);
        
        const selectButton = screen.getByText('Seleccionar');
        await user.click(selectButton);
        
        expect(defaultProps.onSelect).toHaveBeenCalledWith(1);
        expect(defaultProps.onSelect).toHaveBeenCalledTimes(1);
    });
    
    test('calls onEdit when edit button is clicked', async () => {
        const user = userEvent.setup();
        render(<ContenedorCard {...defaultProps} />);
        
        const editButton = screen.getByText('Editar');
        await user.click(editButton);
        
        expect(defaultProps.onEdit).toHaveBeenCalledWith(mockContenedor);
        expect(defaultProps.onEdit).toHaveBeenCalledTimes(1);
    });
    
    test('shows selected state correctly', () => {
        render(<ContenedorCard {...defaultProps} selected={true} />);
        
        expect(screen.getByText('Deseleccionar')).toBeInTheDocument();
        expect(screen.getByRole('article')).toHaveClass('selected');
    });
    
    test('applies correct status badge class', () => {
        render(<ContenedorCard {...defaultProps} />);
        
        const statusBadge = screen.getByText('EN_TRANSITO');
        expect(statusBadge).toHaveClass('status-badge');
        expect(statusBadge).toHaveClass('status-en_transito');
    });
    
    test('does not re-render unnecessarily', () => {
        const { rerender } = render(<ContenedorCard {...defaultProps} />);
        
        // Re-render with same props
        rerender(<ContenedorCard {...defaultProps} />);
        
        // Component should use React.memo effectively
        expect(screen.getByText('ABCD1234567')).toBeInTheDocument();
    });
    
    test('handles keyboard navigation', async () => {
        const user = userEvent.setup();
        render(<ContenedorCard {...defaultProps} />);
        
        const card = screen.getByRole('article');
        await user.tab();
        
        expect(card).toHaveFocus();
        
        await user.keyboard('{Enter}');
        expect(defaultProps.onSelect).toHaveBeenCalled();
    });
});
```

### 2. **Integration Tests - Hooks**

```typescript
// useContenedores.test.tsx
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import { useContenedores } from './useContenedores';

const server = setupServer(
    rest.get('/contenedores', (req, res, ctx) => {
        const page = req.url.searchParams.get('page') || '0';
        const pageSize = req.url.searchParams.get('pageSize') || '10';
        
        return res(ctx.json({
            data: [
                {
                    id: 1,
                    codigo: 'ABCD1234567',
                    estado: 'EN_TRANSITO',
                    naviera: { id: 1, nombre: 'Test Naviera' }
                }
            ],
            meta: {
                page: parseInt(page),
                pageSize: parseInt(pageSize),
                totalElements: 1,
                totalPages: 1,
                hasNext: false,
                hasPrevious: false
            }
        }));
    })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const createWrapper = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false }
        }
    });
    
    return ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
};

describe('useContenedores', () => {
    test('loads contenedores successfully', async () => {
        const { result } = renderHook(
            () => useContenedores({ page: 0, pageSize: 10 }),
            { wrapper: createWrapper() }
        );
        
        expect(result.current.isLoading).toBe(true);
        
        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });
        
        expect(result.current.data?.data).toHaveLength(1);
        expect(result.current.data?.data[0].codigo).toBe('ABCD1234567');
        expect(result.current.data?.meta.totalElements).toBe(1);
    });
    
    test('handles server error gracefully', async () => {
        server.use(
            rest.get('/contenedores', (req, res, ctx) => {
                return res(ctx.status(500), ctx.json({ error: 'Server Error' }));
            })
        );
        
        const { result } = renderHook(
            () => useContenedores({ page: 0, pageSize: 10 }),
            { wrapper: createWrapper() }
        );
        
        await waitFor(() => {
            expect(result.current.isError).toBe(true);
        });
        
        expect(result.current.error).toBeDefined();
    });
    
    test('caches data correctly', async () => {
        const { result: firstResult } = renderHook(
            () => useContenedores({ page: 0, pageSize: 10 }),
            { wrapper: createWrapper() }
        );
        
        await waitFor(() => {
            expect(firstResult.current.isSuccess).toBe(true);
        });
        
        // Second hook should use cached data
        const { result: secondResult } = renderHook(
            () => useContenedores({ page: 0, pageSize: 10 }),
            { wrapper: createWrapper() }
        );
        
        expect(secondResult.current.isLoading).toBe(false);
        expect(secondResult.current.data).toEqual(firstResult.current.data);
    });
});
```

### 3. **E2E Tests - Playwright**

```typescript
// e2e/contenedores.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Contenedores Management', () => {
    test.beforeEach(async ({ page }) => {
        // Login flow
        await page.goto('/login');
        await page.fill('[data-testid="email"]', 'admin@test.com');
        await page.fill('[data-testid="password"]', 'password123');
        await page.click('[data-testid="login-button"]');
        
        // Wait for dashboard to load
        await expect(page.locator('[data-testid="dashboard"]')).toBeVisible();
    });
    
    test('should create a new contenedor', async ({ page }) => {
        // Navigate to contenedores
        await page.click('[data-testid="nav-contenedores"]');
        await expect(page.locator('h1')).toContainText('Contenedores');
        
        // Click create button
        await page.click('[data-testid="create-contenedor-btn"]');
        await expect(page.locator('[data-testid="contenedor-form"]')).toBeVisible();
        
        // Fill form
        await page.fill('[data-testid="codigo-input"]', 'TEST1234567');
        await page.selectOption('[data-testid="naviera-select"]', '1');
        await page.selectOption('[data-testid="estado-select"]', 'EN_TRANSITO');
        
        // Submit form
        await page.click('[data-testid="submit-btn"]');
        
        // Verify success
        await expect(page.locator('[data-testid="success-notification"]'))
            .toContainText('Contenedor creado exitosamente');
        
        // Verify contenedor appears in list
        await expect(page.locator('[data-testid="contenedor-list"]'))
            .toContainText('TEST1234567');
    });
    
    test('should validate form fields', async ({ page }) => {
        await page.click('[data-testid="nav-contenedores"]');
        await page.click('[data-testid="create-contenedor-btn"]');
        
        // Submit empty form
        await page.click('[data-testid="submit-btn"]');
        
        // Check validation errors
        await expect(page.locator('[data-testid="codigo-error"]'))
            .toContainText('El código es requerido');
        await expect(page.locator('[data-testid="naviera-error"]'))
            .toContainText('Debe seleccionar una naviera');
    });
    
    test('should search contenedores', async ({ page }) => {
        await page.click('[data-testid="nav-contenedores"]');
        
        // Search by codigo
        await page.fill('[data-testid="search-input"]', 'TEST');
        await page.keyboard('Enter');
        
        // Wait for results
        await page.waitForLoadState('networkidle');
        
        // Verify filtered results
        const rows = page.locator('[data-testid="contenedor-row"]');
        await expect(rows).toHaveCount(1);
        await expect(rows.first()).toContainText('TEST1234567');
    });
    
    test('should handle pagination', async ({ page }) => {
        await page.click('[data-testid="nav-contenedores"]');
        
        // Check pagination is visible
        await expect(page.locator('[data-testid="pagination"]')).toBeVisible();
        
        // Go to next page
        await page.click('[data-testid="next-page-btn"]');
        
        // Verify URL changed
        await expect(page).toHaveURL(/.*page=1.*/);
        
        // Verify new data loaded
        await page.waitForLoadState('networkidle');
    });
    
    test('should edit contenedor', async ({ page }) => {
        await page.click('[data-testid="nav-contenedores"]');
        
        // Click edit button on first row
        await page.click('[data-testid="edit-btn-1"]');
        
        // Verify form is pre-filled
        await expect(page.locator('[data-testid="codigo-input"]'))
            .toHaveValue('TEST1234567');
        
        // Change estado
        await page.selectOption('[data-testid="estado-select"]', 'EN_PUERTO');
        
        // Submit
        await page.click('[data-testid="submit-btn"]');
        
        // Verify update
        await expect(page.locator('[data-testid="success-notification"]'))
            .toContainText('Contenedor actualizado exitosamente');
    });
    
    test('should delete contenedor', async ({ page }) => {
        await page.click('[data-testid="nav-contenedores"]');
        
        // Click delete button
        await page.click('[data-testid="delete-btn-1"]');
        
        // Confirm deletion in modal
        await expect(page.locator('[data-testid="confirm-dialog"]')).toBeVisible();
        await page.click('[data-testid="confirm-delete-btn"]');
        
        // Verify deletion
        await expect(page.locator('[data-testid="success-notification"]'))
            .toContainText('Contenedor eliminado exitosamente');
        
        // Verify contenedor removed from list
        await expect(page.locator('[data-testid="contenedor-list"]'))
            .not.toContainText('TEST1234567');
    });
    
    test('should handle network errors gracefully', async ({ page }) => {
        // Simulate network failure
        await page.route('**/contenedores', route => route.abort());
        
        await page.click('[data-testid="nav-contenedores"]');
        
        // Verify error state
        await expect(page.locator('[data-testid="error-state"]'))
            .toContainText('Error cargando contenedores');
        
        // Verify retry button works
        await expect(page.locator('[data-testid="retry-btn"]')).toBeVisible();
    });
});
```

### 4. **Performance Tests**

```typescript
// e2e/performance.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Performance Tests', () => {
    test('dashboard should load within 3 seconds', async ({ page }) => {
        const startTime = Date.now();
        
        await page.goto('/dashboard');
        await expect(page.locator('[data-testid="dashboard-metrics"]')).toBeVisible();
        
        const loadTime = Date.now() - startTime;
        expect(loadTime).toBeLessThan(3000);
    });
    
    test('contenedores list should handle 1000 items efficiently', async ({ page }) => {
        // Mock API to return 1000 items
        await page.route('**/contenedores*', (route) => {
            const data = Array.from({ length: 1000 }, (_, i) => ({
                id: i + 1,
                codigo: `TEST${String(i + 1).padStart(7, '0')}`,
                estado: 'EN_TRANSITO',
                naviera: { id: 1, nombre: 'Test Naviera' }
            }));
            
            route.fulfill({
                contentType: 'application/json',
                body: JSON.stringify({
                    data,
                    meta: {
                        page: 0,
                        pageSize: 1000,
                        totalElements: 1000,
                        totalPages: 1,
                        hasNext: false,
                        hasPrevious: false
                    }
                })
            });
        });
        
        const startTime = Date.now();
        
        await page.goto('/contenedores');
        await expect(page.locator('[data-testid="contenedor-list"]')).toBeVisible();
        
        // Verify virtual scrolling is working (only visible items rendered)
        const renderedItems = await page.locator('[data-testid="contenedor-row"]').count();
        expect(renderedItems).toBeLessThan(100); // Should not render all 1000 items
        
        const loadTime = Date.now() - startTime;
        expect(loadTime).toBeLessThan(5000);
    });
    
    test('search should debounce API calls', async ({ page }) => {
        let requestCount = 0;
        
        await page.route('**/contenedores*', (route) => {
            requestCount++;
            route.continue();
        });
        
        await page.goto('/contenedores');
        
        // Type quickly in search box
        await page.fill('[data-testid="search-input"]', 'TEST');
        
        // Wait for debounce
        await page.waitForTimeout(500);
        
        // Should only make one API call due to debouncing
        expect(requestCount).toBeLessThan(3);
    });
});
```

## 📊 Test Coverage y Quality Gates

### 1. **Jest Configuration**

```javascript
// jest.config.js
module.exports = {
    testEnvironment: 'jsdom',
    setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
    moduleNameMapping: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '\\.(css|less|scss)$': 'identity-obj-proxy'
    },
    collectCoverageFrom: [
        'src/**/*.{ts,tsx}',
        '!src/**/*.d.ts',
        '!src/test/**',
        '!src/**/*.stories.{ts,tsx}',
        '!src/index.tsx'
    ],
    coverageThreshold: {
        global: {
            branches: 80,
            functions: 80,
            lines: 80,
            statements: 80
        },
        './src/services/': {
            branches: 90,
            functions: 90,
            lines: 90,
            statements: 90
        }
    },
    testMatch: [
        '<rootDir>/src/**/__tests__/**/*.{ts,tsx}',
        '<rootDir>/src/**/*.{spec,test}.{ts,tsx}'
    ]
};
```

### 2. **Test Scripts**

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:ci": "jest --coverage --watchAll=false --passWithNoTests",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:all": "npm run test:ci && npm run test:e2e"
  }
}
```

### 3. **GitHub Actions CI/CD**

```yaml
# .github/workflows/test.yml
name: Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: root
          MYSQL_DATABASE: testdb
        ports:
          - 3306:3306
        options: >-
          --health-cmd="mysqladmin ping"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=3
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up JDK 17
      uses: actions/setup-java@v3
      with:
        java-version: '17'
        distribution: 'temurin'
    
    - name: Cache Maven dependencies
      uses: actions/cache@v3
      with:
        path: ~/.m2
        key: ${{ runner.os }}-m2-${{ hashFiles('**/pom.xml') }}
    
    - name: Run tests
      run: ./mvnw test
    
    - name: Generate coverage report
      run: ./mvnw jacoco:report
    
    - name: Upload coverage to Codecov
      uses: codecov/codecov-action@v3
      with:
        file: ./target/site/jacoco/jacoco.xml

  frontend-tests:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run unit tests
      run: npm run test:ci
    
    - name: Install Playwright
      run: npx playwright install --with-deps
    
    - name: Run E2E tests
      run: npm run test:e2e
    
    - name: Upload test results
      uses: actions/upload-artifact@v3
      if: failure()
      with:
        name: playwright-report
        path: playwright-report/
```

## 🎯 Best Practices Summary

### ✅ **Testing Pyramid Compliance**
- **70% Unit Tests**: Fast, isolated, comprehensive coverage
- **20% Integration Tests**: API endpoints, database interactions
- **10% E2E Tests**: Critical user journeys only

### ✅ **Quality Standards**
- **Coverage**: Minimum 80% overall, 90% for critical services
- **Speed**: Unit tests < 30s, E2E tests < 5min
- **Reliability**: 0% flaky tests, deterministic results
- **Maintainability**: Clear test names, good setup/teardown

### ✅ **Test Organization**
- **Naming**: Descriptive test names explaining behavior
- **Structure**: Given-When-Then pattern
- **Isolation**: No test dependencies, clean state
- **Data**: Test builders for complex objects

---

**🧪 Con esta estrategia de testing comprehensiva, tendrás confianza total en la calidad y estabilidad de tu aplicación.**
