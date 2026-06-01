# ArchivosControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**create7**](#create7) | **POST** /archivos | |
|[**delete7**](#delete7) | **DELETE** /archivos/{id} | |
|[**listByEntity**](#listbyentity) | **GET** /archivos | |
|[**presign**](#presign) | **POST** /archivos/presign | |

# **create7**
> ArchivoResponse create7(createArchivoDto)


### Example

```typescript
import {
    ArchivosControllerApi,
    Configuration,
    CreateArchivoDto
} from './api';

const configuration = new Configuration();
const apiInstance = new ArchivosControllerApi(configuration);

let createArchivoDto: CreateArchivoDto; //

const { status, data } = await apiInstance.create7(
    createArchivoDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createArchivoDto** | **CreateArchivoDto**|  | |


### Return type

**ArchivoResponse**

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

# **delete7**
> delete7()


### Example

```typescript
import {
    ArchivosControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ArchivosControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.delete7(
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

# **listByEntity**
> Array<ArchivoResponse> listByEntity()


### Example

```typescript
import {
    ArchivosControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ArchivosControllerApi(configuration);

let entityType: string; // (default to undefined)
let entityId: number; // (default to undefined)

const { status, data } = await apiInstance.listByEntity(
    entityType,
    entityId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **entityType** | [**string**] |  | defaults to undefined|
| **entityId** | [**number**] |  | defaults to undefined|


### Return type

**Array<ArchivoResponse>**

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

# **presign**
> PresignResponse presign(presignRequest)


### Example

```typescript
import {
    ArchivosControllerApi,
    Configuration,
    PresignRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new ArchivosControllerApi(configuration);

let presignRequest: PresignRequest; //

const { status, data } = await apiInstance.presign(
    presignRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **presignRequest** | **PresignRequest**|  | |


### Return type

**PresignResponse**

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

