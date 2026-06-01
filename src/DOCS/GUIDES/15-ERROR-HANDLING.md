# 🛡️ Guía de Manejo de Errores

## 🎯 Filosofía de Manejo de Errores

### 🏆 **Principios Fundamentales**
- **Graceful Degradation**: La aplicación continúa funcionando aunque haya errores
- **User-Friendly Messages**: Mensajes claros y accionables para el usuario
- **Error Recovery**: Mecanismos automáticos de recuperación
- **Comprehensive Logging**: Logging detallado para debugging

### 📋 **Tipos de Errores**
1. **Errores de Red**: Conectividad, timeouts, server down
2. **Errores de Validación**: Datos inválidos, reglas de negocio
3. **Errores de Autorización**: JWT expirado, permisos insuficientes
4. **Errores del Servidor**: 500, errores internos de la API
5. **Errores de Cliente**: Bugs en el frontend, estados inconsistentes

## 🔧 Backend Error Handling

### 1. **Exception Handler Global**

```java
// GlobalExceptionHandler.java
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {
    
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ErrorResponse> handleValidation(ValidationException ex) {
        log.warn("Validation error: {}", ex.getMessage());
        
        ErrorResponse error = ErrorResponse.builder()
            .status(400)
            .error("VALIDATION_ERROR")
            .message("Los datos proporcionados no son válidos")
            .details(ex.getValidationErrors())
            .timestamp(Instant.now())
            .path(getCurrentPath())
            .build();
            
        return ResponseEntity.badRequest().body(error);
    }
    
    @ExceptionHandler(ContenedorNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleContenedorNotFound(ContenedorNotFoundException ex) {
        log.warn("Contenedor not found: {}", ex.getMessage());
        
        ErrorResponse error = ErrorResponse.builder()
            .status(404)
            .error("CONTENEDOR_NOT_FOUND")
            .message("El contenedor solicitado no existe")
            .details(Map.of("codigo", ex.getCodigo()))
            .timestamp(Instant.now())
            .path(getCurrentPath())
            .build();
            
        return ResponseEntity.notFound().build();
    }
    
    @ExceptionHandler(BusinessRuleException.class)
    public ResponseEntity<ErrorResponse> handleBusinessRule(BusinessRuleException ex) {
        log.warn("Business rule violation: {}", ex.getMessage());
        
        ErrorResponse error = ErrorResponse.builder()
            .status(422)
            .error("BUSINESS_RULE_VIOLATION")
            .message(ex.getUserMessage())
            .details(ex.getDetails())
            .timestamp(Instant.now())
            .path(getCurrentPath())
            .build();
            
        return ResponseEntity.status(422).body(error);
    }
    
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleDataIntegrity(DataIntegrityViolationException ex) {
        log.error("Data integrity violation: {}", ex.getMessage());
        
        String userMessage = extractUserFriendlyMessage(ex);
        
        ErrorResponse error = ErrorResponse.builder()
            .status(409)
            .error("DATA_CONFLICT")
            .message(userMessage)
            .timestamp(Instant.now())
            .path(getCurrentPath())
            .build();
            
        return ResponseEntity.status(409).body(error);
    }
    
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex) {
        log.warn("Access denied: {}", ex.getMessage());
        
        ErrorResponse error = ErrorResponse.builder()
            .status(403)
            .error("ACCESS_DENIED")
            .message("No tienes permisos para realizar esta acción")
            .timestamp(Instant.now())
            .path(getCurrentPath())
            .build();
            
        return ResponseEntity.status(403).body(error);
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneric(Exception ex) {
        log.error("Unexpected error: ", ex);
        
        ErrorResponse error = ErrorResponse.builder()
            .status(500)
            .error("INTERNAL_ERROR")
            .message("Ha ocurrido un error interno. Por favor, inténtalo más tarde.")
            .timestamp(Instant.now())
            .path(getCurrentPath())
            .build();
            
        return ResponseEntity.status(500).body(error);
    }
    
    private String extractUserFriendlyMessage(DataIntegrityViolationException ex) {
        String message = ex.getMessage().toLowerCase();
        
        if (message.contains("foreign key") || message.contains("fk_")) {
            return "No se puede eliminar porque está siendo usado por otros registros";
        }
        
        if (message.contains("unique") || message.contains("duplicate")) {
            return "Ya existe un registro con estos datos";
        }
        
        return "Error de integridad de datos";
    }
    
    private String getCurrentPath() {
        return ((ServletRequestAttributes) RequestContextHolder.currentRequestAttributes())
            .getRequest().getRequestURI();
    }
}
```

### 2. **Error Response Structure**

```java
// ErrorResponse.java
@Data
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {
    private int status;
    private String error;
    private String message;
    private Map<String, Object> details;
    private Instant timestamp;
    private String path;
    
    // Para errores de validación
    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    private List<FieldError> fieldErrors;
    
    @Data
    @Builder
    public static class FieldError {
        private String field;
        private String message;
        private Object rejectedValue;
    }
}
```

### 3. **Custom Exceptions**

```java
// ContenedorNotFoundException.java
public class ContenedorNotFoundException extends RuntimeException {
    private final String codigo;
    
    public ContenedorNotFoundException(String codigo) {
        super("Contenedor no encontrado: " + codigo);
        this.codigo = codigo;
    }
    
    public String getCodigo() {
        return codigo;
    }
}

// BusinessRuleException.java
public class BusinessRuleException extends RuntimeException {
    private final String userMessage;
    private final Map<String, Object> details;
    
    public BusinessRuleException(String userMessage, String technicalMessage) {
        super(technicalMessage);
        this.userMessage = userMessage;
        this.details = new HashMap<>();
    }
    
    public BusinessRuleException(String userMessage, String technicalMessage, Map<String, Object> details) {
        super(technicalMessage);
        this.userMessage = userMessage;
        this.details = details;
    }
    
    public String getUserMessage() {
        return userMessage;
    }
    
    public Map<String, Object> getDetails() {
        return details;
    }
}

// ValidationException.java
public class ValidationException extends RuntimeException {
    private final List<ErrorResponse.FieldError> validationErrors;
    
    public ValidationException(List<ErrorResponse.FieldError> validationErrors) {
        super("Validation failed");
        this.validationErrors = validationErrors;
    }
    
    public List<ErrorResponse.FieldError> getValidationErrors() {
        return validationErrors;
    }
}
```

### 4. **Service Layer Error Handling**

```java
// ContenedorService.java
@Service
@Transactional
@Slf4j
public class ContenedorService {
    
    public ContenedorResponseDto create(CreateContenedorDto dto) {
        try {
            // Validaciones de negocio
            validateCreateContenedor(dto);
            
            // Verificar duplicados
            if (repository.existsByCodigo(dto.getCodigo())) {
                throw new BusinessRuleException(
                    "Ya existe un contenedor con este código",
                    "Duplicate contenedor codigo: " + dto.getCodigo(),
                    Map.of("codigo", dto.getCodigo())
                );
            }
            
            // Verificar naviera existe
            NavieraEntity naviera = navieraRepository.findById(dto.getNavieraId())
                .orElseThrow(() -> new BusinessRuleException(
                    "La naviera seleccionada no existe",
                    "Naviera not found: " + dto.getNavieraId(),
                    Map.of("navieraId", dto.getNavieraId())
                ));
            
            ContenedorEntity entity = mapToEntity(dto, naviera);
            ContenedorEntity saved = repository.save(entity);
            
            log.info("Contenedor created successfully: {}", saved.getCodigo());
            return mapToResponseDto(saved);
            
        } catch (DataIntegrityViolationException ex) {
            log.error("Data integrity error creating contenedor: {}", ex.getMessage());
            throw new BusinessRuleException(
                "Error de integridad de datos",
                "Data integrity violation: " + ex.getMessage()
            );
        }
    }
    
    public ContenedorResponseDto findByCodigo(String codigo) {
        return repository.findByCodigo(codigo.toUpperCase())
            .map(this::mapToResponseDto)
            .orElseThrow(() -> new ContenedorNotFoundException(codigo));
    }
    
    public void delete(Long id) {
        ContenedorEntity contenedor = repository.findById(id)
            .orElseThrow(() -> new ContenedorNotFoundException("ID: " + id));
        
        // Verificar si se puede eliminar
        if (contenedor.hasGastos() || contenedor.hasIngresos()) {
            throw new BusinessRuleException(
                "No se puede eliminar un contenedor que tiene gastos o ingresos asociados",
                "Cannot delete contenedor with associated gastos/ingresos: " + id,
                Map.of("contenedorId", id, "hasGastos", contenedor.hasGastos(), "hasIngresos", contenedor.hasIngresos())
            );
        }
        
        try {
            repository.delete(contenedor);
            log.info("Contenedor deleted successfully: {}", contenedor.getCodigo());
        } catch (DataIntegrityViolationException ex) {
            log.error("Cannot delete contenedor due to foreign key constraints: {}", ex.getMessage());
            throw new BusinessRuleException(
                "No se puede eliminar porque está siendo usado por otros registros",
                "Foreign key constraint violation: " + ex.getMessage(),
                Map.of("contenedorId", id)
            );
        }
    }
    
    private void validateCreateContenedor(CreateContenedorDto dto) {
        List<ErrorResponse.FieldError> errors = new ArrayList<>();
        
        // Validar código ISO 6346
        if (!isValidContainerCode(dto.getCodigo())) {
            errors.add(ErrorResponse.FieldError.builder()
                .field("codigo")
                .message("El código debe seguir el formato ISO 6346 (4 letras + 7 números)")
                .rejectedValue(dto.getCodigo())
                .build());
        }
        
        // Validar fechas
        if (dto.getEta() != null && dto.getEta().isBefore(LocalDateTime.now())) {
            errors.add(ErrorResponse.FieldError.builder()
                .field("eta")
                .message("La fecha ETA no puede ser en el pasado")
                .rejectedValue(dto.getEta())
                .build());
        }
        
        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }
    }
    
    private boolean isValidContainerCode(String codigo) {
        return codigo != null && codigo.matches("^[A-Z]{4}[0-9]{7}$");
    }
}
```

## 🎨 Frontend Error Handling

### 1. **Error Context y Provider**

```typescript
// contexts/ErrorContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ApiError {
    status: number;
    error: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    path?: string;
    fieldErrors?: Array<{
        field: string;
        message: string;
        rejectedValue?: any;
    }>;
}

interface ErrorNotification {
    id: string;
    type: 'error' | 'warning' | 'info' | 'success';
    title: string;
    message: string;
    actions?: Array<{
        label: string;
        action: () => void;
    }>;
    autoClose?: boolean;
    duration?: number;
}

interface ErrorContextType {
    notifications: ErrorNotification[];
    addNotification: (notification: Omit<ErrorNotification, 'id'>) => void;
    removeNotification: (id: string) => void;
    clearAll: () => void;
    handleApiError: (error: any) => void;
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

export const ErrorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<ErrorNotification[]>([]);
    
    const addNotification = (notification: Omit<ErrorNotification, 'id'>) => {
        const id = Math.random().toString(36).substr(2, 9);
        const newNotification: ErrorNotification = {
            ...notification,
            id,
            autoClose: notification.autoClose ?? true,
            duration: notification.duration ?? 5000
        };
        
        setNotifications(prev => [...prev, newNotification]);
        
        // Auto remove
        if (newNotification.autoClose) {
            setTimeout(() => {
                removeNotification(id);
            }, newNotification.duration);
        }
    };
    
    const removeNotification = (id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };
    
    const clearAll = () => {
        setNotifications([]);
    };
    
    const handleApiError = (error: any) => {
        console.error('API Error:', error);
        
        // Network errors
        if (!error.response) {
            addNotification({
                type: 'error',
                title: 'Error de Conexión',
                message: 'No se pudo conectar con el servidor. Verifica tu conexión a internet.',
                actions: [
                    {
                        label: 'Reintentar',
                        action: () => window.location.reload()
                    }
                ],
                autoClose: false
            });
            return;
        }
        
        const apiError: ApiError = error.response.data;
        
        switch (apiError.status) {
            case 400:
                handleValidationError(apiError);
                break;
            case 401:
                handleAuthError(apiError);
                break;
            case 403:
                handlePermissionError(apiError);
                break;
            case 404:
                handleNotFoundError(apiError);
                break;
            case 409:
                handleConflictError(apiError);
                break;
            case 422:
                handleBusinessRuleError(apiError);
                break;
            case 500:
                handleServerError(apiError);
                break;
            default:
                handleGenericError(apiError);
        }
    };
    
    const handleValidationError = (error: ApiError) => {
        if (error.fieldErrors && error.fieldErrors.length > 0) {
            // Show field-specific errors
            error.fieldErrors.forEach(fieldError => {
                addNotification({
                    type: 'warning',
                    title: 'Campo Inválido',
                    message: `${fieldError.field}: ${fieldError.message}`
                });
            });
        } else {
            addNotification({
                type: 'warning',
                title: 'Datos Inválidos',
                message: error.message || 'Por favor, revisa los datos ingresados'
            });
        }
    };
    
    const handleAuthError = (error: ApiError) => {
        addNotification({
            type: 'error',
            title: 'Sesión Expirada',
            message: 'Tu sesión ha expirado. Serás redirigido al login.',
            actions: [
                {
                    label: 'Ir a Login',
                    action: () => {
                        localStorage.removeItem('jwt_token');
                        window.location.href = '/login';
                    }
                }
            ],
            autoClose: false
        });
    };
    
    const handlePermissionError = (error: ApiError) => {
        addNotification({
            type: 'warning',
            title: 'Sin Permisos',
            message: error.message || 'No tienes permisos para realizar esta acción'
        });
    };
    
    const handleNotFoundError = (error: ApiError) => {
        addNotification({
            type: 'warning',
            title: 'No Encontrado',
            message: error.message || 'El recurso solicitado no existe'
        });
    };
    
    const handleConflictError = (error: ApiError) => {
        addNotification({
            type: 'warning',
            title: 'Conflicto de Datos',
            message: error.message || 'Los datos ya existen o están en conflicto'
        });
    };
    
    const handleBusinessRuleError = (error: ApiError) => {
        addNotification({
            type: 'warning',
            title: 'Regla de Negocio',
            message: error.message || 'La operación viola una regla de negocio'
        });
    };
    
    const handleServerError = (error: ApiError) => {
        addNotification({
            type: 'error',
            title: 'Error del Servidor',
            message: 'Ha ocurrido un error interno. Nuestro equipo ha sido notificado.',
            actions: [
                {
                    label: 'Reportar Problema',
                    action: () => {
                        // Open support ticket
                        window.open('/support', '_blank');
                    }
                }
            ],
            autoClose: false
        });
    };
    
    const handleGenericError = (error: ApiError) => {
        addNotification({
            type: 'error',
            title: 'Error Inesperado',
            message: error.message || 'Ha ocurrido un error inesperado'
        });
    };
    
    const value: ErrorContextType = {
        notifications,
        addNotification,
        removeNotification,
        clearAll,
        handleApiError
    };
    
    return (
        <ErrorContext.Provider value={value}>
            {children}
            <ErrorNotificationContainer />
        </ErrorContext.Provider>
    );
};

export const useError = (): ErrorContextType => {
    const context = useContext(ErrorContext);
    if (context === undefined) {
        throw new Error('useError must be used within an ErrorProvider');
    }
    return context;
};
```

### 2. **Error Notification Component**

```typescript
// components/ErrorNotificationContainer.tsx
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useError } from '../contexts/ErrorContext';

const ErrorNotificationContainer: React.FC = () => {
    const { notifications, removeNotification } = useError();
    
    return (
        <div className="notification-container">
            <AnimatePresence>
                {notifications.map(notification => (
                    <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, y: -50, x: 300 }}
                        animate={{ opacity: 1, y: 0, x: 0 }}
                        exit={{ opacity: 0, x: 300 }}
                        className={`notification notification--${notification.type}`}
                    >
                        <div className="notification__content">
                            <div className="notification__icon">
                                {getNotificationIcon(notification.type)}
                            </div>
                            
                            <div className="notification__text">
                                <h4 className="notification__title">
                                    {notification.title}
                                </h4>
                                <p className="notification__message">
                                    {notification.message}
                                </p>
                            </div>
                            
                            <button
                                onClick={() => removeNotification(notification.id)}
                                className="notification__close"
                                aria-label="Cerrar notificación"
                            >
                                ✕
                            </button>
                        </div>
                        
                        {notification.actions && notification.actions.length > 0 && (
                            <div className="notification__actions">
                                {notification.actions.map((action, index) => (
                                    <button
                                        key={index}
                                        onClick={() => {
                                            action.action();
                                            removeNotification(notification.id);
                                        }}
                                        className="notification__action-btn"
                                    >
                                        {action.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

const getNotificationIcon = (type: string): string => {
    switch (type) {
        case 'error': return '❌';
        case 'warning': return '⚠️';
        case 'success': return '✅';
        case 'info': return 'ℹ️';
        default: return '📝';
    }
};

export default ErrorNotificationContainer;
```

### 3. **API Client con Error Handling**

```typescript
// api/client.ts
import axios, { AxiosResponse, AxiosError } from 'axios';
import { useError } from '../contexts/ErrorContext';

const apiClient = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080',
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('jwt_token');
        if (token) {
            config.headers = {
                ...config.headers,
                Authorization: `Bearer ${token}`,
            };
        }
        
        // Add request ID for tracking
        config.headers['X-Request-ID'] = generateRequestId();
        
        return config;
    },
    (error) => {
        console.error('Request interceptor error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor
apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
        // Log successful requests in development
        if (process.env.NODE_ENV === 'development') {
            console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url}: ${response.status}`);
        }
        return response;
    },
    (error: AxiosError) => {
        console.error('API Error:', error);
        
        // Don't handle errors here - let the calling code handle them
        // This allows for component-specific error handling
        return Promise.reject(error);
    }
);

function generateRequestId(): string {
    return Math.random().toString(36).substr(2, 9);
}

export default apiClient;

// Custom hook for API calls with error handling
export const useApiCall = () => {
    const { handleApiError } = useError();
    
    const makeRequest = async <T>(
        requestFn: () => Promise<AxiosResponse<T>>,
        options: {
            showErrors?: boolean;
            customErrorHandler?: (error: any) => void;
        } = {}
    ): Promise<T | null> => {
        const { showErrors = true, customErrorHandler } = options;
        
        try {
            const response = await requestFn();
            return response.data;
        } catch (error) {
            if (customErrorHandler) {
                customErrorHandler(error);
            } else if (showErrors) {
                handleApiError(error);
            }
            return null;
        }
    };
    
    return { makeRequest };
};
```

### 4. **Form Error Handling**

```typescript
// hooks/useFormErrors.ts
import { useState, useCallback } from 'react';

interface FieldError {
    field: string;
    message: string;
    rejectedValue?: any;
}

interface FormErrors {
    [field: string]: string;
}

export const useFormErrors = () => {
    const [errors, setErrors] = useState<FormErrors>({});
    
    const setFieldError = useCallback((field: string, message: string) => {
        setErrors(prev => ({
            ...prev,
            [field]: message
        }));
    }, []);
    
    const clearFieldError = useCallback((field: string) => {
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
        });
    }, []);
    
    const clearAllErrors = useCallback(() => {
        setErrors({});
    }, []);
    
    const setApiErrors = useCallback((fieldErrors: FieldError[]) => {
        const newErrors: FormErrors = {};
        fieldErrors.forEach(error => {
            newErrors[error.field] = error.message;
        });
        setErrors(newErrors);
    }, []);
    
    const hasErrors = Object.keys(errors).length > 0;
    
    return {
        errors,
        hasErrors,
        setFieldError,
        clearFieldError,
        clearAllErrors,
        setApiErrors,
        getFieldError: (field: string) => errors[field]
    };
};

// Component example
const ContenedorForm: React.FC = () => {
    const [formData, setFormData] = useState<CreateContenedorDto>({
        codigo: '',
        navieraId: 0,
        estado: '',
        eta: null
    });
    
    const { errors, setApiErrors, clearAllErrors, getFieldError } = useFormErrors();
    const { makeRequest } = useApiCall();
    const { addNotification } = useError();
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearAllErrors();
        
        const result = await makeRequest(
            () => apiClient.post('/contenedores', formData),
            {
                showErrors: false, // Handle errors manually
                customErrorHandler: (error) => {
                    if (error.response?.status === 400 && error.response.data.fieldErrors) {
                        setApiErrors(error.response.data.fieldErrors);
                    } else {
                        // Let global error handler take care of it
                        throw error;
                    }
                }
            }
        );
        
        if (result) {
            addNotification({
                type: 'success',
                title: 'Contenedor Creado',
                message: 'El contenedor se ha creado exitosamente'
            });
            // Reset form or redirect
        }
    };
    
    return (
        <form onSubmit={handleSubmit} className="contenedor-form">
            <div className="form-field">
                <label htmlFor="codigo">Código</label>
                <input
                    id="codigo"
                    type="text"
                    value={formData.codigo}
                    onChange={(e) => setFormData(prev => ({ ...prev, codigo: e.target.value }))}
                    className={getFieldError('codigo') ? 'error' : ''}
                />
                {getFieldError('codigo') && (
                    <span className="field-error">{getFieldError('codigo')}</span>
                )}
            </div>
            
            <div className="form-field">
                <label htmlFor="navieraId">Naviera</label>
                <select
                    id="navieraId"
                    value={formData.navieraId}
                    onChange={(e) => setFormData(prev => ({ ...prev, navieraId: Number(e.target.value) }))}
                    className={getFieldError('navieraId') ? 'error' : ''}
                >
                    <option value={0}>Seleccionar naviera</option>
                    {/* Options */}
                </select>
                {getFieldError('navieraId') && (
                    <span className="field-error">{getFieldError('navieraId')}</span>
                )}
            </div>
            
            <button type="submit" className="submit-btn">
                Crear Contenedor
            </button>
        </form>
    );
};
```

### 5. **Error Boundary para Componentes**

```typescript
// components/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
    onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
    hasError: boolean;
    error?: Error;
    errorInfo?: ErrorInfo;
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
        
        this.setState({ errorInfo });
        
        // Call custom error handler
        this.props.onError?.(error, errorInfo);
        
        // Report to error tracking service (e.g., Sentry)
        if (process.env.NODE_ENV === 'production') {
            this.reportError(error, errorInfo);
        }
    }
    
    private reportError(error: Error, errorInfo: ErrorInfo) {
        // Example: Send to external error tracking
        const errorData = {
            message: error.message,
            stack: error.stack,
            componentStack: errorInfo.componentStack,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            userId: localStorage.getItem('user_id')
        };
        
        // Send to your error tracking service
        fetch('/api/error-report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(errorData)
        }).catch(err => console.error('Failed to report error:', err));
    }
    
    private handleRetry = () => {
        this.setState({ hasError: false, error: undefined, errorInfo: undefined });
    };
    
    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            
            return (
                <div className="error-boundary">
                    <div className="error-boundary__content">
                        <h2>😵 Algo salió mal</h2>
                        <p>Se ha producido un error inesperado en esta sección.</p>
                        
                        {process.env.NODE_ENV === 'development' && (
                            <details className="error-boundary__details">
                                <summary>Detalles del error (solo en desarrollo)</summary>
                                <pre>{this.state.error?.stack}</pre>
                                {this.state.errorInfo && (
                                    <pre>{this.state.errorInfo.componentStack}</pre>
                                )}
                            </details>
                        )}
                        
                        <div className="error-boundary__actions">
                            <button 
                                onClick={this.handleRetry}
                                className="btn btn--primary"
                            >
                                Intentar de nuevo
                            </button>
                            
                            <button 
                                onClick={() => window.location.reload()}
                                className="btn btn--secondary"
                            >
                                Recargar página
                            </button>
                        </div>
                    </div>
                </div>
            );
        }
        
        return this.props.children;
    }
}

export default ErrorBoundary;

// HOC para envolver componentes automáticamente
export function withErrorBoundary<T extends object>(
    WrappedComponent: React.ComponentType<T>,
    fallback?: ReactNode
) {
    return (props: T) => (
        <ErrorBoundary fallback={fallback}>
            <WrappedComponent {...props} />
        </ErrorBoundary>
    );
}
```

## 🔄 Retry Mechanisms

### 1. **Exponential Backoff Hook**

```typescript
// hooks/useRetry.ts
import { useState, useCallback, useRef } from 'react';

interface RetryOptions {
    maxAttempts?: number;
    initialDelay?: number;
    maxDelay?: number;
    backoffFactor?: number;
    retryCondition?: (error: any) => boolean;
}

interface RetryState {
    attempt: number;
    isRetrying: boolean;
    lastError: any;
}

export const useRetry = (options: RetryOptions = {}) => {
    const {
        maxAttempts = 3,
        initialDelay = 1000,
        maxDelay = 10000,
        backoffFactor = 2,
        retryCondition = (error) => error?.response?.status >= 500
    } = options;
    
    const [retryState, setRetryState] = useState<RetryState>({
        attempt: 0,
        isRetrying: false,
        lastError: null
    });
    
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    
    const retry = useCallback(async <T>(
        operation: () => Promise<T>
    ): Promise<T> => {
        let lastError: any;
        
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            setRetryState({
                attempt,
                isRetrying: attempt > 1,
                lastError: lastError || null
            });
            
            try {
                const result = await operation();
                setRetryState({
                    attempt: 0,
                    isRetrying: false,
                    lastError: null
                });
                return result;
            } catch (error) {
                lastError = error;
                
                // Don't retry if this is the last attempt or if retry condition fails
                if (attempt === maxAttempts || !retryCondition(error)) {
                    setRetryState({
                        attempt: 0,
                        isRetrying: false,
                        lastError: error
                    });
                    throw error;
                }
                
                // Calculate delay with exponential backoff
                const delay = Math.min(
                    initialDelay * Math.pow(backoffFactor, attempt - 1),
                    maxDelay
                );
                
                console.log(`Retrying operation in ${delay}ms (attempt ${attempt}/${maxAttempts})`);
                
                // Wait before next attempt
                await new Promise(resolve => {
                    timeoutRef.current = setTimeout(resolve, delay);
                });
            }
        }
        
        throw lastError;
    }, [maxAttempts, initialDelay, maxDelay, backoffFactor, retryCondition]);
    
    const cancel = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        setRetryState({
            attempt: 0,
            isRetrying: false,
            lastError: null
        });
    }, []);
    
    return {
        retry,
        cancel,
        retryState
    };
};

// Usage example
const DataComponent: React.FC = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const { retry, retryState } = useRetry({
        maxAttempts: 3,
        retryCondition: (error) => error?.response?.status >= 500
    });
    
    const loadData = async () => {
        setLoading(true);
        try {
            const result = await retry(() => apiClient.get('/data'));
            setData(result.data);
        } catch (error) {
            console.error('Failed to load data after retries:', error);
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div>
            {loading && (
                <div>
                    Cargando...
                    {retryState.isRetrying && (
                        <span> (Reintento {retryState.attempt})</span>
                    )}
                </div>
            )}
            {/* Render data */}
        </div>
    );
};
```

## 📊 Error Monitoring y Analytics

### 1. **Error Tracking Service**

```typescript
// services/errorTracking.ts
interface ErrorEvent {
    type: 'api_error' | 'component_error' | 'network_error' | 'validation_error';
    message: string;
    stack?: string;
    url: string;
    timestamp: number;
    userId?: string;
    sessionId: string;
    metadata?: Record<string, any>;
}

class ErrorTrackingService {
    private sessionId: string;
    private userId?: string;
    private errors: ErrorEvent[] = [];
    
    constructor() {
        this.sessionId = this.generateSessionId();
        this.userId = localStorage.getItem('user_id') || undefined;
    }
    
    trackError(error: Partial<ErrorEvent>) {
        const errorEvent: ErrorEvent = {
            type: 'api_error',
            message: '',
            url: window.location.href,
            timestamp: Date.now(),
            sessionId: this.sessionId,
            userId: this.userId,
            ...error
        };
        
        this.errors.push(errorEvent);
        
        // Log locally in development
        if (process.env.NODE_ENV === 'development') {
            console.error('Error tracked:', errorEvent);
        }
        
        // Send to backend in production
        if (process.env.NODE_ENV === 'production') {
            this.sendToBackend(errorEvent);
        }
    }
    
    private async sendToBackend(error: ErrorEvent) {
        try {
            await fetch('/api/error-tracking', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(error)
            });
        } catch (err) {
            console.error('Failed to send error to backend:', err);
        }
    }
    
    private generateSessionId(): string {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    
    getErrorStats() {
        const now = Date.now();
        const last24h = now - 24 * 60 * 60 * 1000;
        
        const recentErrors = this.errors.filter(e => e.timestamp > last24h);
        
        return {
            totalErrors: this.errors.length,
            recentErrors: recentErrors.length,
            errorsByType: this.groupByType(recentErrors),
            mostCommonErrors: this.getMostCommon(recentErrors)
        };
    }
    
    private groupByType(errors: ErrorEvent[]) {
        return errors.reduce((acc, error) => {
            acc[error.type] = (acc[error.type] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
    }
    
    private getMostCommon(errors: ErrorEvent[]) {
        const errorCounts = errors.reduce((acc, error) => {
            acc[error.message] = (acc[error.message] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        
        return Object.entries(errorCounts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5);
    }
}

export const errorTracker = new ErrorTrackingService();
```

## 🎯 Best Practices Summary

### ✅ **Do's**
- ✅ Proporcionar mensajes de error específicos y accionables
- ✅ Implementar retry automático para errores temporales
- ✅ Usar Error Boundaries para prevenir crashes
- ✅ Logear errores detalladamente para debugging
- ✅ Mostrar estados de loading durante operaciones
- ✅ Permitir al usuario recuperarse de errores

### ❌ **Don'ts**
- ❌ Mostrar stack traces técnicos al usuario
- ❌ Ignorar errores silenciosamente
- ❌ Usar mensajes genéricos como "Error"
- ❌ Hacer que toda la app crashee por un error local
- ❌ Retry infinitamente sin condiciones
- ❌ Bloquear la UI indefinidamente

---

**🛡️ Con este sistema de manejo de errores robusto, tu aplicación será resiliente y proporcionará una excelente experiencia de usuario incluso cuando las cosas van mal.**
