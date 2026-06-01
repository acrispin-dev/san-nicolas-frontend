# MovimientoControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**crear**](#crear) | **POST** /inventario/movimientos | |
|[**list2**](#list2) | **GET** /inventario/movimientos | |
|[**transferir**](#transferir) | **POST** /inventario/transferencias | |

# **crear**
> crear(createMovimientoDto)


### Example

```typescript
import {
    MovimientoControllerApi,
    Configuration,
    CreateMovimientoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new MovimientoControllerApi(configuration);

let createMovimientoDto: CreateMovimientoDto; //

const { status, data } = await apiInstance.crear(
    createMovimientoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createMovimientoDto** | **CreateMovimientoDto**|  | |


### Return type

void (empty response body)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**204** | No Content |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **list2**
> PagedResponseMovimientoEntity list2()


### Example

```typescript
import {
    MovimientoControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new MovimientoControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let itemId: number; // (optional) (default to undefined)
let camalId: number; // (optional) (default to undefined)
let tipo: 'ENTRADA' | 'SALIDA'; // (optional) (default to undefined)
let desde: string; // (optional) (default to undefined)
let hasta: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.list2(
    q,
    itemId,
    camalId,
    tipo,
    desde,
    hasta
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **itemId** | [**number**] |  | (optional) defaults to undefined|
| **camalId** | [**number**] |  | (optional) defaults to undefined|
| **tipo** | [**&#39;ENTRADA&#39; | &#39;SALIDA&#39;**]**Array<&#39;ENTRADA&#39; &#124; &#39;SALIDA&#39;>** |  | (optional) defaults to undefined|
| **desde** | [**string**] |  | (optional) defaults to undefined|
| **hasta** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseMovimientoEntity**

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

# **transferir**
> transferir(transferenciaDto)


### Example

```typescript
import {
    MovimientoControllerApi,
    Configuration,
    TransferenciaDto
} from './api';

const configuration = new Configuration();
const apiInstance = new MovimientoControllerApi(configuration);

let transferenciaDto: TransferenciaDto; //

const { status, data } = await apiInstance.transferir(
    transferenciaDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **transferenciaDto** | **TransferenciaDto**|  | |


### Return type

void (empty response body)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**204** | No Content |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

