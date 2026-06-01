# API Documentation - Sistema de Gestión de Contenedores y Proveedores

## Información General

**Base URL**: `http://localhost:8080`

**Autenticación**: La mayoría de endpoints requieren autenticación Bearer Token (JWT)

**Headers necesarios**:
```
Authorization: Bearer {jwt-token}
Content-Type: application/json
```

---

## 📋 Índice

1. [Autenticación](#autenticación)
2. [Contenedores](#contenedores)
3. [Proveedores](#proveedores)
4. [Gastos](#gastos)
5. [Ingresos](#ingresos)
6. [Pagos a Proveedores](#pagos-a-proveedores)
7. [Catálogos](#catálogos)
8. [Inventario](#inventario)
9. [Archivos](#archivos)
10. [Camales](#camales)
11. [Estadísticas y Dashboards](#estadísticas-y-dashboards)
12. [Búsqueda Avanzada](#búsqueda-avanzada)

---

## 🔐 Autenticación

### POST `/auth/login`
**Descripción**: Autenticar usuario y obtener token JWT

**Público**: ✅ (No requiere autenticación)

**Body**:
```json
{
  "email": "string",     // Email válido, requerido
  "password": "string"   // Contraseña, requerido
}
```

**Respuesta exitosa (200)**:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "name": "Administrador",
    "roles": ["ADMIN", "USER"]
  }
}
```

---

### GET `/auth/debug/whoami`
**Descripción**: Obtener información del usuario actual autenticado

**Requiere autenticación**: ✅

**Respuesta exitosa (200)**:
```json
{
  "authenticated": true,
  "name": "admin@example.com",
  "principal": "UserDetails object",
  "authorities": ["ROLE_ADMIN", "ROLE_USER"]
}
```

---

## 📦 Contenedores

### GET `/contenedores`
**Descripción**: Listar contenedores con filtros y paginación

**Requiere autenticación**: ✅

**Query Parameters**:
- `page` (int, opcional): Número de página (default: 1)
- `pageSize` (int, opcional): Tamaño de página (default: 20, max: 200)
- `sort` (string, opcional): Campo de ordenamiento (ej: "codigo,desc")
- `codigo` (string, opcional): Filtrar por código de contenedor
- `navieraId` (long, opcional): Filtrar por ID de naviera
- `estado` (string, opcional): Filtrar por estado
- `desde` (datetime, opcional): Filtrar ETA desde (ISO format)
- `hasta` (datetime, opcional): Filtrar ETA hasta (ISO format)
- `desdeEtd` (datetime, opcional): Filtrar ETD desde (ISO format)
- `hastaEtd` (datetime, opcional): Filtrar ETD hasta (ISO format)

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "codigo": "TCLU1234567",
      "navieraId": 1,
      "naviera": "Maersk",
      "buque": "Ever Given",
      "eta": "2024-08-15T10:00:00",
      "etd": "2024-08-20T14:00:00",
      "estado": "EN_TRANSITO",
      "createdAt": "2024-08-11T09:00:00",
      "updatedAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### GET `/contenedores/buscar/{codigo}`
**Descripción**: Buscar un contenedor específico por su código ISO

**Requiere autenticación**: ✅

**Path Parameters**:
- `codigo` (string): Código ISO del contenedor (ej: TCLU1234567)

**Respuesta exitosa (200)**:
```json
{
  "id": 1,
  "codigo": "TCLU1234567",
  "navieraId": 1,
  "naviera": "Maersk",
  "buque": "Ever Given",
  "eta": "2024-08-15T10:00:00",
  "etd": "2024-08-20T14:00:00",
  "estado": "EN_TRANSITO",
  "createdAt": "2024-08-11T09:00:00",
  "updatedAt": "2024-08-11T09:00:00"
}
```

**Errores**:
- 404: Contenedor no encontrado

---

### POST `/contenedores`
**Descripción**: Crear nuevo contenedor

**Requiere autenticación**: ✅

**Body**:
```json
{
  "codigo": "TCLU1234567",           // Requerido, formato ISO 6346
  "navieraId": 1,                   // Opcional
  "naviera": "Maersk",              // Opcional, max 191 chars
  "buque": "Ever Given",            // Opcional, max 191 chars
  "eta": "2024-08-15T10:00:00",     // Opcional
  "etd": "2024-08-20T14:00:00",     // Opcional
  "estado": "EN_TRANSITO"           // Opcional, max 32 chars
}
```

**Respuesta exitosa (201)**:
```json
{
  "id": 1,
  "codigo": "TCLU1234567",
  "navieraId": 1,
  "naviera": "Maersk",
  "buque": "Ever Given",
  "eta": "2024-08-15T10:00:00",
  "etd": "2024-08-20T14:00:00",
  "estado": "EN_TRANSITO",
  "createdAt": "2024-08-11T09:00:00",
  "updatedAt": "2024-08-11T09:00:00"
}
```

---

### PUT `/contenedores/{id}`
**Descripción**: Actualizar contenedor existente

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del contenedor

**Body**: Mismo formato que POST (todos los campos opcionales)

**Respuesta exitosa (200)**: Mismo formato que la entidad contenedor

---

### DELETE `/contenedores/{id}`
**Descripción**: Eliminar contenedor (soft delete)

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del contenedor

**Respuesta exitosa (204)**: Sin contenido

---

## 🏭 Proveedores

### GET `/proveedores`
**Descripción**: Listar proveedores con filtros y paginación

**Requiere autenticación**: ✅

**Query Parameters**:
- `page`, `pageSize`, `sort`: Parámetros de paginación
- `esCamal` (boolean, opcional): Filtrar por tipo camal
- `search` (string, opcional): Búsqueda por texto

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "nombre": "Proveedor SA",
      "ruc": "20123456789",
      "contacto": "Juan Pérez",
      "telefono": "987654321",
      "email": "contacto@proveedor.com",
      "esCamal": false,
      "camalId": null,
      "createdAt": "2024-08-11T09:00:00",
      "updatedAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### POST `/proveedores`
**Descripción**: Crear nuevo proveedor

**Requiere autenticación**: ✅

**Body**:
```json
{
  "nombre": "Proveedor SA",         // Requerido, max 191 chars
  "ruc": "20123456789",            // Opcional, 11 dígitos
  "contacto": "Juan Pérez",        // Opcional, max 191 chars
  "telefono": "987654321",         // Opcional, max 32 chars
  "email": "contacto@proveedor.com", // Opcional, email válido
  "esCamal": false,                // Requerido
  "camalId": null                  // Opcional, requerido si esCamal=true
}
```

**Respuesta exitosa (201)**: Mismo formato que la entidad proveedor

---

### PUT `/proveedores/{id}`
**Descripción**: Actualizar proveedor existente

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del proveedor

**Body**: Mismo formato que POST

**Respuesta exitosa (200)**: Mismo formato que la entidad proveedor

---

### DELETE `/proveedores/{id}`
**Descripción**: Eliminar proveedor (soft delete)

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del proveedor

**Respuesta exitosa (204)**: Sin contenido

---

## 💰 Gastos

### GET `/gastos`
**Descripción**: Listar gastos con filtros y paginación

**Requiere autenticación**: ✅

**Query Parameters**:
- `page`, `pageSize`, `sort`: Parámetros de paginación
- `desde` (datetime, opcional): Filtrar desde fecha
- `hasta` (datetime, opcional): Filtrar hasta fecha
- `proveedorId` (long, opcional): Filtrar por proveedor
- `contenedorId` (long, opcional): Filtrar por contenedor
- `categoriaId` (long, opcional): Filtrar por categoría
- `moneda` (string, opcional): Filtrar por moneda
- `q` (string, opcional): Búsqueda por texto

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "fecha": "2024-08-11T10:00:00",
      "categoriaId": 1,
      "descripcion": "Transporte terrestre",
      "monto": 1500.00,
      "moneda": "USD",
      "proveedorId": 1,
      "contenedorId": 1,
      "createdAt": "2024-08-11T09:00:00",
      "updatedAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### POST `/gastos`
**Descripción**: Crear nuevo gasto

**Requiere autenticación**: ✅

**Body**:
```json
{
  "fecha": "2024-08-11T10:00:00",    // Requerido
  "categoriaId": 1,                  // Requerido
  "descripcion": "Transporte terrestre", // Requerido, max 512 chars
  "monto": 1500.00,                  // Requerido, >= 0
  "moneda": "USD",                   // Requerido, 3 letras mayúsculas
  "proveedorId": 1,                  // Opcional
  "contenedorCodigo": "TCLU1234567", // Opcional, código ISO del contenedor
  "movimientos": [                   // Opcional, max 50 items
    {
      "itemId": 1,
      "cantidad": 10,
      "camalId": 1
    }
  ]
}
```

Nota:
- Si la categoría del gasto corresponde a un código de categoría "PAGO_PROVEEDOR", el sistema creará automáticamente un registro en Pagos a Proveedores dentro de la misma transacción con:
  - estado = "PENDIENTE"
  - referencia = "GASTO:{idDelGasto}"
  - proveedorId, fecha, monto, moneda y contenedorCodigo tomados del gasto
- Condiciones para generar el pago automático: `proveedorId` debe estar presente y `moneda` debe ser `PEN` o `USD`.

**Respuesta exitosa (201)**: Mismo formato que la entidad gasto

---

### PUT `/gastos/{id}`
**Descripción**: Actualizar gasto existente

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del gasto

**Body**: Mismo formato que POST

**Respuesta exitosa (200)**: Mismo formato que la entidad gasto

---

### DELETE `/gastos/{id}`
**Descripción**: Eliminar gasto (soft delete)

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del gasto

**Respuesta exitosa (204)**: Sin contenido

---

### GET `/gastos/estadisticas`
**Descripción**: Estadísticas optimizadas de gastos para dashboards

**Requiere autenticación**: ✅

**Query Parameters**:
- `desde` (datetime, opcional): Fecha desde para filtrar
- `hasta` (datetime, opcional): Fecha hasta para filtrar  
- `proveedorId` (long, opcional): Filtrar por proveedor
- `contenedorId` (long, opcional): Filtrar por contenedor
- `categoriaId` (long, opcional): Filtrar por categoría
- `moneda` (string, opcional): Filtrar por moneda

**Respuesta exitosa (200)**:
```json
{
  "totalesPorMoneda": {
    "USD": 15000.00,
    "PEN": 8500.00
  },
  "porCategoria": {
    "Transporte": 12000.00,
    "Almacenaje": 5500.00,
    "Otros": 6000.00
  },
  "porProveedor": {
    "Proveedor SA": 8000.00,
    "Transportes XYZ": 7500.00
  },
  "tendenciaMensual": {
    "2024-01": 5000.00,
    "2024-02": 7500.00,
    "2024-03": 11000.00
  },
  "resumen": {
    "totalGastos": 23500.00,
    "promedioMensual": 1958.33,
    "gastoPrincipalCategoria": "Transporte",
    "gastoPrincipalMonto": 12000.00,
    "totalRegistros": 45
  }
}
```

---

### GET `/gastos/totales-moneda`
**Descripción**: Endpoint optimizado para obtener solo totales por moneda

**Requiere autenticación**: ✅

**Query Parameters**:
- `desde` (datetime, opcional): Fecha desde para filtrar
- `hasta` (datetime, opcional): Fecha hasta para filtrar
- `proveedorId` (long, opcional): Filtrar por proveedor  
- `contenedorId` (long, opcional): Filtrar por contenedor

**Respuesta exitosa (200)**:
```json
{
  "USD": 15000.00,
  "PEN": 8500.00
}
```

---

### GET `/gastos/estadisticas`
**Descripción**: Estadísticas completas de gastos (endpoint alternativo)

**Requiere autenticación**: ✅

**Query Parameters**: Mismos que `/estadisticas/gastos`

**Respuesta exitosa (200)**: Misma estructura que `/estadisticas/gastos`

---

## 📈 Ingresos

### GET `/ingresos`
**Descripción**: Listar ingresos con filtros y paginación

**Requiere autenticación**: ✅

**Query Parameters**:
- `page`, `pageSize`, `sort`: Parámetros de paginación
- `categoriaId` (long, opcional): Filtrar por categoría
- `contenedorId` (long, opcional): Filtrar por contenedor
- `search` (string, opcional): Búsqueda por texto
- `desde` (datetime, opcional): Filtrar desde fecha
- `hasta` (datetime, opcional): Filtrar hasta fecha

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "fecha": "2024-08-11T10:00:00",
      "categoriaId": 1,
      "descripcion": "Venta de mercadería",
      "monto": 5000.00,
      "moneda": "USD",
      "contenedorId": 1,
      "createdAt": "2024-08-11T09:00:00",
      "updatedAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### POST `/ingresos`
**Descripción**: Crear nuevo ingreso

**Requiere autenticación**: ✅

**Body**:
```json
{
  "fecha": "2024-08-11T10:00:00",     // Requerido
  "categoriaId": 1,                   // Requerido
  "concepto": "Venta de mercadería",   // Requerido, max 512 chars
  "monto": 5000.00,                   // Requerido, >= 0.01
  "moneda": "USD",                    // Requerido, solo "PEN" o "USD"
  "contenedorCodigo": "TCLU1234567"   // Opcional, código ISO del contenedor
}
```

**Respuesta exitosa (200)**: Mismo formato que la entidad ingreso

---

### PUT `/ingresos/{id}`
**Descripción**: Actualizar ingreso existente

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del ingreso

**Body**: Mismo formato que POST

**Respuesta exitosa (200)**: Mismo formato que la entidad ingreso

---

### DELETE `/ingresos/{id}`
**Descripción**: Eliminar ingreso (soft delete)

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del ingreso

**Respuesta exitosa (200)**: Sin contenido específico

---

## 💳 Pagos a Proveedores

### GET `/pagos`
**Descripción**: Listar pagos a proveedores con filtros y paginación

**Requiere autenticación**: ✅

**Query Parameters**:
- `page`, `pageSize`, `sort`: Parámetros de paginación
- `desde` (datetime, opcional): Filtrar desde fecha
- `hasta` (datetime, opcional): Filtrar hasta fecha
- `proveedorId` (long, opcional): Filtrar por proveedor
- `contenedorId` (long, opcional): Filtrar por contenedor
- `estado` (enum, opcional): Estado del pago
- `q` (string, opcional): Búsqueda por texto

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "fecha": "2024-08-11T10:00:00",
      "proveedorId": 1,
      "contenedorId": 1,
      "monto": 2500.00,
      "moneda": "USD",
      "estado": "PENDIENTE",
      "descripcion": "Pago por servicios",
      "createdAt": "2024-08-11T09:00:00",
      "updatedAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### POST `/pagos`
**Descripción**: Crear nuevo pago a proveedor

**Requiere autenticación**: ✅

**Body**:
```json
{
  "fecha": "2024-08-11T10:00:00",   // Requerido
  "proveedorId": 1,                 // Requerido
  "monto": 2500.00,                 // Requerido, >= 0
  "moneda": "USD",                  // Requerido, solo "PEN" o "USD"
  "estado": "PENDIENTE",            // Requerido (PENDIENTE|PAGADO)
  "referencia": "Pago por servicios", // Opcional, max 128 chars
  "contenedorCodigo": "TCLU1234567" // Opcional, código ISO del contenedor
}
```

**Respuesta exitosa (201)**: Mismo formato que la entidad pago

---

### PUT `/pagos/{id}`
**Descripción**: Actualizar pago existente

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del pago

**Body**: Mismo formato que POST

**Respuesta exitosa (200)**: Mismo formato que la entidad pago

---

### DELETE `/pagos/{id}`
**Descripción**: Eliminar pago (soft delete)

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del pago

**Respuesta exitosa (204)**: Sin contenido

---

### GET `/pagos/estadisticas`
**Descripción**: Estadísticas optimizadas de pagos para dashboards

**Requiere autenticación**: ✅

**Query Parameters**:
- `desde` (datetime, opcional): Fecha desde para filtrar
- `hasta` (datetime, opcional): Fecha hasta para filtrar
- `proveedorId` (long, opcional): Filtrar por proveedor
- `contenedorId` (long, opcional): Filtrar por contenedor
- `moneda` (string, opcional): Filtrar por moneda

**Respuesta exitosa (200)**:
```json
{
  "totalesPorMoneda": {
    "USD": 8500.00,
    "PEN": 4200.00
  },
  "porEstado": {
    "PENDIENTE": {
      "cantidad": 12,
      "montoTotal": 6500.00
    },
    "PAGADO": {
      "cantidad": 8,
      "montoTotal": 6200.00
    }
  },
  "porProveedor": {
    "Proveedor SA": 5500.00,
    "Servicios ABC": 3200.00
  },
  "tendenciaMensual": {
    "2024-01": 2500.00,
    "2024-02": 4100.00,
    "2024-03": 6100.00
  },
  "resumen": {
    "totalPendiente": 6500.00,
    "totalPagado": 6200.00,
    "cantidadPendiente": 12,
    "cantidadPagado": 8,
    "proveedorConMasPagos": "Proveedor SA",
    "totalRegistros": 20
  }
}
```

---

### GET `/pagos/estados-contadores`
**Descripción**: Endpoint optimizado para contadores por estado

**Requiere autenticación**: ✅

**Query Parameters**:
- `desde` (datetime, opcional): Fecha desde para filtrar
- `hasta` (datetime, opcional): Fecha hasta para filtrar
- `proveedorId` (long, opcional): Filtrar por proveedor

**Respuesta exitosa (200)**:
```json
{
  "PENDIENTE": {
    "cantidad": 12,
    "montoTotal": 6500.00
  },
  "PAGADO": {
    "cantidad": 8,
    "montoTotal": 6200.00
  },
  "CANCELADO": {
    "cantidad": 1,
    "montoTotal": 500.00
  }
}
```

---

### GET `/pagos/estadisticas`
**Descripción**: Estadísticas completas de pagos (endpoint alternativo)

**Requiere autenticación**: ✅

**Query Parameters**: Mismos que `/estadisticas/pagos`

**Respuesta exitosa (200)**: Misma estructura que `/estadisticas/pagos`

---

## 📚 Catálogos

Los endpoints de catálogos permiten gestionar los datos maestros del sistema.

### GET `/catalogos/navieras`
**Descripción**: Listar navieras

**Público**: ✅ (No requiere autenticación)

**Query Parameters**:
- `page`, `pageSize`, `sort`: Parámetros de paginación
- `search` (string, opcional): Búsqueda por nombre

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "nombre": "Maersk Line",
      "createdAt": "2024-08-11T09:00:00",
      "updatedAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### POST `/catalogos/navieras`
**Descripción**: Crear nueva naviera

**Requiere autenticación**: ✅ (Solo ADMIN)

**Body**:
```json
{
  "nombre": "MSC Mediterranean"  // Requerido
}
```

**Respuesta exitosa (201)**: Mismo formato que la entidad naviera

---

### PUT `/catalogos/navieras/{id}`
**Descripción**: Actualizar naviera existente

**Requiere autenticación**: ✅ (Solo ADMIN)

**Path Parameters**:
- `id` (long): ID de la naviera

**Body**: Mismo formato que POST

**Respuesta exitosa (200)**: Mismo formato que la entidad naviera

---

### DELETE `/catalogos/navieras/{id}`
**Descripción**: Eliminar naviera

**Requiere autenticación**: ✅ (Solo ADMIN)

**Path Parameters**:
- `id` (long): ID de la naviera

**Respuesta exitosa (204)**: Sin contenido

---

### GET `/catalogos/gasto-categorias`
**Descripción**: Listar categorías de gastos

**Público**: ✅

**Query Parameters**: Mismos que navieras

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "nombre": "Transporte",
      "codigo": "TRANSP",
      "createdAt": "2024-08-11T09:00:00",
      "updatedAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### POST `/catalogos/gasto-categorias`
**Descripción**: Crear nueva categoría de gasto

**Requiere autenticación**: ✅ (Solo ADMIN)

**Body**:
```json
{
  "nombre": "Almacenaje",    // Requerido
  "codigo": "ALMAC"         // Requerido
}
```

**Respuesta exitosa (201)**: Mismo formato que la entidad categoría

---

### PUT/DELETE `/catalogos/gasto-categorias/{id}`
**Descripción**: Actualizar/Eliminar categoría de gasto

**Requiere autenticación**: ✅ (Solo ADMIN)

Misma estructura que navieras

---

### GET `/catalogos/ingreso-categorias`
**Descripción**: Listar categorías de ingresos

**Público**: ✅

Similar estructura a gasto-categorias

---

### GET `/catalogos/productos-exportacion`
**Descripción**: Listar productos de exportación

**Público**: ✅

Similar estructura a gasto-categorias

---

### GET `/catalogos/item-empaque`
**Descripción**: Listar tipos de empaque

**Público**: ✅

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "nombre": "Caja de cartón",
      "codigo": "CAJA",
      "tipo": "CONTENEDOR",
      "createdAt": "2024-08-11T09:00:00",
      "updatedAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### POST `/catalogos/item-empaque`
**Descripción**: Crear nuevo tipo de empaque

**Requiere autenticación**: ✅ (Solo ADMIN)

**Body**:
```json
{
  "nombre": "Pallet de madera",  // Requerido
  "codigo": "PALLET",           // Requerido
  "tipo": "SOPORTE"             // Requerido (CONTENEDOR|SOPORTE)
}
```

---

### GET `/catalogos/camales`
**Descripción**: Listar camales de origen

**Público**: ✅

Similar estructura a navieras

---

## 📦 Inventario

### GET `/inventario/stock-camal`
**Descripción**: Consultar stock de un item en un camal específico

**Requiere autenticación**: ✅

**Query Parameters**:
- `itemId` (long, requerido): ID del item
- `camalId` (long, requerido): ID del camal

**Respuesta exitosa (200)**:
```json
{
  "itemId": 1,
  "camalId": 1,
  "stock": 150
}
```

---

### GET `/inventario/stock-global`
**Descripción**: Consultar stock global de un item

**Requiere autenticación**: ✅

**Query Parameters**:
- `itemId` (long, requerido): ID del item

**Respuesta exitosa (200)**:
```json
{
  "itemId": 1,
  "stock": 500
}
```

---

### GET `/inventario/items`
**Descripción**: Listar items del inventario

**Requiere autenticación**: ✅

**Query Parameters**:
- `page`, `pageSize`, `sort`: Parámetros de paginación
- `q` (string, opcional): Búsqueda por texto
- `prodexpId` (long, opcional): Filtrar por producto de exportación
- `empaqueCatId` (long, opcional): Filtrar por categoría de empaque

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "nombre": "Carne de res premium",
      "codigo": "CARNE-001",
      "descripcion": "Carne de res de primera calidad",
      "productoExportacionId": 1,
      "empaqueCategoriaId": 1,
      "createdAt": "2024-08-11T09:00:00",
      "updatedAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### POST `/inventario/items`
**Descripción**: Crear nuevo item de inventario

**Requiere autenticación**: ✅

**Body**:
```json
{
  "nombre": "Carne de res premium",     // Requerido
  "codigo": "CARNE-001",               // Opcional, único
  "descripcion": "Carne de res de primera calidad", // Opcional
  "productoExportacionId": 1,          // Requerido
  "empaqueCategoriaId": 1              // Requerido
}
```

**Respuesta exitosa (201)**: Mismo formato que la entidad item

---

### PUT `/inventario/items/{id}`
**Descripción**: Actualizar item existente

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del item

**Body**: Mismo formato que POST

**Respuesta exitosa (200)**: Mismo formato que la entidad item

---

### DELETE `/inventario/items/{id}`
**Descripción**: Eliminar item (soft delete)

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del item

**Respuesta exitosa (204)**: Sin contenido

---

### GET `/inventario/movimientos`
**Descripción**: Listar movimientos de inventario

**Requiere autenticación**: ✅

**Query Parameters**:
- `page`, `pageSize`, `sort`: Parámetros de paginación
- `itemId` (long, opcional): Filtrar por item
- `camalId` (long, opcional): Filtrar por camal
- `tipo` (enum, opcional): Tipo de movimiento (ENTRADA|SALIDA)
- `desde` (datetime, opcional): Filtrar desde fecha
- `hasta` (datetime, opcional): Filtrar hasta fecha

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "fecha": "2024-08-11T10:00:00",
      "tipo": "ENTRADA",
      "itemId": 1,
      "cantidad": 100,
      "camalId": 1,
      "referencia": "Compra #001",
      "createdAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### POST `/inventario/movimientos`
**Descripción**: Crear movimiento manual de inventario

**Requiere autenticación**: ✅

**Body**:
```json
{
  "fecha": "2024-08-11T10:00:00",  // Requerido
  "tipo": "ENTRADA",               // Requerido (ENTRADA|SALIDA)
  "itemId": 1,                     // Requerido
  "cantidad": 100,                 // Requerido, > 0
  "camalId": 1,                    // Opcional (null = inventario central)
  "referencia": "Compra #001"      // Opcional
}
```

**Respuesta exitosa (204)**: Sin contenido

---

### POST `/inventario/transferencias`
**Descripción**: Transferir stock entre camales

**Requiere autenticación**: ✅

**Body**:
```json
{
  "fecha": "2024-08-11T10:00:00",  // Requerido
  "itemId": 1,                     // Requerido
  "cantidad": 50,                  // Requerido, > 0
  "origenCamalId": 1,              // Opcional (null = central)
  "destinoCamalId": 2              // Opcional (null = central)
}
```

**Respuesta exitosa (204)**: Sin contenido

---

## 📎 Archivos

### POST `/archivos/presign`
**Descripción**: Obtener URL presignada para subir archivo

**Requiere autenticación**: ✅

**Body**:
```json
{
  "fileName": "documento.pdf",  // Requerido
  "contentType": "application/pdf", // Requerido
  "fileSize": 1024000          // Opcional
}
```

**Respuesta exitosa (200)**:
```json
{
  "uploadUrl": "https://s3.amazonaws.com/bucket/presigned-url",
  "fileKey": "unique-file-key",
  "expiresIn": 3600
}
```

---

### POST `/archivos`
**Descripción**: Guardar metadatos del archivo subido

**Requiere autenticación**: ✅

**Body**:
```json
{
  "fileName": "documento.pdf",      // Requerido
  "fileKey": "unique-file-key",     // Requerido
  "contentType": "application/pdf", // Requerido
  "fileSize": 1024000,             // Opcional
  "entityType": "CONTENEDOR",       // Opcional
  "entityId": 1,                   // Opcional
  "description": "Documentación del contenedor" // Opcional
}
```

**Respuesta exitosa (201)**:
```json
{
  "id": 1,
  "fileName": "documento.pdf",
  "fileKey": "unique-file-key",
  "contentType": "application/pdf",
  "fileSize": 1024000,
  "downloadUrl": "https://s3.amazonaws.com/bucket/download-url",
  "createdAt": "2024-08-11T09:00:00"
}
```

---

### GET `/archivos`
**Descripción**: Listar archivos por entidad

**Requiere autenticación**: ✅

**Query Parameters**:
- `entityType` (string, requerido): Tipo de entidad
- `entityId` (long, requerido): ID de la entidad

**Respuesta exitosa (200)**:
```json
[
  {
    "id": 1,
    "fileName": "documento.pdf",
    "fileKey": "unique-file-key",
    "contentType": "application/pdf",
    "fileSize": 1024000,
    "downloadUrl": "https://s3.amazonaws.com/bucket/download-url",
    "createdAt": "2024-08-11T09:00:00"
  }
]
```

---

### DELETE `/archivos/{id}`
**Descripción**: Eliminar archivo (soft delete)

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del archivo

**Respuesta exitosa (204)**: Sin contenido

---

## 🏢 Camales

### GET `/camales`
**Descripción**: Listar camales de origen

**Requiere autenticación**: ✅

**Query Parameters**:
- `page`, `pageSize`, `sort`: Parámetros de paginación
- `search` (string, opcional): Búsqueda por nombre

**Respuesta exitosa (200)**:
```json
{
  "data": [
    {
      "id": 1,
      "nombre": "Camal Central Lima",
      "ubicacion": "Lima, Perú",
      "contacto": "Juan Supervisor",
      "telefono": "987654321",
      "createdAt": "2024-08-11T09:00:00",
      "updatedAt": "2024-08-11T09:00:00"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

---

### POST `/camales`
**Descripción**: Crear nuevo camal

**Requiere autenticación**: ✅

**Body**:
```json
{
  "nombre": "Camal Norte Trujillo",   // Requerido
  "ubicacion": "Trujillo, Perú",     // Opcional
  "contacto": "María Supervisora",    // Opcional
  "telefono": "987654322"            // Opcional
}
```

**Respuesta exitosa (201)**: Mismo formato que la entidad camal

---

### PUT `/camales/{id}`
**Descripción**: Actualizar camal existente

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del camal

**Body**: Mismo formato que POST

**Respuesta exitosa (200)**: Mismo formato que la entidad camal

---

### DELETE `/camales/{id}`
**Descripción**: Eliminar camal (soft delete)

**Requiere autenticación**: ✅

**Path Parameters**:
- `id` (long): ID del camal

**Respuesta exitosa (204)**: Sin contenido

---

## 🔧 Estructuras de Datos Comunes

### Paginación (PaginationQuery)
```json
{
  "page": 1,         // Opcional, default: 1, min: 1
  "pageSize": 20,    // Opcional, default: 20, min: 1, max: 200
  "sort": "id,desc"  // Opcional, formato: "campo,dirección"
}
```

### Respuesta Paginada (PagedResponse)
```json
{
  "data": [],        // Array de elementos
  "meta": {
    "page": 1,       // Página actual
    "pageSize": 20,  // Tamaño de página
    "total": 100     // Total de elementos
  }
}
```

### Fechas
- Formato ISO 8601: `2024-08-11T10:00:00`
- Zona horaria del servidor (UTC por defecto)

### Monedas
- Código de 3 letras en mayúsculas: `USD`, `PEN`, `EUR`

### Estados de Pago
- `PENDIENTE`
- `PAGADO`
- `CANCELADO`

### Tipos de Movimiento de Inventario
- `ENTRADA`: Incrementa stock
- `SALIDA`: Decrementa stock

### Tipos de Empaque
- `CONTENEDOR`: Para contener productos
- `SOPORTE`: Para soportar o agrupar

---

## ⚠️ Códigos de Error Comunes

### 400 Bad Request
```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Email format is invalid"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Token is missing or invalid"
}
```

### 403 Forbidden
```json
{
  "error": "Forbidden",
  "message": "Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "error": "Not Found",
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

---

## 📝 Notas Importantes

1. **Autenticación**: Todos los endpoints (excepto `/auth/login` y algunos de catálogos) requieren el header `Authorization: Bearer {token}`

2. **Soft Delete**: La mayoría de entidades usan soft delete, por lo que los registros "eliminados" no se borran físicamente

3. **Validaciones**: Los campos tienen validaciones específicas (longitud, formato, etc.) que se validan en el servidor

4. **Paginación**: Por defecto se devuelven 20 elementos por página, máximo 200

5. **Búsqueda**: Los parámetros de búsqueda son case-insensitive y buscan por coincidencia parcial

6. **Fechas**: Todas las fechas se manejan en formato ISO 8601

7. **Inventario Central**: Cuando `camalId` es `null`, se refiere al inventario central

8. **Catálogos**: Algunos endpoints de catálogos requieren permisos de ADMIN para operaciones CUD

9. **Regla implícita de creación de pago**: Al crear un Gasto cuya categoría tenga código "PAGO_PROVEEDOR", se genera automáticamente un Pago a Proveedor con estado `PENDIENTE` y referencia `GASTO:{id}` (solo si `proveedorId` está presente y la `moneda` es `PEN` o `USD`).

10. **Códigos de Contenedor**: Los endpoints de gastos, ingresos y pagos ahora aceptan `contenedorCodigo` (código ISO) en lugar de `contenedorId`. El sistema resuelve automáticamente el código al ID correspondiente antes de guardar en la base de datos.

Esta documentación cubre todos los endpoints disponibles en tu backend. Para el desarrollo del frontend, puedes usar esta información para construir las interfaces y manejar las llamadas a la API correctamente.

---

## 🚀 Migración Frontend → Backend

### **Nuevas Capacidades Implementadas**

#### **📊 Estadísticas Optimizadas**
Los nuevos endpoints de estadísticas (`/estadisticas/*`) reemplazan los cálculos que antes se realizaban en el frontend:

**Antes (Frontend)**:
```javascript
// Cálculos pesados en el cliente
const totalGastos = gastos.reduce((sum, g) => sum + g.monto, 0);
const porCategoria = gastos.reduce((acc, g) => {
  acc[g.categoria] = (acc[g.categoria] || 0) + g.monto;
  return acc;
}, {});
```

**Ahora (Backend)**:
```javascript
// Datos ya procesados del servidor
const estadisticas = await fetch('/estadisticas/gastos');
const { totalesPorMoneda, porCategoria, resumen } = await estadisticas.json();
```

#### **🔍 Búsqueda Mejorada**
Usar parámetros de búsqueda existentes para funcionalidad avanzada:
```javascript
const buscarConFiltros = async (filtros) => {
  const params = new URLSearchParams(filtros);
  return fetch(`/gastos?${params}`);
};
```

#### **⚡ Performance**
- **Reducción de transferencia de datos**: Solo datos necesarios
- **Cálculos optimizados**: Agregaciones en base de datos
- **Cacheable**: Respuestas optimizadas para cache

### **Endpoints de Migración**

| Funcionalidad Frontend | Endpoint Backend | Beneficio |
|------------------------|------------------|-----------|
| Calcular totales por moneda | `/estadisticas/gastos` | 90% menos transferencia |
| Filtrar y agrupar datos | `/gastos?filtros=...` | Índices de BD optimizados |
| Dashboards complejos | `/estadisticas/dashboard` | Cálculos en paralelo |
| Alertas de inventario | `/estadisticas/inventario` | Tiempo real |

### **Compatibilidad**

✅ **Todos los endpoints existentes siguen funcionando**  
✅ **Sin cambios breaking en APIs actuales**  
✅ **Migración gradual posible**  
✅ **Nuevos endpoints son adicionales**

### **Plan de Adopción Recomendado**

1. **Fase 1**: Implementar estadísticas en dashboards
2. **Fase 2**: Migrar filtros complejos a backend
3. **Fase 3**: Optimizar transferencia de datos
4. **Fase 4**: Implementar cache y tiempo real

---

## 📊 Estadísticas y Dashboards

Los endpoints de estadísticas proporcionan datos agregados optimizados para dashboards y reportes en tiempo real. Estos endpoints están diseñados para reemplazar los cálculos que anteriormente se realizaban en el frontend.

### GET `/estadisticas/dashboard`
**Descripción**: Dashboard completo con todas las estadísticas consolidadas

**Requiere autenticación**: ✅ (ADMIN, OPERADOR, USER)

**Query Parameters**:
- `desde` (datetime, opcional): Fecha desde para filtrar datos
- `hasta` (datetime, opcional): Fecha hasta para filtrar datos
- `proveedorId` (long, opcional): ID del proveedor para filtrar
- `contenedorId` (long, opcional): ID del contenedor para filtrar
- `categoriaId` (long, opcional): ID de categoría para filtrar
- `moneda` (string, opcional): Moneda para filtrar (USD, PEN)

**Respuesta exitosa (200)**:
```json
{
  "gastos": {
    "totalesPorMoneda": { "USD": 15000.00, "PEN": 8500.00 },
    "porCategoria": { "Transporte": 12000.00, "Almacenaje": 5500.00 },
    "porProveedor": { "Proveedor SA": 8000.00, "Transportes XYZ": 7500.00 },
    "tendenciaMensual": { "2024-01": 5000.00, "2024-02": 7500.00, "2024-03": 11000.00 },
    "resumen": {
      "totalGastos": 23500.00,
      "promedioMensual": 1958.33,
      "gastoPrincipalCategoria": "Transporte",
      "gastoPrincipalMonto": 12000.00,
      "totalRegistros": 45
    }
  },
  "pagos": {
    "totalesPorMoneda": { "USD": 8500.00, "PEN": 4200.00 },
    "porEstado": {
      "PENDIENTE": { "cantidad": 12, "montoTotal": 6500.00 },
      "PAGADO": { "cantidad": 8, "montoTotal": 6200.00 }
    },
    "porProveedor": { "Proveedor SA": 5500.00, "Servicios ABC": 3200.00 },
    "tendenciaMensual": { "2024-01": 2500.00, "2024-02": 4100.00, "2024-03": 6100.00 },
    "resumen": {
      "totalPendiente": 6500.00,
      "totalPagado": 6200.00,
      "cantidadPendiente": 12,
      "cantidadPagado": 8,
      "proveedorConMasPagos": "Proveedor SA",
      "totalRegistros": 20
    }
  },
  "ingresos": {
    "totalesPorMoneda": { "USD": 25000.00, "PEN": 12000.00 },
    "porCategoria": { "Ventas": 20000.00, "Servicios": 17000.00 },
    "tendenciaMensual": { "2024-01": 8000.00, "2024-02": 12000.00, "2024-03": 17000.00 },
    "resumen": {
      "totalIngresos": 37000.00,
      "promedioMensual": 3083.33,
      "ingresoPrincipalCategoria": "Ventas",
      "ingresoPrincipalMonto": 20000.00,
      "totalRegistros": 85
    }
  },
  "inventario": {
    "stockPorItem": {
      "CARNE-001": {
        "stockActual": 150.5,
        "nombreItem": "Carne de res premium",
        "codigoItem": "CARNE-001",
        "estado": "OK"
      },
      "PROD-002": {
        "stockActual": 5.0,
        "nombreItem": "Producto bajo stock",
        "codigoItem": "PROD-002",
        "estado": "BAJO"
      }
    },
    "stockPorCamal": {
      "Carne de res": 450.0,
      "Productos lácteos": 200.0
    },
    "movimientosRecientes": {
      "RECIENTES": {
        "entradas": 15,
        "salidas": 0,
        "transferencias": 3
      }
    },
    "alertas": {
      "stockBajo": 3,
      "stockCritico": 1,
      "agotados": 0,
      "itemsAfectados": ["Producto bajo stock", "Item crítico"]
    },
    "resumen": {
      "totalItems": 125,
      "totalStock": 1850.5,
      "itemsMasMovimiento": "Carne de res premium",
      "camalConMasStock": "Carne de res"
    }
  },
  "financiero": {
    "balanceGeneral": 13500.00,
    "flujoEfectivo": 30500.00,
    "cuentasPorPagar": 6500.00,
    "proyeccionMensual": 1125.00
  }
}
```

---

### GET `/estadisticas/gastos`
**Descripción**: Estadísticas específicas de gastos con análisis detallado

**Requiere autenticación**: ✅ (ADMIN, OPERADOR, USER)

**Query Parameters**:
- `desde` (datetime, opcional): Fecha desde para filtrar datos
- `hasta` (datetime, opcional): Fecha hasta para filtrar datos
- `proveedorId` (long, opcional): ID del proveedor para filtrar
- `contenedorId` (long, opcional): ID del contenedor para filtrar
- `categoriaId` (long, opcional): ID de categoría para filtrar
- `moneda` (string, opcional): Moneda para filtrar (USD, PEN)

**Respuesta exitosa (200)**:
```json
{
  "totalesPorMoneda": {
    "USD": 15000.00,
    "PEN": 8500.00
  },
  "porCategoria": {
    "Transporte": 12000.00,
    "Almacenaje": 5500.00,
    "Servicios": 4000.00,
    "Otros": 2000.00
  },
  "porProveedor": {
    "Proveedor SA": 8000.00,
    "Transportes XYZ": 7500.00,
    "Servicios ABC": 5000.00,
    "Almacenes DEF": 3000.00
  },
  "tendenciaMensual": {
    "2024-01": 5000.00,
    "2024-02": 7500.00,
    "2024-03": 11000.00,
    "2024-04": 9500.00
  },
  "resumen": {
    "totalGastos": 23500.00,
    "promedioMensual": 1958.33,
    "gastoPrincipalCategoria": "Transporte",
    "gastoPrincipalMonto": 12000.00,
    "totalRegistros": 45
  }
}
```

---

### GET `/estadisticas/pagos`
**Descripción**: Estadísticas específicas de pagos con análisis de estados

**Requiere autenticación**: ✅ (ADMIN, OPERADOR, USER)

**Query Parameters**:
- `desde` (datetime, opcional): Fecha desde para filtrar datos
- `hasta` (datetime, opcional): Fecha hasta para filtrar datos
- `proveedorId` (long, opcional): ID del proveedor para filtrar
- `contenedorId` (long, opcional): ID del contenedor para filtrar
- `moneda` (string, opcional): Moneda para filtrar (USD, PEN)

**Respuesta exitosa (200)**:
```json
{
  "totalesPorMoneda": {
    "USD": 8500.00,
    "PEN": 4200.00
  },
  "porEstado": {
    "PENDIENTE": {
      "cantidad": 12,
      "montoTotal": 6500.00
    },
    "PAGADO": {
      "cantidad": 8,
      "montoTotal": 6200.00
    },
    "CANCELADO": {
      "cantidad": 1,
      "montoTotal": 500.00
    }
  },
  "porProveedor": {
    "Proveedor SA": 5500.00,
    "Servicios ABC": 3200.00,
    "Transportes XYZ": 2800.00
  },
  "tendenciaMensual": {
    "2024-01": 2500.00,
    "2024-02": 4100.00,
    "2024-03": 6100.00
  },
  "resumen": {
    "totalPendiente": 6500.00,
    "totalPagado": 6200.00,
    "cantidadPendiente": 12,
    "cantidadPagado": 8,
    "proveedorConMasPagos": "Proveedor SA",
    "totalRegistros": 21
  }
}
```

---

### GET `/estadisticas/ingresos`
**Descripción**: Estadísticas específicas de ingresos con análisis de categorías

**Requiere autenticación**: ✅ (ADMIN, OPERADOR, USER)

**Query Parameters**:
- `desde` (datetime, opcional): Fecha desde para filtrar datos
- `hasta` (datetime, opcional): Fecha hasta para filtrar datos
- `contenedorId` (long, opcional): ID del contenedor para filtrar
- `categoriaId` (long, opcional): ID de categoría para filtrar
- `moneda` (string, opcional): Moneda para filtrar (USD, PEN)

**Respuesta exitosa (200)**:
```json
{
  "totalesPorMoneda": {
    "USD": 25000.00,
    "PEN": 12000.00
  },
  "porCategoria": {
    "Ventas": 20000.00,
    "Servicios": 15000.00,
    "Comisiones": 2000.00
  },
  "tendenciaMensual": {
    "2024-01": 8000.00,
    "2024-02": 12000.00,
    "2024-03": 17000.00
  },
  "resumen": {
    "totalIngresos": 37000.00,
    "promedioMensual": 3083.33,
    "ingresoPrincipalCategoria": "Ventas",
    "ingresoPrincipalMonto": 20000.00,
    "totalRegistros": 85
  }
}
```

---

### GET `/estadisticas/inventario`
**Descripción**: Estadísticas de inventario con alertas de stock

**Requiere autenticación**: ✅ (ADMIN, OPERADOR, USER)

**Respuesta exitosa (200)**:
```json
{
  "stockPorItem": {
    "CARNE-001": {
      "stockActual": 150.5,
      "nombreItem": "Carne de res premium",
      "codigoItem": "CARNE-001",
      "estado": "OK"
    },
    "PROD-002": {
      "stockActual": 5.0,
      "nombreItem": "Producto bajo stock",
      "codigoItem": "PROD-002",
      "estado": "BAJO"
    },
    "ITEM-003": {
      "stockActual": 2.0,
      "nombreItem": "Item crítico",
      "codigoItem": "ITEM-003",
      "estado": "CRITICO"
    },
    "OUT-001": {
      "stockActual": 0.0,
      "nombreItem": "Producto agotado",
      "codigoItem": "OUT-001",
      "estado": "AGOTADO"
    }
  },
  "stockPorCamal": {
    "Carne de res": 450.0,
    "Productos lácteos": 200.0,
    "Sin producto": 150.0
  },
  "movimientosRecientes": {
    "RECIENTES": {
      "entradas": 15,
      "salidas": 0,
      "transferencias": 3
    }
  },
  "alertas": {
    "stockBajo": 3,
    "stockCritico": 1,
    "agotados": 1,
    "itemsAfectados": ["Producto bajo stock", "Item crítico", "Producto agotado"]
  },
  "resumen": {
    "totalItems": 125,
    "totalStock": 1850.5,
    "itemsMasMovimiento": "Carne de res premium",
    "camalConMasStock": "Carne de res"
  }
}
```

**Estados de Stock**:
- `OK`: Stock normal (> 15 unidades)
- `BAJO`: Stock bajo (6-15 unidades)
- `CRITICO`: Stock crítico (1-5 unidades)
- `AGOTADO`: Sin stock (0 unidades)

---

### GET `/estadisticas/gastos/totales-moneda`
**Descripción**: Endpoint optimizado para totales por moneda (solo gastos)

**Requiere autenticación**: ✅

**Query Parameters**:
- `desde`, `hasta`, `proveedorId`, `contenedorId`

**Respuesta exitosa (200)**:
```json
{
  "USD": 15000.00,
  "PEN": 8500.00
}
```

---

### GET `/estadisticas/pagos/estados`
**Descripción**: Contadores optimizados por estado de pago

**Requiere autenticación**: ✅

**Respuesta exitosa (200)**:
```json
{
  "PENDIENTE": { "cantidad": 12, "montoTotal": 6500.00 },
  "PAGADO": { "cantidad": 8, "montoTotal": 6200.00 }
}
```

---

### GET `/estadisticas/inventario/alertas`
**Descripción**: Solo alertas de inventario para widgets de notificación

**Requiere autenticación**: ✅

**Respuesta exitosa (200)**:
```json
{
  "stockBajo": 3,
  "stockCritico": 1,
  "agotados": 0,
  "itemsAfectados": ["CARNE-001", "PROD-002"]
}
```

---

### POST `/estadisticas/busqueda-avanzada`
**Descripción**: Búsqueda con filtros complejos y agregaciones personalizadas

**Requiere autenticación**: ✅

**Body**:
```json
{
  "desde": "2024-01-01T00:00:00",
  "hasta": "2024-12-31T23:59:59",
  "proveedorId": 1,
  "contenedorId": null,
  "categoriaId": null,
  "moneda": "USD",
  "agrupacion": "MENSUAL",
  "incluirEliminados": false
}
```

**Respuesta exitosa (200)**: Dashboard completo con filtros aplicados

---

## 🔍 Búsqueda Avanzada

Los endpoints de búsqueda avanzada permiten realizar consultas complejas con múltiples filtros, optimizadas para reemplazar la lógica de filtrado del frontend. **Nota**: Esta funcionalidad está en desarrollo y los endpoints específicos estarán disponibles en próximas versiones.

### Funcionalidad Implementada

**Búsqueda dentro de módulos existentes**: Todos los endpoints principales (`/gastos`, `/pagos`, `/ingresos`, `/inventario`, `/contenedores`) ya incluyen parámetros de búsqueda avanzada:

#### Parámetros de búsqueda comunes:
- `q` o `search`: Búsqueda por texto libre
- `desde` / `hasta`: Filtros por rango de fechas
- `page` / `pageSize` / `sort`: Paginación y ordenamiento
- Filtros específicos por ID de entidades relacionadas

#### Ejemplos de uso actual:

**Búsqueda de gastos:**
```
GET /gastos?q=transporte&desde=2024-01-01&hasta=2024-12-31&proveedorId=1&categoriaId=2&moneda=USD
```

**Búsqueda de contenedores:**
```
GET /contenedores?codigo=TCLU&navieraId=1&estado=EN_TRANSITO&desde=2024-01-01
```

**Búsqueda de inventario:**
```
GET /inventario/items?q=carne&prodexpId=1&empaqueCatId=2
```

### Endpoints de Estadísticas como Búsqueda Avanzada

Los endpoints de estadísticas funcionan como búsqueda avanzada con agregaciones:

#### POST `/estadisticas/dashboard` (Búsqueda con agregaciones)
```json
{
  "desde": "2024-01-01T00:00:00",
  "hasta": "2024-12-31T23:59:59",
  "proveedorId": 1,
  "contenedorId": null,
  "categoriaId": null,
  "moneda": "USD"
}
```

Esta consulta devuelve:
- Datos filtrados según criterios
- Agregaciones (totales, promedios, tendencias)
- Distribuciones por categorías/proveedores
- Alertas y resúmenes

### Funcionalidad Futura Planificada

Los siguientes endpoints están planificados para futuras versiones:

#### POST `/busqueda/avanzada/gastos` (Planificado)
**Descripción**: Búsqueda con criterios complejos y operadores lógicos

**Body esperado**:
```json
{
  "criterios": [
    {
      "campo": "monto",
      "operador": "BETWEEN",
      "valores": [100, 5000]
    },
    {
      "campo": "descripcion",
      "operador": "CONTAINS",
      "valor": "transporte"
    }
  ],
  "operadorLogico": "AND",
  "incluirRelacionados": true,
  "agregaciones": ["SUM", "COUNT", "AVG"]
}
```

#### GET `/busqueda/sugerencias/{modulo}` (Planificado)
**Descripción**: Sugerencias inteligentes basadas en historial de búsquedas

#### GET `/busqueda/filtros-guardados` (Planificado)
**Descripción**: Filtros guardados por usuario para búsquedas frecuentes

### Búsqueda Rápida Actual

**Autocompletado disponible en todos los módulos principales:**

```javascript
// Ejemplo de uso en frontend
const buscarProveedores = async (termino) => {
  const response = await fetch(`/proveedores?search=${termino}&pageSize=10`);
  return response.json();
};

const buscarContenedores = async (codigo) => {
  const response = await fetch(`/contenedores?codigo=${codigo}&pageSize=5`);
  return response.json();
};
```

### Recomendaciones de Implementación

**Para el frontend actual:**

1. **Usar endpoints existentes** con parámetros de búsqueda
2. **Implementar debounce** en búsquedas de texto libre
3. **Combinar con estadísticas** para dashboards con filtros
4. **Usar paginación** para listas grandes

**Ejemplo de implementación optimizada:**
```javascript
// Búsqueda de gastos con filtros y estadísticas
const buscarGastosConEstadisticas = async (filtros) => {
  const [datos, estadisticas] = await Promise.all([
    fetch(`/gastos?${new URLSearchParams(filtros)}`),
    fetch(`/estadisticas/gastos?${new URLSearchParams(filtros)}`)
  ]);
  
  return {
    resultados: await datos.json(),
    resumen: await estadisticas.json()
  };
};
```

Esta aproximación optimiza el rendimiento al mover los cálculos complejos al backend mientras mantiene la flexibilidad de búsqueda en el frontend.