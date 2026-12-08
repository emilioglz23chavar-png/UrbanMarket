# Casos de prueba de UrbanMarket

| ID | Escenario | Entrada | Resultado esperado | Implementación |
|---|---|---|---|---|
| CP01 | Agregar producto | Playera, cantidad 1 | Carrito contiene 1 línea | `Carrito.test.ts` |
| CP02 | Eliminar producto | ID 1 | Carrito vacío | `Carrito.test.ts` |
| CP03 | Modificar cantidad | ID 1, cantidad 3 | Cantidad actualizada a 3 | `Carrito.test.ts` |
| CP04 | Subtotal | $300 × 2 | $600 | `Carrito.test.ts` |
| CP05 | Total/envío | $300 × 4 | Total $1,200 y envío gratis | `Carrito.test.ts` |
| CP06 | Validar stock | Stock 10, cantidad 11 | Error de stock | `Carrito.test.ts` |
| CP07 | Validar cantidad | Cantidad 0 | Error de cantidad | `Carrito.test.ts` |
| CP08 | Validar precio | Precio -5 | Error de precio | `Carrito.test.ts` |
| CP09 | Generar orden | Productos y método de pago | Orden persistida | Endpoint `POST /api/orders` |

Ejecutar con `cd backend && npm test`.
