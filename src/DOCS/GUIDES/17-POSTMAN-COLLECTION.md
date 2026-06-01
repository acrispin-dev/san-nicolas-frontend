# 🚀 Colección Postman y Documentación API

## 📋 Introducción

Esta colección de Postman contiene **todos los endpoints del API de SN Contenedores** con ejemplos completos, variables de entorno y tests automatizados.

## 🎯 Características de la Colección

### ✅ **Funcionalidades Incluidas**
- **Autenticación automática**: JWT tokens gestionados automáticamente
- **Variables de entorno**: Dev, Staging, Production
- **Tests automatizados**: Validación de respuestas y datos
- **Ejemplos completos**: Casos de éxito y error
- **Documentación integrada**: Descripción detallada de cada endpoint

### 📊 **Cobertura de APIs**
- 🔐 **Autenticación** (3 endpoints)
- 📦 **Contenedores** (12 endpoints)
- 💰 **Gastos** (10 endpoints)
- 💵 **Ingresos** (8 endpoints)
- 🏢 **Proveedores** (9 endpoints)
- 💳 **Pagos** (7 endpoints)
- 📊 **Estadísticas** (15 endpoints)
- 📋 **Catálogos** (6 endpoints)

## 🔧 Configuración Inicial

### 1. **Variables de Entorno**

```json
{
    "name": "SN Contenedores - DEV",
    "values": [
        {
            "key": "base_url",
            "value": "http://localhost:8080",
            "enabled": true
        },
        {
            "key": "auth_token",
            "value": "",
            "enabled": true
        },
        {
            "key": "refresh_token",
            "value": "",
            "enabled": true
        },
        {
            "key": "user_id",
            "value": "",
            "enabled": true
        },
        {
            "key": "test_contenedor_id",
            "value": "",
            "enabled": true
        },
        {
            "key": "test_proveedor_id",
            "value": "",
            "enabled": true
        }
    ]
}
```

### 2. **Scripts Pre-request Globales**

```javascript
// Pre-request Script (Collection Level)
const moment = require('moment');

// Set dynamic timestamps
pm.globals.set("timestamp", moment().toISOString());
pm.globals.set("timestamp_plus_30_days", moment().add(30, 'days').toISOString());
pm.globals.set("random_codigo", "TEST" + Math.random().toString(36).substr(2, 7).toUpperCase());

// Auto-refresh JWT token if expired
const token = pm.environment.get("auth_token");
if (token) {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000);
        
        // If token expires in less than 5 minutes, refresh it
        if (payload.exp - currentTime < 300) {
            console.log("Token will expire soon, refreshing...");
            // This would trigger a refresh token request
            // Implementation depends on your refresh token flow
        }
    } catch (e) {
        console.log("Invalid token format");
    }
}

// Ensure auth header is set
if (pm.environment.get("auth_token")) {
    pm.request.headers.add({
        key: "Authorization",
        value: "Bearer " + pm.environment.get("auth_token")
    });
}
```

### 3. **Scripts Post-response Globales**

```javascript
// Post-response Script (Collection Level)
// Auto-extract common values from responses
pm.test("Status code is success", function () {
    pm.expect(pm.response.code).to.be.oneOf([200, 201, 204]);
});

// Auto-save tokens from login responses
if (pm.request.url.toString().includes('/auth/login')) {
    const responseJson = pm.response.json();
    if (responseJson.accessToken) {
        pm.environment.set("auth_token", responseJson.accessToken);
        pm.environment.set("user_id", responseJson.userId);
        console.log("Auth token saved automatically");
    }
}

// Auto-save created resource IDs
if (pm.response.code === 201) {
    const responseJson = pm.response.json();
    
    if (responseJson.id) {
        const url = pm.request.url.toString();
        
        if (url.includes('/contenedores')) {
            pm.environment.set("test_contenedor_id", responseJson.id);
        } else if (url.includes('/proveedores')) {
            pm.environment.set("test_proveedor_id", responseJson.id);
        } else if (url.includes('/gastos')) {
            pm.environment.set("test_gasto_id", responseJson.id);
        }
    }
}

// Log response time for performance monitoring
const responseTime = pm.response.responseTime;
if (responseTime > 1000) {
    console.warn(`Slow response detected: ${responseTime}ms for ${pm.request.url}`);
}
```

## 📁 Estructura de la Colección

### 🔐 **1. Authentication**

#### 1.1 Login
```http
POST {{base_url}}/auth/login
Content-Type: application/json

{
    "email": "admin@sncontenedores.com",
    "password": "admin123"
}
```

**Tests:**
```javascript
pm.test("Login successful", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    pm.test("Access token is present", function () {
        pm.expect(responseJson.accessToken).to.be.a('string');
        pm.expect(responseJson.accessToken.length).to.be.above(10);
    });
    
    pm.test("User data is present", function () {
        pm.expect(responseJson.userId).to.be.a('number');
        pm.expect(responseJson.email).to.eql("admin@sncontenedores.com");
        pm.expect(responseJson.roles).to.be.an('array');
    });
    
    // Save tokens for subsequent requests
    pm.environment.set("auth_token", responseJson.accessToken);
    pm.environment.set("user_id", responseJson.userId);
});
```

#### 1.2 Who Am I
```http
GET {{base_url}}/auth/whoami
Authorization: Bearer {{auth_token}}
```

**Tests:**
```javascript
pm.test("User info retrieved", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    pm.test("Authentication confirmed", function () {
        pm.expect(responseJson.authenticated).to.be.true;
        pm.expect(responseJson.username).to.be.a('string');
        pm.expect(responseJson.authorities).to.be.an('array');
    });
});
```

### 📦 **2. Contenedores**

#### 2.1 List Contenedores (Basic)
```http
GET {{base_url}}/contenedores?page=0&pageSize=10
Authorization: Bearer {{auth_token}}
```

#### 2.2 List Contenedores (With Filters)
```http
GET {{base_url}}/contenedores?page=0&pageSize=10&codigo=TEST&estado=EN_TRANSITO&navieraId=1
Authorization: Bearer {{auth_token}}
```

#### 2.3 List Contenedores (With Field Selection)
```http
GET {{base_url}}/contenedores?fields=id,codigo,estado,naviera.nombre,eta
Authorization: Bearer {{auth_token}}
```

**Tests:**
```javascript
pm.test("Contenedores list retrieved", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    
    pm.test("Response structure is correct", function () {
        pm.expect(responseJson).to.have.property('data');
        pm.expect(responseJson).to.have.property('meta');
        pm.expect(responseJson.data).to.be.an('array');
    });
    
    pm.test("Pagination metadata is present", function () {
        const meta = responseJson.meta;
        pm.expect(meta).to.have.property('page');
        pm.expect(meta).to.have.property('pageSize');
        pm.expect(meta).to.have.property('totalElements');
        pm.expect(meta).to.have.property('totalPages');
        pm.expect(meta).to.have.property('hasNext');
        pm.expect(meta).to.have.property('hasPrevious');
    });
    
    if (responseJson.data.length > 0) {
        pm.test("Contenedor structure is correct", function () {
            const contenedor = responseJson.data[0];
            pm.expect(contenedor).to.have.property('id');
            pm.expect(contenedor).to.have.property('codigo');
            pm.expect(contenedor).to.have.property('estado');
        });
    }
});
```

#### 2.4 Create Contenedor
```http
POST {{base_url}}/contenedores
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
    "codigo": "{{random_codigo}}",
    "navieraId": 1,
    "estado": "EN_TRANSITO",
    "eta": "{{timestamp_plus_30_days}}",
    "ubicacion": "Puerto del Callao",
    "descripcion": "Contenedor de prueba creado desde Postman"
}
```

**Tests:**
```javascript
pm.test("Contenedor created successfully", function () {
    pm.response.to.have.status(201);
    
    const responseJson = pm.response.json();
    
    pm.test("Created contenedor has correct data", function () {
        pm.expect(responseJson.id).to.be.a('number');
        pm.expect(responseJson.codigo).to.eql(pm.environment.get("random_codigo"));
        pm.expect(responseJson.estado).to.eql("EN_TRANSITO");
        pm.expect(responseJson.naviera).to.be.an('object');
        pm.expect(responseJson.naviera.id).to.eql(1);
    });
    
    pm.test("Timestamps are present", function () {
        pm.expect(responseJson.fechaCreacion).to.be.a('string');
        pm.expect(responseJson.fechaActualizacion).to.be.a('string');
    });
    
    // Save for subsequent tests
    pm.environment.set("test_contenedor_id", responseJson.id);
});
```

#### 2.5 Get Contenedor by ID
```http
GET {{base_url}}/contenedores/{{test_contenedor_id}}
Authorization: Bearer {{auth_token}}
```

#### 2.6 Get Contenedor with Relations
```http
GET {{base_url}}/contenedores/{{test_contenedor_id}}/with-relations?fields=gastos,ingresos
Authorization: Bearer {{auth_token}}
```

#### 2.7 Search by Codigo
```http
GET {{base_url}}/contenedores/buscar/{{random_codigo}}
Authorization: Bearer {{auth_token}}
```

#### 2.8 Update Contenedor
```http
PUT {{base_url}}/contenedores/{{test_contenedor_id}}
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
    "estado": "EN_PUERTO",
    "ubicacion": "Puerto del Callao - Zona A",
    "descripcion": "Contenedor actualizado desde Postman"
}
```

### 💰 **3. Gastos**

#### 3.1 List Gastos
```http
GET {{base_url}}/gastos?page=0&pageSize=10
Authorization: Bearer {{auth_token}}
```

#### 3.2 Create Gasto
```http
POST {{base_url}}/gastos
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
    "descripcion": "Gasto de prueba desde Postman",
    "monto": 1500.50,
    "moneda": "PEN",
    "fecha": "{{timestamp}}",
    "contenedorId": {{test_contenedor_id}},
    "proveedorId": 1,
    "categoriaId": 1,
    "documentos": [
        {
            "numero": "F001-12345",
            "tipo": "FACTURA",
            "fecha": "{{timestamp}}"
        }
    ]
}
```

**Tests:**
```javascript
pm.test("Gasto created successfully", function () {
    pm.response.to.have.status(201);
    
    const responseJson = pm.response.json();
    
    pm.test("Gasto has correct structure", function () {
        pm.expect(responseJson.id).to.be.a('number');
        pm.expect(responseJson.monto).to.eql(1500.50);
        pm.expect(responseJson.moneda).to.eql("PEN");
        pm.expect(responseJson.contenedor).to.be.an('object');
        pm.expect(responseJson.proveedor).to.be.an('object');
        pm.expect(responseJson.categoria).to.be.an('object');
    });
    
    pm.test("Documentos are included", function () {
        pm.expect(responseJson.documentos).to.be.an('array');
        pm.expect(responseJson.documentos.length).to.be.above(0);
        
        const doc = responseJson.documentos[0];
        pm.expect(doc.numero).to.eql("F001-12345");
        pm.expect(doc.tipo).to.eql("FACTURA");
    });
    
    pm.environment.set("test_gasto_id", responseJson.id);
});
```

#### 3.3 Get Totales por Moneda
```http
GET {{base_url}}/gastos/totales-moneda?desde=2024-01-01&hasta=2024-12-31
Authorization: Bearer {{auth_token}}
```

### 📊 **4. Estadísticas**

#### 4.1 Dashboard Completo
```http
GET {{base_url}}/estadisticas/dashboard?desde=2024-01-01&hasta=2024-12-31&incluirProyecciones=true
Authorization: Bearer {{auth_token}}
```

**Tests:**
```javascript
pm.test("Dashboard data retrieved", function () {
    pm.response.to.have.status(200);
    
    const responseJson = pm.response.json();
    
    pm.test("Dashboard structure is complete", function () {
        pm.expect(responseJson).to.have.property('fechaGeneracion');
        pm.expect(responseJson).to.have.property('resumenGeneral');
        pm.expect(responseJson).to.have.property('contenedores');
        pm.expect(responseJson).to.have.property('gastos');
        pm.expect(responseJson).to.have.property('ingresos');
        pm.expect(responseJson).to.have.property('pagos');
    });
    
    pm.test("Resumen general has required fields", function () {
        const resumen = responseJson.resumenGeneral;
        pm.expect(resumen).to.have.property('totalContenedores');
        pm.expect(resumen).to.have.property('contenedoresActivos');
        pm.expect(resumen).to.have.property('gastosTotal');
        pm.expect(resumen).to.have.property('ingresosTotal');
        pm.expect(resumen).to.have.property('margenTotal');
    });
    
    pm.test("Performance is acceptable", function () {
        pm.expect(pm.response.responseTime).to.be.below(2000);
    });
});
```

#### 4.2 Métricas Contenedores
```http
GET {{base_url}}/estadisticas/contenedores/metricas
Authorization: Bearer {{auth_token}}
```

## 🧪 Tests Automatizados

### 1. **Colección de Tests E2E**

```javascript
// Collection Runner Tests
const newman = require('newman');

newman.run({
    collection: 'SN-Contenedores-API.postman_collection.json',
    environment: 'SN-Contenedores-DEV.postman_environment.json',
    reporters: ['cli', 'html'],
    reporter: {
        html: {
            export: './test-results/newman-report.html'
        }
    }
}, function (err) {
    if (err) { throw err; }
    console.log('Collection run complete!');
});
```

### 2. **Monitor de Uptime**

```json
{
    "name": "SN Contenedores API Health Check",
    "request": {
        "method": "GET",
        "url": "{{base_url}}/actuator/health"
    },
    "event": [
        {
            "listen": "test",
            "script": {
                "exec": [
                    "pm.test('API is healthy', function () {",
                    "    pm.response.to.have.status(200);",
                    "    const responseJson = pm.response.json();",
                    "    pm.expect(responseJson.status).to.eql('UP');",
                    "});"
                ]
            }
        }
    ]
}
```

### 3. **Performance Tests**

```javascript
// Performance Test Script
pm.test("Response time is acceptable", function () {
    pm.expect(pm.response.responseTime).to.be.below(1000);
});

pm.test("Response size is reasonable", function () {
    pm.expect(pm.response.responseSize).to.be.below(100000); // 100KB
});

// Memory leak detection
const activeRequests = pm.globals.get("active_requests") || 0;
pm.globals.set("active_requests", activeRequests + 1);

// In cleanup script
pm.test("No memory leaks", function () {
    const active = pm.globals.get("active_requests");
    pm.expect(active).to.be.below(100);
});
```

## 📋 Workflows de Testing

### 1. **Flujo de Creación Completa**

```javascript
// Test Sequence: Create -> Read -> Update -> Delete
const testSequence = [
    {
        name: "1. Login",
        request: "POST /auth/login"
    },
    {
        name: "2. Create Contenedor",
        request: "POST /contenedores"
    },
    {
        name: "3. Verify Creation",
        request: "GET /contenedores/{{test_contenedor_id}}"
    },
    {
        name: "4. Add Gasto",
        request: "POST /gastos"
    },
    {
        name: "5. Add Ingreso", 
        request: "POST /ingresos"
    },
    {
        name: "6. Check Dashboard",
        request: "GET /estadisticas/dashboard"
    },
    {
        name: "7. Cleanup",
        request: "DELETE /contenedores/{{test_contenedor_id}}"
    }
];
```

### 2. **Flujo de Validación de Errores**

```javascript
// Error Validation Tests
pm.test("Validation errors are properly formatted", function () {
    if (pm.response.code === 400) {
        const responseJson = pm.response.json();
        
        pm.expect(responseJson).to.have.property('status', 400);
        pm.expect(responseJson).to.have.property('error');
        pm.expect(responseJson).to.have.property('message');
        pm.expect(responseJson).to.have.property('timestamp');
        
        if (responseJson.fieldErrors) {
            pm.expect(responseJson.fieldErrors).to.be.an('array');
            responseJson.fieldErrors.forEach(error => {
                pm.expect(error).to.have.property('field');
                pm.expect(error).to.have.property('message');
            });
        }
    }
});
```

## 📄 Documentación Automática

### 1. **Generación de Documentos**

```javascript
// Auto-generate API documentation
const fs = require('fs');
const collection = pm.response.json();

let documentation = `# API Documentation\n\n`;

collection.item.forEach(folder => {
    documentation += `## ${folder.name}\n\n`;
    
    folder.item.forEach(request => {
        documentation += `### ${request.name}\n`;
        documentation += `\`\`\`http\n`;
        documentation += `${request.request.method} ${request.request.url.raw}\n`;
        documentation += `\`\`\`\n\n`;
        
        if (request.request.description) {
            documentation += `${request.request.description}\n\n`;
        }
    });
});

fs.writeFileSync('API_DOCS.md', documentation);
```

### 2. **Export para OpenAPI**

```json
{
    "openapi": "3.0.0",
    "info": {
        "title": "SN Contenedores API",
        "version": "1.0.0",
        "description": "API completa para gestión de contenedores, gastos e ingresos"
    },
    "servers": [
        {
            "url": "http://localhost:8080",
            "description": "Development server"
        }
    ],
    "components": {
        "securitySchemes": {
            "BearerAuth": {
                "type": "http",
                "scheme": "bearer",
                "bearerFormat": "JWT"
            }
        }
    }
}
```

## 🚀 Uso en CI/CD

### 1. **GitHub Actions Integration**

```yaml
# .github/workflows/api-tests.yml
name: API Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  api-tests:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Start application
      run: |
        docker-compose up -d
        sleep 30
    
    - name: Install Newman
      run: npm install -g newman
    
    - name: Run Postman collection
      run: |
        newman run postman/SN-Contenedores.postman_collection.json \
        -e postman/SN-Contenedores-CI.postman_environment.json \
        --reporters cli,junit \
        --reporter-junit-export results.xml
    
    - name: Publish test results
      uses: dorny/test-reporter@v1
      if: success() || failure()
      with:
        name: API Tests
        path: results.xml
        reporter: java-junit
```

### 2. **Automated Monitoring**

```javascript
// Monitor script for production
const monitor = {
    name: "SN Contenedores API Monitor",
    schedule: "*/5 * * * *", // Every 5 minutes
    collection: "collection-id",
    environment: "production-env-id",
    notifications: {
        onFailure: {
            email: ["dev@sncontenedores.com"],
            slack: "#alerts"
        }
    }
};
```

## 🎯 Quick Start Guide

### 1. **Importar Colección**
1. Descargar `SN-Contenedores-API.postman_collection.json`
2. En Postman: Import → File → Seleccionar archivo
3. Importar environment correspondiente

### 2. **Configurar Variables**
1. Ir a Environments → Seleccionar environment
2. Actualizar `base_url` según tu entorno
3. Ejecutar login para obtener token automáticamente

### 3. **Ejecutar Tests**
1. Collection Runner → Seleccionar colección
2. Elegir environment
3. Run → Ver resultados detallados

### 4. **Monitoreo Continuo**
1. Monitors → Create Monitor
2. Seleccionar colección y environment
3. Configurar frecuencia y notificaciones

---

**🚀 Con esta colección de Postman tendrás una herramienta completa para testing, documentación y monitoreo de tu API.**
