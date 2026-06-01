# InventarioStockControllerApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**stockCamal**](#stockcamal) | **GET** /inventario/stock-camal | |
|[**stockGlobal**](#stockglobal) | **GET** /inventario/stock-global | |

# **stockCamal**
> { [key: string]: any; } stockCamal()


### Example

```typescript
import {
    InventarioStockControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InventarioStockControllerApi(configuration);

let itemId: number; // (default to undefined)
let camalId: number; // (default to undefined)

const { status, data } = await apiInstance.stockCamal(
    itemId,
    camalId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **itemId** | [**number**] |  | defaults to undefined|
| **camalId** | [**number**] |  | defaults to undefined|


### Return type

**{ [key: string]: any; }**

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

# **stockGlobal**
> { [key: string]: any; } stockGlobal()


### Example

```typescript
import {
    InventarioStockControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InventarioStockControllerApi(configuration);

let itemId: number; // (default to undefined)

const { status, data } = await apiInstance.stockGlobal(
    itemId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **itemId** | [**number**] |  | defaults to undefined|


### Return type

**{ [key: string]: any; }**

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

