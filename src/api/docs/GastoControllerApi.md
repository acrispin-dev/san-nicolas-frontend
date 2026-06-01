# GastoControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**create4**](#create4) | **POST** /gastos | |
|[**delete4**](#delete4) | **DELETE** /gastos/{id} | |
|[**list5**](#list5) | **GET** /gastos | |
|[**update4**](#update4) | **PUT** /gastos/{id} | |

# **create4**
> GastoEntity create4(createGastoDto)


### Example

```typescript
import {
    GastoControllerApi,
    Configuration,
    CreateGastoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new GastoControllerApi(configuration);

let createGastoDto: CreateGastoDto; //

const { status, data } = await apiInstance.create4(
    createGastoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createGastoDto** | **CreateGastoDto**|  | |


### Return type

**GastoEntity**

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

# **delete4**
> delete4()


### Example

```typescript
import {
    GastoControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new GastoControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.delete4(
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

# **list5**
> PagedResponseGastoEntity list5()


### Example

```typescript
import {
    GastoControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new GastoControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let desde: string; // (optional) (default to undefined)
let hasta: string; // (optional) (default to undefined)
let proveedorId: number; // (optional) (default to undefined)
let contenedorId: number; // (optional) (default to undefined)
let categoriaId: number; // (optional) (default to undefined)
let moneda: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.list5(
    q,
    desde,
    hasta,
    proveedorId,
    contenedorId,
    categoriaId,
    moneda
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **desde** | [**string**] |  | (optional) defaults to undefined|
| **hasta** | [**string**] |  | (optional) defaults to undefined|
| **proveedorId** | [**number**] |  | (optional) defaults to undefined|
| **contenedorId** | [**number**] |  | (optional) defaults to undefined|
| **categoriaId** | [**number**] |  | (optional) defaults to undefined|
| **moneda** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseGastoEntity**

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

# **update4**
> GastoEntity update4(updateGastoDto)


### Example

```typescript
import {
    GastoControllerApi,
    Configuration,
    UpdateGastoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new GastoControllerApi(configuration);

let id: number; // (default to undefined)
let updateGastoDto: UpdateGastoDto; //

const { status, data } = await apiInstance.update4(
    id,
    updateGastoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateGastoDto** | **UpdateGastoDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**GastoEntity**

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

