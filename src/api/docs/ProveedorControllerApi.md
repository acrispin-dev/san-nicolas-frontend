# ProveedorControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**_delete**](#_delete) | **DELETE** /proveedores/{id} | |
|[**create**](#create) | **POST** /proveedores | |
|[**list**](#list) | **GET** /proveedores | |
|[**update**](#update) | **PUT** /proveedores/{id} | |

# **_delete**
> _delete()


### Example

```typescript
import {
    ProveedorControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ProveedorControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance._delete(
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

# **create**
> ProveedorEntity create(createProveedorDto)


### Example

```typescript
import {
    ProveedorControllerApi,
    Configuration,
    CreateProveedorDto
} from './api';

const configuration = new Configuration();
const apiInstance = new ProveedorControllerApi(configuration);

let createProveedorDto: CreateProveedorDto; //

const { status, data } = await apiInstance.create(
    createProveedorDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createProveedorDto** | **CreateProveedorDto**|  | |


### Return type

**ProveedorEntity**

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

# **list**
> PagedResponseProveedorEntity list()


### Example

```typescript
import {
    ProveedorControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new ProveedorControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let esCamal: boolean; // (optional) (default to undefined)
let search: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.list(
    q,
    esCamal,
    search
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **esCamal** | [**boolean**] |  | (optional) defaults to undefined|
| **search** | [**string**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseProveedorEntity**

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

# **update**
> ProveedorEntity update(updateProveedorDto)


### Example

```typescript
import {
    ProveedorControllerApi,
    Configuration,
    UpdateProveedorDto
} from './api';

const configuration = new Configuration();
const apiInstance = new ProveedorControllerApi(configuration);

let id: number; // (default to undefined)
let updateProveedorDto: UpdateProveedorDto; //

const { status, data } = await apiInstance.update(
    id,
    updateProveedorDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateProveedorDto** | **UpdateProveedorDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**ProveedorEntity**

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

