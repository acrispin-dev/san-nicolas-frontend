# Sistema de Gestión San Nicolás - Frontend

Un sistema completo de gestión de contenedores, finanzas e inventario construido con React 19, TypeScript y Tailwind CSS.

## 🚀 Características Implementadas

### ✅ Módulos Principales
- **Dashboard**: Panel principal con métricas y accesos rápidos
- **Contenedores**: Gestión completa de contenedores marítimos
- **Gastos**: Administración de gastos con categorías y filtros
- **Ingresos**: Control de ingresos con seguimiento por categorías
- **Proveedores**: Gestión de proveedores y contactos
- **Inventario**: Sistema de inventario con stock control (Items, Stock Camal, Stock Global)
- **Navieras**: Catálogo de navieras para contenedores

### 🎨 Funcionalidades Avanzadas

#### 🌓 Sistema de Temas (Dark/Light Mode)
- Tema claro y oscuro completo
- Persistencia en localStorage
- Transiciones suaves entre temas
- Toggle accesible en la interfaz
- Soporte para preferencias del sistema

#### 🎭 Animaciones y Transiciones
- **Fade-in**: Entrada suave de contenido
- **Slide-in**: Deslizamiento lateral
- **Bounce-in**: Efecto de rebote para botones importantes
- **Scale**: Efectos de hover en tarjetas
- Transiciones de colores suaves

#### 📱 Diseño Responsivo
- Grid adaptativo para todas las pantallas
- Navegación optimizada para móvil
- Componentes flexibles
- Breakpoints definidos (sm, md, lg, xl)

#### ♿ Accesibilidad (WCAG 2.1)
- **Skip Links**: Enlaces de salto al contenido principal
- **Focus Management**: Gestión de foco con teclado
- **Screen Reader Support**: Lectores de pantalla
- **ARIA Labels**: Etiquetas descriptivas
- **Color Contrast**: Contraste apropiado en ambos temas
- **Keyboard Navigation**: Navegación completa por teclado

### 🛠 Arquitectura Técnica

#### Frontend Stack
- **React 19**: Framework principal con nuevas características
- **TypeScript**: Tipado estático completo
- **Vite**: Build tool optimizado
- **Tailwind CSS**: Utility-first CSS framework
- **React Query**: Gestión de estado del servidor
- **React Router**: Enrutamiento SPA

#### Patrones y Estructura
```
src/
├── app/                    # Configuración de la aplicación
│   ├── providers/         # Context providers (Auth, Theme)
│   └── router/           # Configuración de rutas
├── features/             # Módulos por funcionalidad
│   ├── auth/            # Autenticación
│   ├── contenedores/    # Gestión de contenedores
│   ├── gastos/          # Gestión de gastos
│   ├── ingresos/        # Gestión de ingresos
│   ├── proveedores/     # Gestión de proveedores
│   ├── inventario/      # Sistema de inventario
│   └── catalogos/       # Catálogos del sistema
├── components/          # Componentes reutilizables
│   ├── Table.tsx       # Tabla con paginación
│   ├── ActionButton.tsx # Botones de acción
│   └── ui.tsx          # Componentes UI básicos
├── lib/                # Utilidades y helpers
│   ├── helpers.ts      # Funciones auxiliares
│   ├── hooks.ts        # Custom hooks
│   ├── http.ts         # Cliente HTTP
│   └── accessibility.tsx # Utilidades de accesibilidad
├── layouts/            # Layouts de la aplicación
│   └── AppLayout.tsx   # Layout principal
└── api/               # Cliente API generado (OpenAPI)
```

#### Componentes de Accesibilidad
- `useFocusTrap`: Hook para captura de foco en modales
- `useScreenReader`: Anuncios para lectores de pantalla
- `SkipLink`: Enlaces de salto navegacional
- `AccessibleButton`: Botones con estados accesibles
- `FormField`: Campos de formulario semánticamente correctos
- `Toast`: Notificaciones accesibles

### 🔗 Integración API
- Cliente OpenAPI auto-generado
- Tipado automático de endpoints
- Gestión de errores centralizada
- React Query para cache y sincronización
- Paginación y filtros integrados

### 🎯 Características de UX

#### Navegación
- Sidebar fijo con íconos descriptivos
- Navegación breadcrumb
- Estados activos claros
- Búsqueda y filtros intuitivos

#### Feedback Visual
- Estados de carga animados
- Mensajes de error contextuales
- Confirmaciones de acciones
- Indicadores de estado en tiempo real

#### Tablas Interactivas
- Ordenamiento por columnas
- Paginación eficiente
- Acciones por fila
- Estados de carga y vacío
- Responsive en móviles

### 📊 Dashboard Inteligente
- Métricas en tiempo real
- Tarjetas informativas
- Actividad reciente
- Accesos rápidos
- Diseño modular

### 🔒 Seguridad y Autenticación
- Login protegido
- Rutas privadas
- Gestión de tokens
- Logout seguro
- Validación de sesión

## 🚀 Instalación y Desarrollo

### Requisitos
- Node.js 18+
- npm o yarn

### Configuración
```bash
# Instalar dependencias
npm install

# Desarrollo
npm run dev

# Build para producción
npm run build

# Previsualizar build
npm run preview
```

### Variables de Entorno
```env
VITE_API_BASE_URL=http://localhost:8080
```

## 🧪 Testing y Calidad

### Linting
- ESLint configurado para React y TypeScript
- Reglas de accesibilidad habilitadas
- Importaciones organizadas automáticamente

### Code Quality
- TypeScript strict mode
- Componentes con props readonly
- Patrones de hooks optimizados
- Gestión de estados inmutables

## 📝 Guías de Desarrollo

### Crear Nuevo Módulo
1. Crear carpeta en `src/features/[modulo]`
2. Estructura: `components/`, `hooks/`, `types/`, `[Modulo]Page.tsx`
3. Agregar ruta en `router/index.tsx`
4. Incluir en navegación de `AppLayout.tsx`

### Componentes Accesibles
- Usar `Readonly<Props>` para props
- Incluir `aria-label` y `aria-describedby`
- Gestionar foco programáticamente
- Proveer alternativas textuales

### Temas y Styling
- Usar clases de Tailwind con prefijos `dark:`
- Variables CSS para valores dinámicos
- Transiciones suaves en cambios de tema
- Contrastes apropiados

## 🎨 Design System

### Colores
- **Primary**: Blue (Azul empresarial)
- **Success**: Green (Confirmaciones e ingresos)
- **Warning**: Yellow (Alertas)
- **Danger**: Red (Errores y gastos)
- **Neutral**: Gray (Texto y fondos)

### Tipografía
- **Headings**: font-bold con escalas apropiadas
- **Body**: font-medium para énfasis
- **Captions**: font-normal para detalles

### Espaciado
- Sistema de spacing consistente (4px base)
- Padding y margin armónicos
- Espaciado vertical rítmico

## 🚀 Deploy y Producción

### Build Optimizado
- Tree shaking automático
- Code splitting por rutas
- Compresión de assets
- Source maps para debugging

### Performance
- Lazy loading de componentes
- Memo en componentes pesados
- Debounce en búsquedas
- Cache estratégico con React Query

## 📚 Documentación Adicional

### APIs Integradas
- Contenedores CRUD
- Gastos con categorías
- Ingresos con filtros
- Proveedores con tipos
- Inventario multi-stock
- Catálogos de navieras

### Hooks Personalizados
- `useAuth`: Gestión de autenticación
- `useTheme`: Control de temas
- `useFocusTrap`: Accesibilidad de foco
- `useScreenReader`: Anuncios accesibles

---

## 💡 Próximas Mejoras

### Funcionalidades Pendientes
- [ ] Reportes avanzados con gráficos
- [ ] Exportación de datos (PDF, Excel)
- [ ] Notificaciones push
- [ ] Offline support con PWA
- [ ] Dashboard personalizable
- [ ] Sistema de permisos granular

### Optimizaciones Técnicas
- [ ] Unit tests con Jest/Vitest
- [ ] E2E tests con Playwright
- [ ] Storybook para componentes
- [ ] Performance monitoring
- [ ] Error boundary global
- [ ] Internacionalización (i18n)

---

**Desarrollado con ❤️ para la gestión eficiente de contenedores San Nicolás**
