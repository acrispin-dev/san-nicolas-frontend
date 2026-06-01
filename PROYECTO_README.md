# San Nicolas Web - Frontend

Sistema de gestión de contenedores, proveedores, gastos, ingresos e inventarios para San Nicolas.

## 🚀 Características

- **Gestión de Contenedores**: Control completo del estado de contenedores (programado, en tránsito, arribado, etc.)
- **Gestión de Proveedores**: Administración de proveedores y sus datos
- **Control Financiero**: Seguimiento de gastos e ingresos
- **Inventario**: Control de productos y stock
- **Catálogos**: Gestión de navieras y otros catálogos
- **Dashboard**: Vista general del sistema con métricas importantes

## 🛠️ Stack Tecnológico

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router 7
- **State Management**: React Query (TanStack Query)
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Development**: ESLint + TypeScript

## 📁 Estructura del Proyecto

```
src/
├── api/                    # Cliente API generado automáticamente
├── app/                    # Configuración global de la app
│   ├── providers/         # Providers de React (Auth, Query)
│   └── router/           # Configuración de rutas
├── components/            # Componentes UI reutilizables
├── features/             # Módulos organizados por dominio
│   ├── auth/            # Autenticación
│   ├── contenedores/    # Gestión de contenedores
│   ├── gastos/          # Gestión de gastos
│   ├── ingresos/        # Gestión de ingresos
│   ├── proveedores/     # Gestión de proveedores
│   ├── inventario/      # Control de inventario
│   ├── pagos/          # Pagos a proveedores
│   └── catalogos/      # Catálogos (navieras, etc.)
├── layouts/             # Layouts de página
├── lib/                # Utilities y helpers
└── styles/            # Estilos globales
```

### Estructura de Features

Cada feature sigue una estructura consistente:

```
features/[feature-name]/
├── components/          # Componentes específicos del dominio
├── hooks/              # Hooks personalizados para el dominio
├── types/              # TypeScript types e interfaces
├── [FeatureName]Page.tsx  # Componente principal de la página
└── index.ts           # Exports organizados
```

## 🔧 Configuración de Desarrollo

### Prerrequisitos

- Node.js 18+
- npm o yarn
- Backend API ejecutándose en `http://localhost:8080`

### Instalación

1. Clonar el repositorio
2. Instalar dependencias:
   ```bash
   npm install
   ```

3. Configurar variables de entorno:
   ```bash
   # .env
   VITE_API_URL=http://localhost:8080
   ```

4. Ejecutar en desarrollo:
   ```bash
   npm run dev
   ```

### Scripts Disponibles

```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build de producción
npm run preview      # Preview del build
npm run lint         # Linting
npm run api:gen      # Generar cliente API
```

## 📋 Características Implementadas

### ✅ Completado

- [x] **Estructura base del proyecto**
- [x] **Sistema de componentes UI** con Tailwind CSS
- [x] **Autenticación** y rutas protegidas
- [x] **Módulo de Contenedores** completo con CRUD
- [x] **Hooks personalizados** para operaciones CRUD
- [x] **Navegación** mejorada con sidebar organizado
- [x] **Formularios** con validación usando React Hook Form + Zod
- [x] **Gestión de estado** con React Query
- [x] **Dashboard** con métricas básicas

### 🚧 En Desarrollo

- [ ] **Módulo de Gastos** completo
- [ ] **Módulo de Ingresos** completo
- [ ] **Módulo de Proveedores** completo
- [ ] **Módulo de Inventario**
- [ ] **Sistema de reportes**
- [ ] **Notificaciones** en tiempo real
- [ ] **Filtros avanzados**
- [ ] **Exportación de datos**

## 🔑 Patrones de Desarrollo

### Hooks Personalizados

Utilizamos un patrón consistente para operaciones CRUD:

```typescript
// Hook genérico reutilizable
const useCRUD = <T, CreateDTO, UpdateDTO>() => {
  // Queries y mutations
  // Modal state management
  // Loading states
}

// Hook específico del dominio
const useContenedores = () => {
  return useCRUD<ContenedorEntity, CreateContenedorDto, UpdateContenedorDto>()
}
```

### Componentes UI

Sistema de componentes consistente con variantes:

```typescript
<Button variant="primary" size="md" loading={isLoading}>
  Guardar
</Button>

<Modal isOpen={isOpen} onClose={onClose} size="lg">
  <ContenedorForm />
</Modal>
```

### Validación de Formularios

Integración de Zod con React Hook Form:

```typescript
const schema = z.object({
  codigo: z.string().min(1, 'El código es requerido'),
  navieraId: z.number().optional(),
})

const form = useForm({
  resolver: zodResolver(schema),
})
```

## 🧪 Testing

```bash
npm run test        # Ejecutar tests
npm run test:watch  # Tests en modo watch
npm run test:coverage # Coverage report
```

## 📚 API Integration

El proyecto utiliza OpenAPI Generator para generar automáticamente el cliente de la API:

```bash
npm run api:gen
```

Esto genera:
- Types TypeScript para todas las entidades
- Clientes API para cada controlador
- Documentación automática

## 🚀 Deployment

### Build de Producción

```bash
npm run build
```

### Variables de Entorno

```bash
VITE_API_URL=https://api.sannicolas.com
```

## 📖 Guía de Contribución

1. **Estructura de Features**: Seguir el patrón establecido
2. **Tipos TypeScript**: Definir interfaces claras
3. **Componentes**: Crear componentes reutilizables
4. **Hooks**: Usar hooks personalizados para lógica compleja
5. **Estilos**: Utilizar Tailwind CSS de forma consistente
6. **Testing**: Escribir tests para componentes críticos

## 🔍 Herramientas de Desarrollo

- **ESLint**: Linting de código
- **TypeScript**: Type safety
- **Vite**: Build tool rápido
- **React DevTools**: Debugging
- **TanStack Query DevTools**: Estado de queries

## 📄 Licencia

Este proyecto es privado y propietario de San Nicolas.

## 👥 Equipo

- **Frontend**: React + TypeScript
- **Backend**: NestJS + PostgreSQL
- **DevOps**: Docker + CI/CD

---

Para más información o dudas, contactar al equipo de desarrollo.
