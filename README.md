# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

# San Nicolás Web Frontend

Este proyecto es una aplicación web para la gestión de contenedores, proveedores, gastos, ingresos, y más.

## Requisitos

- Node.js 18+
- npm 7+

## Instalación

```bash
# Instalar dependencias
npm install
```

## Variables de entorno

El proyecto utiliza variables de entorno para configurar la conexión con la API:

```
# .env
VITE_API_BASE_URL=http://localhost:8080
```

## Scripts disponibles

```bash
# Iniciar el servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Ejecutar linting
npm run lint

# Generar código a partir de la API OpenAPI
npm run api:gen
```

## Estructura del proyecto

```
src/
  api/                # Código generado de la API
  app/                # Configuración principal (routing, providers)
  components/         # Componentes reutilizables
  features/           # Vistas principales organizadas por funcionalidad
    auth/             # Autenticación
    catalogos/        # Catálogos como navieras
    contenedores/     # Gestión de contenedores
    gastos/           # Gastos
    ingresos/         # Ingresos
    inventario/       # Inventario
    pagos/            # Pagos a proveedores
    proveedores/      # Gestión de proveedores
  layouts/            # Layouts de la aplicación
  lib/                # Utilidades y helpers
  styles/             # Estilos globales
```

## Tecnologías utilizadas

- React 19
- TypeScript
- Vite
- React Router 7
- React Query (TanStack Query)
- React Hook Form + Zod
- Tailwind CSS
- Axios
- OpenAPI Generator

## Documentación de la API

Ver archivo [`API_DOCUMENTATION.MD`](API_DOCUMENTATION.MD) para detalles sobre los endpoints disponibles.

## Convenciones de código

- Utiliza nombres de componentes en PascalCase (ej: `LoginPage.tsx`)
- Utiliza nombres de archivos de utilidades en camelCase (ej: `helpers.ts`)
- Organiza los imports en este orden:
  1. React y hooks
  2. Librerías externas
  3. Componentes propios
  4. Hooks propios
  5. Utilidades y tipos
- Usa TypeScript para todos los archivos

## Desarrollo

Para agregar una nueva vista:
1. Crea un nuevo archivo en la carpeta correspondiente dentro de `features/`
2. Agrega la ruta en `src/app/router/index.tsx`
3. Agrega el enlace en el menú lateral si es necesario (`src/layouts/AppLayout.tsx`)

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
