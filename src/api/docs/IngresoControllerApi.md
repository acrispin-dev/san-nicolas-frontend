# IngresoControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**create3**](#create3) | **POST** /ingresos | |
|[**delete3**](#delete3) | **DELETE** /ingresos/{id} | |
|[**list4**](#list4) | **GET** /ingresos | |
|[**update3**](#update3) | **PUT** /ingresos/{id} | |

# **create3**
> IngresoEntity create3(createIngresoDto)


### Example

```typescript
import {
    IngresoControllerApi,
    Configuration,
    CreateIngresoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new IngresoControllerApi(configuration);

let createIngresoDto: CreateIngresoDto; //

const { status, data } = await apiInstance.create3(
    createIngresoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createIngresoDto** | **CreateIngresoDto**|  | |


### Return type

**IngresoEntity**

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

# **delete3**
> delete3()


### Example

```typescript
import {
    IngresoControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new IngresoControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.delete3(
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
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **list4**
> PagedResponseIngresoEntity list4()


### Example

```typescript
import {
    IngresoControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new IngresoControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let categoriaId: number; // (optional) (default to undefined)
let contenedorId: number; // (optional) (default to undefined)
let search: string; // (optional) (default to undefined)
let desde: string; // (optional) (default to undefined)
let hasta: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.list4(
    q,
    categoriaId,
    contenedorId,
    search,
    desde,
    hasta
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **categoriaId** | [**number**] |  | (optional) defaults to undefined|
| **contenedorId** | [**number**] |  | (optional) defaults to undefined|
| **search** | [**string**] |  | (optional) defaults to undefined|
| **desde** | [**string**] |  | (optional) defaults to undefined|
| **hasta** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseIngresoEntity**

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

# **update3**
> IngresoEntity update3(updateIngresoDto)


### Example

```typescript
import {
    IngresoControllerApi,
    Configuration,
    UpdateIngresoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new IngresoControllerApi(configuration);

let id: number; // (default to undefined)
let updateIngresoDto: UpdateIngresoDto; //

const { status, data } = await apiInstance.update3(
    id,
    updateIngresoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateIngresoDto** | **UpdateIngresoDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**IngresoEntity**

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

