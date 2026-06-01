# CamalOrigenControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**create6**](#create6) | **POST** /camales | |
|[**delete6**](#delete6) | **DELETE** /camales/{id} | |
|[**list7**](#list7) | **GET** /camales | |
|[**update6**](#update6) | **PUT** /camales/{id} | |

# **create6**
> CamalOrigenEntity create6(createCamalDto)


### Example

```typescript
import {
    CamalOrigenControllerApi,
    Configuration,
    CreateCamalDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CamalOrigenControllerApi(configuration);

let createCamalDto: CreateCamalDto; //

const { status, data } = await apiInstance.create6(
    createCamalDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createCamalDto** | **CreateCamalDto**|  | |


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

# **delete6**
> delete6()


### Example

```typescript
import {
    CamalOrigenControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new CamalOrigenControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.delete6(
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

# **list7**
> PagedResponseCamalOrigenEntity list7()


### Example

```typescript
import {
    CamalOrigenControllerApi,
    Configuration,
    PaginationQuery
} from './api';

const configuration = new Configuration();
const apiInstance = new CamalOrigenControllerApi(configuration);

let q: PaginationQuery; // (default to undefined)
let search: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.list7(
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

# **update6**
> CamalOrigenEntity update6(updateCamalDto)


### Example

```typescript
import {
    CamalOrigenControllerApi,
    Configuration,
    UpdateCamalDto
} from './api';

const configuration = new Configuration();
const apiInstance = new CamalOrigenControllerApi(configuration);

let id: number; // (default to undefined)
let updateCamalDto: UpdateCamalDto; //

const { status, data } = await apiInstance.update6(
    id,
    updateCamalDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateCamalDto** | **UpdateCamalDto**|  | |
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

