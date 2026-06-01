# ContenedorControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**create5**](#create5) | **POST** /contenedores | |
|[**delete5**](#delete5) | **DELETE** /contenedores/{id} | |
|[**list6**](#list6) | **GET** /contenedores | |
|[**update5**](#update5) | **PUT** /contenedores/{id} | |

# **create5**
> ContenedorEntity create5(createContenedorDto)


### Example

```typescript
import {
    ContenedorControllerApi,
    Configuration,
    CreateContenedorDto
} from './api';

const configuration = new Configuration();
const apiInstance = new ContenedorControllerApi(configuration);

let createContenedorDto: CreateContenedorDto; //

const { status, data } = await apiInstance.create5(
    createContenedorDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createContenedorDto** | **CreateContenedorDto**|  | |


### Return type

**ContenedorEntity**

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

# **delete5**
> delete5()


### Example

```typescript
import {
    ContenedorControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ContenedorControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.delete5(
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

# **list6**
> PagedResponseContenedorEntity list6()


### Example

```typescript
import {
    ContenedorControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new ContenedorControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let codigo: string; // (optional) (default to undefined)
let navieraId: number; // (optional) (default to undefined)
let estado: string; // (optional) (default to undefined)
let desde: string; // (optional) (default to undefined)
let hasta: string; // (optional) (default to undefined)
let desdeEtd: string; // (optional) (default to undefined)
let hastaEtd: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.list6(
    q,
    codigo,
    navieraId,
    estado,
    desde,
    hasta,
    desdeEtd,
    hastaEtd
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **codigo** | [**string**] |  | (optional) defaults to undefined|
| **navieraId** | [**number**] |  | (optional) defaults to undefined|
| **estado** | [**string**] |  | (optional) defaults to undefined|
| **desde** | [**string**] |  | (optional) defaults to undefined|
| **hasta** | [**string**] |  | (optional) defaults to undefined|
| **desdeEtd** | [**string**] |  | (optional) defaults to undefined|
| **hastaEtd** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseContenedorEntity**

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

# **update5**
> ContenedorEntity update5(updateContenedorDto)


### Example

```typescript
import {
    ContenedorControllerApi,
    Configuration,
    UpdateContenedorDto
} from './api';

const configuration = new Configuration();
const apiInstance = new ContenedorControllerApi(configuration);

let id: number; // (default to undefined)
let updateContenedorDto: UpdateContenedorDto; //

const { status, data } = await apiInstance.update5(
    id,
    updateContenedorDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateContenedorDto** | **UpdateContenedorDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**ContenedorEntity**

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

