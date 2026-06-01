# CatalogosControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**camales**](#camales) | **GET** /catalogos/camales | |
|[**createCamal**](#createcamal) | **POST** /catalogos/camales | |
|[**createEmpaque**](#createempaque) | **POST** /catalogos/item-empaque | |
|[**createGastoCat**](#creategastocat) | **POST** /catalogos/gasto-categorias | |
|[**createIngresoCat**](#createingresocat) | **POST** /catalogos/ingreso-categorias | |
|[**createNaviera**](#createnaviera) | **POST** /catalogos/navieras | |
|[**createProdExp**](#createprodexp) | **POST** /catalogos/productos-exportacion | |
|[**deleteCamal**](#deletecamal) | **DELETE** /catalogos/camales/{id} | |
|[**deleteEmpaque**](#deleteempaque) | **DELETE** /catalogos/item-empaque/{id} | |
|[**deleteGastoCat**](#deletegastocat) | **DELETE** /catalogos/gasto-categorias/{id} | |
|[**deleteIngresoCat**](#deleteingresocat) | **DELETE** /catalogos/ingreso-categorias/{id} | |
|[**deleteNaviera**](#deletenaviera) | **DELETE** /catalogos/navieras/{id} | |
|[**deleteProdExp**](#deleteprodexp) | **DELETE** /catalogos/productos-exportacion/{id} | |
|[**gastoCategorias**](#gastocategorias) | **GET** /catalogos/gasto-categorias | |
|[**ingresoCategorias**](#ingresocategorias) | **GET** /catalogos/ingreso-categorias | |
|[**itemEmpaque**](#itemempaque) | **GET** /catalogos/item-empaque | |
|[**navieras**](#navieras) | **GET** /catalogos/navieras | |
|[**productosExport**](#productosexport) | **GET** /catalogos/productos-exportacion | |
|[**updateCamal**](#updatecamal) | **PUT** /catalogos/camales/{id} | |
|[**updateEmpaque**](#updateempaque) | **PUT** /catalogos/item-empaque/{id} | |
|[**updateGastoCat**](#updategastocat) | **PUT** /catalogos/gasto-categorias/{id} | |
|[**updateIngresoCat**](#updateingresocat) | **PUT** /catalogos/ingreso-categorias/{id} | |
|[**updateNaviera**](#updatenaviera) | **PUT** /catalogos/navieras/{id} | |
|[**updateProdExp**](#updateprodexp) | **PUT** /catalogos/productos-exportacion/{id} | |

# **camales**
> PagedResponseCamalOrigenEntity camales()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let search: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.camales(
    q,
    search
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **search** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseCamalOrigenEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **createCamal**
> CamalOrigenEntity createCamal(nombreDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    NombreDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let nombreDto: NombreDto; //

const { status, data } = await apiInstance.createCamal(
    nombreDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **nombreDto** | **NombreDto**|  | |


### Return type

**CamalOrigenEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** | Created |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **createEmpaque**
> ItemEmpaqueCatalogoEntity createEmpaque(itemEmpaqueDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    ItemEmpaqueDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let itemEmpaqueDto: ItemEmpaqueDto; //

const { status, data } = await apiInstance.createEmpaque(
    itemEmpaqueDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **itemEmpaqueDto** | **ItemEmpaqueDto**|  | |


### Return type

**ItemEmpaqueCatalogoEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** | Created |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **createGastoCat**
> GastoCategoriaEntity createGastoCat(catalogoNombreCodigoDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    CatalogoNombreCodigoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let catalogoNombreCodigoDto: CatalogoNombreCodigoDto; //

const { status, data } = await apiInstance.createGastoCat(
    catalogoNombreCodigoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **catalogoNombreCodigoDto** | **CatalogoNombreCodigoDto**|  | |


### Return type

**GastoCategoriaEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** | Created |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **createIngresoCat**
> IngresoCategoriaEntity createIngresoCat(catalogoNombreCodigoDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    CatalogoNombreCodigoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let catalogoNombreCodigoDto: CatalogoNombreCodigoDto; //

const { status, data } = await apiInstance.createIngresoCat(
    catalogoNombreCodigoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **catalogoNombreCodigoDto** | **CatalogoNombreCodigoDto**|  | |


### Return type

**IngresoCategoriaEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** | Created |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **createNaviera**
> NavieraEntity createNaviera(nombreDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    NombreDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let nombreDto: NombreDto; //

const { status, data } = await apiInstance.createNaviera(
    nombreDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **nombreDto** | **NombreDto**|  | |


### Return type

**NavieraEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** | Created |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **createProdExp**
> ProductoExportacionEntity createProdExp(catalogoNombreCodigoDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    CatalogoNombreCodigoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let catalogoNombreCodigoDto: CatalogoNombreCodigoDto; //

const { status, data } = await apiInstance.createProdExp(
    catalogoNombreCodigoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **catalogoNombreCodigoDto** | **CatalogoNombreCodigoDto**|  | |


### Return type

**ProductoExportacionEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** | Created |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **deleteCamal**
> deleteCamal()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.deleteCamal(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**number**] |  | defaults to undefined|


### Return type

void (empty response body)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**204** | No Content |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **deleteEmpaque**
> deleteEmpaque()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.deleteEmpaque(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**number**] |  | defaults to undefined|


### Return type

void (empty response body)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**204** | No Content |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **deleteGastoCat**
> deleteGastoCat()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.deleteGastoCat(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**number**] |  | defaults to undefined|


### Return type

void (empty response body)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**204** | No Content |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **deleteIngresoCat**
> deleteIngresoCat()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.deleteIngresoCat(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**number**] |  | defaults to undefined|


### Return type

void (empty response body)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**204** | No Content |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **deleteNaviera**
> deleteNaviera()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.deleteNaviera(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**number**] |  | defaults to undefined|


### Return type

void (empty response body)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**204** | No Content |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **deleteProdExp**
> deleteProdExp()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.deleteProdExp(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**number**] |  | defaults to undefined|


### Return type

void (empty response body)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**204** | No Content |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **gastoCategorias**
> PagedResponseGastoCategoriaEntity gastoCategorias()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let search: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.gastoCategorias(
    q,
    search
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **search** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseGastoCategoriaEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **ingresoCategorias**
> PagedResponseIngresoCategoriaEntity ingresoCategorias()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let search: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.ingresoCategorias(
    q,
    search
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **search** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseIngresoCategoriaEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **itemEmpaque**
> PagedResponseItemEmpaqueCatalogoEntity itemEmpaque()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let search: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.itemEmpaque(
    q,
    search
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **search** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseItemEmpaqueCatalogoEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **navieras**
> PagedResponseNavieraEntity navieras()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let search: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.navieras(
    q,
    search
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **search** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseNavieraEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **productosExport**
> PagedResponseProductoExportacionEntity productosExport()


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let search: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.productosExport(
    q,
    search
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **search** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseProductoExportacionEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateCamal**
> CamalOrigenEntity updateCamal(nombreDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    NombreDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)
let nombreDto: NombreDto; //

const { status, data } = await apiInstance.updateCamal(
    id,
    nombreDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **nombreDto** | **NombreDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**CamalOrigenEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateEmpaque**
> ItemEmpaqueCatalogoEntity updateEmpaque(itemEmpaqueDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    ItemEmpaqueDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)
let itemEmpaqueDto: ItemEmpaqueDto; //

const { status, data } = await apiInstance.updateEmpaque(
    id,
    itemEmpaqueDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **itemEmpaqueDto** | **ItemEmpaqueDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**ItemEmpaqueCatalogoEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateGastoCat**
> GastoCategoriaEntity updateGastoCat(catalogoNombreCodigoDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    CatalogoNombreCodigoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)
let catalogoNombreCodigoDto: CatalogoNombreCodigoDto; //

const { status, data } = await apiInstance.updateGastoCat(
    id,
    catalogoNombreCodigoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **catalogoNombreCodigoDto** | **CatalogoNombreCodigoDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**GastoCategoriaEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateIngresoCat**
> IngresoCategoriaEntity updateIngresoCat(catalogoNombreCodigoDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    CatalogoNombreCodigoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)
let catalogoNombreCodigoDto: CatalogoNombreCodigoDto; //

const { status, data } = await apiInstance.updateIngresoCat(
    id,
    catalogoNombreCodigoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **catalogoNombreCodigoDto** | **CatalogoNombreCodigoDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**IngresoCategoriaEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateNaviera**
> NavieraEntity updateNaviera(nombreDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    NombreDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)
let nombreDto: NombreDto; //

const { status, data } = await apiInstance.updateNaviera(
    id,
    nombreDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **nombreDto** | **NombreDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**NavieraEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateProdExp**
> ProductoExportacionEntity updateProdExp(catalogoNombreCodigoDto)


### Example

```typescript
import {
    CatalogosControllerApi,
    Configuration,
    CatalogoNombreCodigoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CatalogosControllerApi(configuration);

let id: number; // (default to undefined)
let catalogoNombreCodigoDto: CatalogoNombreCodigoDto; //

const { status, data } = await apiInstance.updateProdExp(
    id,
    catalogoNombreCodigoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **catalogoNombreCodigoDto** | **CatalogoNombreCodigoDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**ProductoExportacionEntity**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

