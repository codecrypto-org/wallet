# API de Verificación de Status de Pago

Esta API permite verificar el status de pagos en la colección `payment_request` de la base de datos MongoDB `ethereum-payments`.

## Endpoints

### GET /api/checkPaymentStatus

Verifica el status de un pago usando query parameters.

**URL:** `/api/checkPaymentStatus?transactionId={transactionId}`

**Parámetros:**
- `transactionId` (query parameter): ID único de la transacción

**Ejemplo de uso:**
```bash
curl "http://localhost:3000/api/checkPaymentStatus?transactionId=tx_1234567890_abc123"
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "message": "Payment request status retrieved successfully",
  "data": {
    "transactionId": "tx_1234567890_abc123",
    "status": "completed",
    "from": "0x1234...",
    "to": "0x5678...",
    "amount": "10",
    "endpoint": "http://localhost:8545",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:01:00.000Z",
    "completedAt": "2024-01-01T00:01:00.000Z"
  }
}
```

### POST /api/checkPaymentStatus

Verifica el status de un pago usando el body de la request.

**URL:** `/api/checkPaymentStatus`

**Body:**
```json
{
  "transactionId": "tx_1234567890_abc123"
}
```

**Ejemplo de uso:**
```bash
curl -X POST "http://localhost:3000/api/checkPaymentStatus" \
  -H "Content-Type: application/json" \
  -d '{"transactionId": "tx_1234567890_abc123"}'
```

## Códigos de Respuesta

- **200 OK**: Status del pago encontrado exitosamente
- **400 Bad Request**: Falta el parámetro `transactionId`
- **404 Not Found**: No se encontró el payment request con el transactionId especificado
- **500 Internal Server Error**: Error interno del servidor

## Estados de Pago

Los pagos pueden tener los siguientes estados:

- **initiated**: Pago iniciado, esperando confirmación
- **completed**: Pago completado exitosamente
- **failed**: Pago falló
- **cancelled**: Pago cancelado

## Campos de Respuesta

### Campos Obligatorios
- `transactionId`: ID único de la transacción
- `status`: Estado actual del pago
- `from`: Dirección Ethereum del remitente
- `to`: Dirección Ethereum del destinatario
- `amount`: Cantidad a transferir
- `endpoint`: Endpoint de la red blockchain
- `createdAt`: Fecha de creación del payment request
- `updatedAt`: Fecha de última actualización

### Campos Opcionales
- `completedAt`: Fecha de completado (si status = "completed")
- `cancelledAt`: Fecha de cancelación (si status = "cancelled")
- `failedAt`: Fecha de fallo (si status = "failed")
- `error`: Mensaje de error (si status = "failed")

## Uso en el Frontend

### Servicio de Status

Se ha creado un servicio `PaymentStatusService` que proporciona métodos para:

```typescript
import { PaymentStatusService } from '../services/paymentStatusService';

// Verificar status una vez
const status = await PaymentStatusService.checkStatus(transactionId);

// Verificar status con POST
const status = await PaymentStatusService.checkStatusPost(transactionId);

// Obtener status actual
const currentStatus = await PaymentStatusService.getCurrentStatus(transactionId);

// Esperar cambio de status
const newStatus = await PaymentStatusService.waitForStatusChange(
  transactionId, 
  'initiated', 
  5000, // intervalo en ms
  60    // máximo intentos
);
```

### Monitoreo Automático

El Dashboard incluye monitoreo automático del status cada 5 segundos:

```typescript
// Iniciar monitoreo
startStatusMonitoring(transactionId);

// Detener monitoreo
stopStatusMonitoring();

// Verificación manual
handleManualStatusCheck();
```

## Base de Datos

La API se conecta a la base de datos MongoDB `ethereum-payments` y busca en la colección `payment_request`.

### Estructura del Documento

```json
{
  "transactionId": "tx_1234567890_abc123",
  "from": "0x1234...",
  "to": "0x5678...",
  "amount": "10",
  "endpoint": "http://localhost:8545",
  "status": "initiated",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Variables de Entorno

- `MONGODB_URI`: URI de conexión a MongoDB (default: `mongodb://localhost:27017`)

## Pruebas

Para probar la API, ejecuta el script de prueba:

```bash
cd web
node test-payment-status.js
```

Este script probará:
1. GET con transactionId válido
2. POST con transactionId válido
3. GET sin transactionId
4. POST sin transactionId

## Integración con el Flujo de Pago

1. **Inicio de Pago**: Se crea un payment request con status "initiated"
2. **Monitoreo**: El frontend inicia monitoreo automático del status
3. **Verificación**: La API permite verificar el status en cualquier momento
4. **Actualización**: Otras APIs pueden actualizar el status (completed, failed, cancelled)
5. **Notificación**: El frontend muestra el status actualizado en tiempo real

## Seguridad

- La API valida que se proporcione un `transactionId`
- Manejo de errores robusto con mensajes descriptivos
- Logging detallado para debugging
- Conexiones a MongoDB se cierran apropiadamente
