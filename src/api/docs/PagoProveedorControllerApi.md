# PagoProveedorControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**create1**](#create1) | **POST** /pagos | |
|[**delete1**](#delete1) | **DELETE** /pagos/{id} | |
|[**list1**](#list1) | **GET** /pagos | |
|[**update1**](#update1) | **PUT** /pagos/{id} | |

# **create1**
> PagoProveedorEntity create1(createPagoProveedorDto)


### Example

```typescript
import {
    PagoProveedorControllerApi,
    Configuration,
    CreatePagoProveedorDto
} from './api';

const configuration = new Configuration();
const apiInstance = new PagoProveedorControllerApi(configuration);

let createPagoProveedorDto: CreatePagoProveedorDto; //

const { status, data } = await apiInstance.create1(
    createPagoProveedorDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createPagoProveedorDto** | **CreatePagoProveedorDto**|  | |


### Return type

**PagoProveedorEntity**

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

# **delete1**
> delete1()


### Example

```typescript
import {
    PagoProveedorControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new PagoProveedorControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.delete1(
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

# **list1**
> PagedResponsePagoProveedorEntity list1()


### Example

```typescript
import {
    PagoProveedorControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new PagoProveedorControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let desde: string; // (optional) (default to undefined)
let hasta: string; // (optional) (default to undefined)
let proveedorId: number; // (optional) (default to undefined)
let contenedorId: number; // (optional) (default to undefined)
let estado: 'PENDIENTE' | 'PAGADO'; // (optional) (default to undefined)

const { status, data } = await apiInstance.list1(
    q,
    desde,
    hasta,
    proveedorId,
    contenedorId,
    estado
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
| **estado** | [**&#39;PENDIENTE&#39; | &#39;PAGADO&#39;**]**Array<&#39;PENDIENTE&#39; &#124; &#39;PAGADO&#39;>** |  | (optional) defaults to undefined|


### Return type

**PagedResponsePagoProveedorEntity**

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

# **update1**
> PagoProveedorEntity update1(updatePagoProveedorDto)


### Example

```typescript
import {
    PagoProveedorControllerApi,
    Configuration,
    UpdatePagoProveedorDto
} from './api';

const configuration = new Configuration();
const apiInstance = new PagoProveedorControllerApi(configuration);

let id: number; // (default to undefined)
let updatePagoProveedorDto: UpdatePagoProveedorDto; //

const { status, data } = await apiInstance.update1(
    id,
    updatePagoProveedorDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updatePagoProveedorDto** | **UpdatePagoProveedorDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**PagoProveedorEntity**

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

