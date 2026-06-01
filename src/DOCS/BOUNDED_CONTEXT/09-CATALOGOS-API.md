# API de Catálogos

## Descripción General
El módulo de Catálogos centraliza la gestión de datos maestros y referencias utilizadas en toda la aplicación. Incluye navieras, categorías de gastos e ingresos, productos de exportación, items de empaque y camales.

## Base URL
```
/catalogos
```

## Autenticación
- **Consulta (GET)**: Endpoints públicos sin autenticación
- **Modificación (POST/PUT/DELETE)**: Requiere autenticación JWT y permisos de administrador

## Endpoints de Consulta (Públicos)

### 1. Listar Navieras
**GET** `/catalogos/navieras`

Lista todas las navieras disponibles.

#### Parámetros de Consulta
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `page` | Integer | No | Número de página (default: 0) |
| `size` | Integer | No | Tamaño de página (default: 20) |
| `search` | String | No | Búsqueda por nombre |

#### Respuesta
```json
{
  "content": [
    {
      "id": 1,
      "nombre": "MAERSK LINE",
      "createdAt": "2025-01-01T00:00:00",
      "updatedAt": "2025-01-01T00:00:00"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1
}
```

#### Caché
- Caché público de 30 minutos
- Ideal para selects y dropdowns

### 2. Listar Categorías de Gastos
**GET** `/catalogos/gasto-categorias`

Lista categorías de gastos disponibles.

#### Parámetros
Mismos que navieras.

#### Respuesta
```json
{
  "content": [
    {
      "id": 1,
      "codigo": "FLETE",
      "nombre": "Flete Marítimo",
      "createdAt": "2025-01-01T00:00:00",
      "updatedAt": "2025-01-01T00:00:00"
    }
  ]
}
```

### 3. Categorías de Gastos (Batch)
**GET** `/catalogos/gasto-categorias/batch?ids=1,2,3`

Optimización para obtener múltiples categorías en una sola llamada.

#### Parámetros de Consulta
| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `ids` | List<Long> | Sí | Lista de IDs separados por coma |

#### Respuesta
```json
{
  "1": "Flete Marítimo",
  "2": "Transporte Terrestre",
  "3": "Almacenaje"
}
```

### 4. Listar Categorías de Ingresos
**GET** `/catalogos/ingreso-categorias`

Lista categorías de ingresos disponibles.

#### Respuesta
```json
{
  "content": [
    {
      "id": 1,
      "codigo": "VENTA",
      "nombre": "Venta de Producto",
      "createdAt": "2025-01-01T00:00:00"
    }
  ]
}
```

### 5. Categorías de Ingresos (Batch)
**GET** `/catalogos/ingreso-categorias/batch?ids=1,2,3`

Optimización para obtener múltiples categorías de ingresos.

#### Respuesta
```json
{
  "1": "Venta de Producto",
  "2": "Servicios Adicionales"
}
```

### 6. Listar Productos de Exportación
**GET** `/catalogos/productos-exportacion`

Lista productos de exportación disponibles.

#### Respuesta
```json
{
  "content": [
    {
      "id": 1,
      "codigo": "POTA",
      "nombre": "Pota Congelada",
      "createdAt": "2025-01-01T00:00:00"
    }
  ]
}
```

### 7. Listar Items de Empaque
**GET** `/catalogos/item-empaque`

Lista items de empaque y presentación.

#### Respuesta
```json
{
  "content": [
    {
      "id": 1,
      "nombre": "Caja 20kg",
      "codigo": "BOX20",
      "unidadMedida": "KG",
      "peso": 20.00,
      "createdAt": "2025-01-01T00:00:00"
    }
  ]
}
```

### 8. Listar Camales
**GET** `/catalogos/camales`

Lista camales de origen de productos.

#### Respuesta
```json
{
  "content": [
    {
      "id": 1,
      "nombre": "Camal Norte",
      "createdAt": "2025-01-01T00:00:00"
    }
  ]
}
```

## Endpoints de Modificación (Requieren Autenticación)

### Navieras

#### Crear Naviera
**POST** `/catalogos/navieras`

```json
{
  "nombre": "NUEVA NAVIERA"
}
```

#### Actualizar Naviera
**PUT** `/catalogos/navieras/{id}`

```json
{
  "nombre": "NAVIERA ACTUALIZADA"
}
```

#### Eliminar Naviera
**DELETE** `/catalogos/navieras/{id}`

### Categorías de Gastos

#### Crear Categoría
**POST** `/catalogos/gasto-categorias`

```json
{
  "codigo": "NUEVO",
  "nombre": "Nueva Categoría"
}
```

#### Actualizar Categoría
**PUT** `/catalogos/gasto-categorias/{id}`

#### Eliminar Categoría
**DELETE** `/catalogos/gasto-categorias/{id}`

### Categorías de Ingresos

#### Crear Categoría
**POST** `/catalogos/ingreso-categorias`

```json
{
  "codigo": "NUEVO",
  "nombre": "Nueva Categoría de Ingreso"
}
```

#### Actualizar Categoría
**PUT** `/catalogos/ingreso-categorias/{id}`

#### Eliminar Categoría
**DELETE** `/catalogos/ingreso-categorias/{id}`

### Productos de Exportación

#### Crear Producto
**POST** `/catalogos/productos-exportacion`

```json
{
  "codigo": "PROD01",
  "nombre": "Nuevo Producto"
}
```

#### Actualizar Producto
**PUT** `/catalogos/productos-exportacion/{id}`

#### Eliminar Producto
**DELETE** `/catalogos/productos-exportacion/{id}`

### Items de Empaque

#### Crear Item
**POST** `/catalogos/item-empaque`

```json
{
  "nombre": "Caja 25kg",
  "codigo": "BOX25",
  "unidadMedida": "KG",
  "peso": 25.00
}
```

#### Actualizar Item
**PUT** `/catalogos/item-empaque/{id}`

#### Eliminar Item
**DELETE** `/catalogos/item-empaque/{id}`

### Camales

#### Crear Camal
**POST** `/catalogos/camales`

```json
{
  "nombre": "Nuevo Camal"
}
```

#### Actualizar Camal
**PUT** `/catalogos/camales/{id}`

#### Eliminar Camal
**DELETE** `/catalogos/camales/{id}`

## Reglas de Negocio

### Validaciones Generales
- **Códigos**: Únicos por tipo de catálogo, máximo 50 caracteres
- **Nombres**: Requeridos, máximo 191 caracteres
- **Soft Delete**: Todos los catálogos usan eliminación lógica

### Restricciones de Eliminación
- No se pueden eliminar catálogos que estén siendo utilizados en:
  - Contenedores activos
  - Gastos o ingresos
  - Productos en inventario

### Permisos
- **Consulta**: Público (sin autenticación)
- **Modificación**: Solo administradores

## Consideraciones para Frontend

### Optimización de Performance
1. **Usar Endpoints Batch**: Para múltiples IDs, usar `/batch` en lugar de múltiples llamadas
2. **Caché del Navegador**: Los endpoints GET incluyen headers de caché de 30 minutos
3. **Lazy Loading**: Cargar catálogos solo cuando se necesiten

### UX Recomendado
1. **Dropdowns**: Usar para selección de navieras, categorías, productos
2. **Autocompletado**: Implementar búsqueda en tiempo real con el parámetro `search`
3. **Validación**: Verificar códigos únicos antes del envío
4. **Feedback Visual**: Mostrar estados de carga para catálogos

### Gestión de Estado
1. **Cache Local**: Mantener catálogos en store global (Redux/Zustand)
2. **Revalidación**: Actualizar caché después de modificaciones
3. **Fallbacks**: Manejar casos cuando catálogos no estén disponibles

### Ejemplos de Uso
```javascript
// Cargar catálogos para un formulario
const catalogos = await Promise.all([
  fetch('/catalogos/navieras'),
  fetch('/catalogos/gasto-categorias'),
  fetch('/catalogos/productos-exportacion')
]);

// Obtener nombres de múltiples categorías
const nombres = await fetch('/catalogos/gasto-categorias/batch?ids=1,2,3');
```

## Códigos de Error Comunes
- **400**: Datos inválidos (código duplicado, nombre vacío)
- **403**: Sin permisos para modificar catálogos
- **404**: Catálogo no encontrado
- **409**: Conflicto (código ya existe, catálogo en uso)
