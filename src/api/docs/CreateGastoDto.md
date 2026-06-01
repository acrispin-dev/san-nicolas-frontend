# CreateGastoDto


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**fecha** | **string** |  | [default to undefined]
**categoriaId** | **number** |  | [default to undefined]
**descripcion** | **string** |  | [default to undefined]
**monto** | **number** |  | [default to undefined]
**moneda** | **string** |  | [default to undefined]
**proveedorId** | **number** |  | [optional] [default to undefined]
**contenedorId** | **number** |  | [optional] [default to undefined]
**movimientos** | [**Array&lt;GastoMovimientoDto&gt;**](GastoMovimientoDto.md) |  | [optional] [default to undefined]

## Example

```typescript
import { CreateGastoDto } from './api';

const instance: CreateGastoDto = {
    fecha,
    categoriaId,
    descripcion,
    monto,
    moneda,
    proveedorId,
    contenedorId,
    movimientos,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
