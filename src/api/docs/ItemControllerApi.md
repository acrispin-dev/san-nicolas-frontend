# ItemControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**create2**](#create2) | **POST** /inventario/items | |
|[**delete2**](#delete2) | **DELETE** /inventario/items/{id} | |
|[**list3**](#list3) | **GET** /inventario/items | |
|[**update2**](#update2) | **PUT** /inventario/items/{id} | |

# **create2**
> ItemEntity create2(createItemDto)


### Example

```typescript
import {
    ItemControllerApi,
    Configuration,
    CreateItemDto
} from './api';

const configuration = new Configuration();
const apiInstance = new ItemControllerApi(configuration);

let createItemDto: CreateItemDto; //

const { status, data } = await apiInstance.create2(
    createItemDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createItemDto** | **CreateItemDto**|  | |


### Return type

**ItemEntity**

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

# **delete2**
> delete2()


### Example

```typescript
import {
    ItemControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ItemControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.delete2(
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

# **list3**
> PagedResponseItemEntity list3()


### Example

```typescript
import {
    ItemControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new ItemControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let prodexpId: number; // (optional) (default to undefined)
let empaqueCatId: number; // (optional) (default to undefined)

const { status, data } = await apiInstance.list3(
    q,
    prodexpId,
    empaqueCatId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **q** | **PaginationQuery** |  | defaults to undefined|
| **prodexpId** | [**number**] |  | (optional) defaults to undefined|
| **empaqueCatId** | [**number**] |  | (optional) defaults to undefined|


### Return type

**PagedResponseItemEntity**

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

# **update2**
> ItemEntity update2(updateItemDto)


### Example

```typescript
import {
    ItemControllerApi,
    Configuration,
    UpdateItemDto
} from './api';

const configuration = new Configuration();
const apiInstance = new ItemControllerApi(configuration);

let id: number; // (default to undefined)
let updateItemDto: UpdateItemDto; //

const { status, data } = await apiInstance.update2(
    id,
    updateItemDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateItemDto** | **UpdateItemDto**|  | |
| **id** | [**number**] |  | defaults to undefined|


### Return type

**ItemEntity**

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

