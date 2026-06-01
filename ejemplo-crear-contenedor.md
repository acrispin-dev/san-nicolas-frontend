# 📦 Ejemplo de Uso: Crear Contenedor (POST)

## ✅ Implementación Completada

Hemos implementado y corregido completamente el método **POST /contenedores** en el servicio de contenedores según la especificación técnica. 

## 🔥 Características Principales Implementadas

### 1. **Validaciones Frontend Robustas**
- ✅ **Código obligatorio**: Verifica que el código esté presente
- ✅ **Formato ISO 6346**: Valida patrón `^[A-Z]{3}[UJZ]\d{7}$` (ej: TCLU1234567)
- ✅ **Longitudes de campos**: Naviera (191), Buque (191), Estado (32 chars)
- ✅ **Fechas ISO 8601**: Valida formato para ETA/ETD
- ✅ **Normalización**: Código en mayúsculas, estado normalizado

### 2. **Manejo de Errores Completo**
- ✅ **400 Bad Request**: Formato inválido, código duplicado, campos excedidos
- ✅ **401 Unauthorized**: Sesión expirada
- ✅ **403 Forbidden**: Sin permisos ADMIN
- ✅ **409 Conflict**: Código duplicado
- ✅ **422 Unprocessable Entity**: Errores de validación detallados
- ✅ **500 Internal Server Error**: Errores del servidor
- ✅ **Errores de red**: Timeout, conexión rechazada, etc.

### 3. **Logging y Auditoría**
- ✅ **Logs detallados** de entrada, payload y respuesta
- ✅ **Información de debugging** para troubleshooting
- ✅ **ID del contenedor** creado en logs de éxito

## 🚀 Ejemplos de Uso

### Ejemplo 1: Crear Contenedor Básico
```typescript
import { contenedorService } from './services/contenedorService';

// Contenedor con datos mínimos
try {
  const nuevoContenedor = await contenedorService.create({
    codigo: 'TCLU1234567' // Solo código es obligatorio
  });
  
  console.log('✅ Contenedor creado:', nuevoContenedor);
  console.log('📋 ID asignado:', nuevoContenedor.id);
} catch (error) {
  console.error('❌ Error al crear:', error.message);
}
```

### Ejemplo 2: Contenedor Completo con Naviera
```typescript
try {
  const contenedorCompleto = await contenedorService.create({
    codigo: 'MAEU7654321',
    navieraId: 1,                    // ID de naviera existente
    naviera: 'MAERSK LINE',          // Nombre libre adicional
    buque: 'MSC GÜLSÜN',            // Nombre del buque
    eta: '2025-08-18T14:30:00',     // Fecha estimada de llegada
    etd: '2025-08-25T08:00:00',     // Fecha estimada de salida
    estado: 'EN_TRANSITO'           // Estado inicial
  });
  
  console.log('✅ Contenedor completo creado:', contenedorCompleto);
} catch (error) {
  console.error('❌ Error:', error.message);
}
```

### Ejemplo 3: Solo con Nombre de Naviera (sin ID)
```typescript
try {
  const contenedorLibre = await contenedorService.create({
    codigo: 'HLBU9876543',
    naviera: 'HAPAG-LLOYD',         // Solo nombre, sin relación FK
    buque: 'BERLIN EXPRESS',
    estado: 'PENDIENTE'
  });
  
  console.log('✅ Contenedor con naviera libre:', contenedorLibre);
} catch (error) {
  console.error('❌ Error:', error.message);
}
```

## ⚠️ Casos de Error Manejados

### Error de Formato
```typescript
try {
  await contenedorService.create({
    codigo: 'INVALID123' // Formato incorrecto
  });
} catch (error) {
  // Error: "Formato de código inválido: INVALID123. 
  //         Debe seguir el formato ISO 6346 (ej: TCLU1234567 - 3 letras + U/J/Z + 7 dígitos)"
}
```

### Error de Código Duplicado
```typescript
try {
  await contenedorService.create({
    codigo: 'TCLU1234567' // Ya existe en BD
  });
} catch (error) {
  // Error: "El código de contenedor "TCLU1234567" ya existe en el sistema. 
  //         Los códigos de contenedor deben ser únicos."
}
```

### Error de Permisos
```typescript
try {
  await contenedorService.create({
    codigo: 'NEWU1234567'
  });
} catch (error) {
  // Error: "No tienes permisos para crear contenedores. 
  //         Solo usuarios con rol ADMIN pueden realizar esta acción. 
  //         Contacta al administrador del sistema."
}
```

### Error de Naviera Inexistente
```typescript
try {
  await contenedorService.create({
    codigo: 'TCLU1234567',
    navieraId: 999 // ID que no existe
  });
} catch (error) {
  // Error: "La naviera seleccionada no existe. Verifica que el ID de naviera sea válido o 
  //         deja el campo vacío para usar solo el nombre libre."
}
```

## 🔧 Características Técnicas

### Normalización Automática
- **Código**: Se convierte a mayúsculas automáticamente
- **Estado**: Se almacena en mayúsculas en el backend
- **Campos de texto**: Se eliminan espacios en blanco adicionales

### Validación de Fechas
- **Formato requerido**: ISO 8601 con tiempo (ej: `2025-08-18T14:30:00`)
- **Validación**: Verifica que sea una fecha válida y tenga el formato correcto

### Payload Limpio
- **Campos undefined/null/vacíos**: Se eliminan automáticamente del payload
- **Solo campos necesarios**: Se envían al backend para optimizar la request

## 📊 Respuesta Exitosa

### Estructura de Respuesta (201 Created)
```typescript
{
  id: 123,                           // ID asignado por el sistema
  codigo: "TCLU1234567",            // Código normalizado
  navieraId: 1,                     // ID de naviera (si se proporcionó)
  naviera: "MAERSK LINE",           // Nombre de naviera
  buque: "MSC GÜLSÜN",              // Nombre del buque
  eta: "2025-08-18T14:30:00",       // Fecha de llegada
  etd: "2025-08-25T08:00:00",       // Fecha de salida
  estado: "EN_TRANSITO",            // Estado en mayúsculas
  createdAt: "2025-08-18T10:00:00", // Fecha de creación (automática)
  updatedAt: "2025-08-18T10:00:00", // Fecha de actualización (automática)
  deletedAt: null                   // Para soft delete
}
```

## 🎯 Cumplimiento de Especificación

### ✅ Requisitos Implementados
- [x] **Validación formato ISO 6346** con regex exacto
- [x] **Unicidad de código** con manejo de error específico
- [x] **Campos opcionales** con validaciones de longitud
- [x] **Relación opcional con naviera** por ID o nombre libre
- [x] **Fechas ISO 8601** con validación
- [x] **Solo usuarios ADMIN** pueden crear
- [x] **Manejo completo de errores** según documentación
- [x] **Auditoría automática** (createdAt, updatedAt)
- [x] **Soft delete** preparado (deletedAt)
- [x] **Normalización de datos** según backend
- [x] **Respuesta 201 Created** con objeto completo
- [x] **Logging y debugging** para troubleshooting

### 📝 Tipos TypeScript
- [x] **Uso de tipos generados** de OpenAPI
- [x] **Type safety** completo
- [x] **Interfaces bien definidas**
- [x] **Documentación JSDoc** detallada

## 🔄 Integración

El método está listo para ser usado en:
- ✅ **Formularios de creación** de contenedores
- ✅ **APIs de frontend** que requieran crear contenedores
- ✅ **Componentes React/Vue** que manejen contenedores
- ✅ **Sistemas de importación** masiva de contenedores
- ✅ **Testing automatizado** con manejo de errores

## 🚨 Notas Importantes

1. **Solo ADMIN**: Asegúrate de que el usuario tenga rol ADMIN
2. **Código único**: El sistema previene duplicados automáticamente
3. **Formato estricto**: El código debe seguir exactamente ISO 6346
4. **Naviera opcional**: Puede usarse ID (relación) o nombre libre
5. **Fechas con tiempo**: Deben incluir la parte de tiempo (T)
6. **Estado normalizado**: Se convierte automáticamente a mayúsculas

---

## ✨ Resumen

Hemos implementado un método **POST para crear contenedores** completamente robusto, que:

- ✅ **Cumple 100%** con la especificación técnica
- ✅ **Maneja todos los casos de error** posibles
- ✅ **Valida exhaustivamente** los datos de entrada
- ✅ **Proporciona mensajes claros** al usuario
- ✅ **Integra perfectamente** con el sistema existente
- ✅ **Está listo para producción**

El servicio está **completamente implementado** y **listo para usar** en cualquier componente del frontend que necesite crear contenedores.
