# API de Pagos a Proveedores

## Descripción General
El módulo de Pagos gestiona los pagos realizados a proveedores asociados con contenedores y operaciones de la empresa. Permite el registro, seguimiento y control de estados de pagos.

## Base URL
```
/pagos
```

## Autenticación
Todos los endpoints requieren autenticación JWT Bearer Token.

## Endpoints

### 1. Listar Pagos
**GET** `/pagos`

Lista todos los pagos con paginación y filtros opcionales.

#### Parámetros de Consulta
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `page` | Integer | No | Número de página (default: 0) |
| `size` | Integer | No | Tamaño de página (default: 20, max: 100) |
| `desde` | DateTime | No | Fecha desde (ISO format) |
| `hasta` | DateTime | No | Fecha hasta (ISO format) |
| `proveedorId` | Long | No | ID del proveedor |
| `contenedorId` | Long | No | ID del contenedor |
| `estado` | Enum | No | Estado del pago (PENDIENTE, PAGADO) |
| `q` | String | No | Búsqueda de texto libre |

#### Respuesta
```json
{
  "content": [
    {
      "id": 1,
      "proveedorId": 123,
      "fecha": "2025-01-15T10:30:00",
      "monto": 5000.00,
      "moneda": "USD",
      "estado": "PAGADO",
      "referencia": "PAGO-001",
      "contenedorId": 456,
      "createdById": 1,
      "createdAt": "2025-01-15T10:30:00",
      "updatedAt": "2025-01-15T10:30:00"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1
}
```

### 2. Crear Pago
**POST** `/pagos`

Crea un nuevo pago a proveedor.

#### Body (JSON)
```json
{
  "proveedorId": 123,
  "fecha": "2025-01-15T10:30:00",
  "monto": 5000.00,
  "moneda": "USD",
  "estado": "PENDIENTE",
  "referencia": "PAGO-001",
  "contenedorCodigo": "CONT-123"
}
```

#### Validaciones
- `proveedorId`: Requerido, debe existir
- `fecha`: Requerida, formato ISO DateTime
- `monto`: Requerido, mayor a 0, máximo 2 decimales
- `moneda`: Requerida, solo "PEN" o "USD"
- `estado`: Requerido, PENDIENTE o PAGADO
- `referencia`: Opcional, máximo 128 caracteres
- `contenedorCodigo`: Opcional, máximo 64 caracteres

#### Respuesta
Retorna el pago creado con status 201.

### 3. Actualizar Pago
**PUT** `/pagos/{id}`

Actualiza un pago existente.

#### Parámetros de Ruta
- `id`: ID del pago a actualizar

#### Body (JSON)
```json
{
  "fecha": "2025-01-15T10:30:00",
  "monto": 5500.00,
  "moneda": "USD",
  "estado": "PAGADO",
  "referencia": "PAGO-001-UPD",
  "contenedorCodigo": "CONT-123"
}
```

#### Respuesta
Retorna el pago actualizado.

### 4. Eliminar Pago
**DELETE** `/pagos/{id}`

Elimina un pago (soft delete).

#### Parámetros de Ruta
- `id`: ID del pago a eliminar

#### Respuesta
Status 204 (No Content).

### 5. Estadísticas de Pagos
**GET** `/pagos/estadisticas`

Obtiene estadísticas optimizadas de pagos para dashboards.

#### Parámetros de Consulta
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `desde` | DateTime | No | Fecha desde |
| `hasta` | DateTime | No | Fecha hasta |
| `proveedorId` | Long | No | ID del proveedor |
| `contenedorId` | Long | No | ID del contenedor |
| `moneda` | String | No | Moneda (USD, PEN) |

#### Respuesta
```json
{
  "porEstado": {
    "PENDIENTE": {
      "cantidad": 15,
      "monto": 25000.00
    },
    "PAGADO": {
      "cantidad": 50,
      "monto": 150000.00
    }
  },
  "totalPorProveedor": [
    {
      "proveedorId": 123,
      "cantidad": 10,
      "monto": 45000.00
    }
  ],
  "tendencias": {
    "periodo": "MENSUAL",
    "datos": [
      {
        "fecha": "2025-01",
        "cantidad": 25,
        "monto": 75000.00
      }
    ]
  }
}
```

### 6. Contadores por Estado
**GET** `/pagos/estados-contadores`

Endpoint ligero para obtener contadores de pagos por estado (para widgets).

#### Parámetros de Consulta
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `desde` | DateTime | No | Fecha desde |
| `hasta` | DateTime | No | Fecha hasta |
| `proveedorId` | Long | No | ID del proveedor |

#### Respuesta
```json
{
  "PENDIENTE": {
    "cantidad": 15,
    "monto": 25000.00
  },
  "PAGADO": {
    "cantidad": 50,
    "monto": 150000.00
  }
}
```

## Reglas de Negocio

### Estados de Pago
1. **PENDIENTE**: Pago registrado pero no ejecutado
2. **PAGADO**: Pago completado y confirmado

### Validaciones Especiales
- Los montos deben ser positivos y con máximo 2 decimales
- Solo se permiten monedas PEN y USD
- La referencia es opcional pero recomendada para trazabilidad
- Un pago puede estar asociado a un contenedor específico

### Permisos
- **Lectura**: Todos los usuarios autenticados
- **Creación/Modificación/Eliminación**: Requiere permisos de administrador o contabilidad

### Consideraciones para Frontend
1. **Filtros de Fecha**: Usar componentes de rango de fechas para mejor UX
2. **Estados Visuales**: Implementar códigos de color para estados (rojo=PENDIENTE, verde=PAGADO)
3. **Monedas**: Mostrar formato apropiado según la moneda (S/. para PEN, $ para USD)
4. **Búsqueda**: Implementar búsqueda en tiempo real por referencia o proveedor
5. **Estadísticas**: Usar los endpoints optimizados para dashboards en lugar de calcular en frontend
6. **Validación**: Validar montos y fechas en tiempo real antes del envío

### Códigos de Error Comunes
- **400**: Datos de entrada inválidos (monto negativo, moneda incorrecta)
- **404**: Pago no encontrado
- **409**: Conflicto (ej: proveedor no existe)
- **422**: Error de validación de negocio
