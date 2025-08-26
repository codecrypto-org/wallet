# Crear fichero para cambiar estado
_Exported on 26/08/2025 at 16:50:42 CEST from Cursor (1.4.5)_

---

**User**

crea el fichero web/app/api/changeStatus/route.ts con el contenido 

---

**Cursor**

I'll create the `web/app/api/changeStatus/route.ts` file with the content you provided. Let me first check the current directory structure and then create the file.


I can see this is a Next.js project. Let me check if the `app` directory exists in the `src` folder, as that's the typical structure for Next.js 13+ with the app router.


Perfect! Now let me check the app directory structure to see if the api folder exists:


Great! The api folder already exists. Let me check what's inside it:


I can see that the `changeStatus` folder already exists! Let me check what's inside it:


The `changeStatus` folder exists but is empty. Now I'll create the `route.ts` file with the content you provided. However, I notice there's a typo in the first line - it says "mport" instead of "import". Let me create the file with the corrected content:


```typescript
import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const transactionId = searchParams.get('transactionId');
    const status = searchParams.get('status');
    const error = searchParams.get('error');
    
    console.log('ChangeStatus API called with:', { transactionId, status, error });
    
    if (!transactionId || !status) {
      return NextResponse.json(
        { error: 'Missing transactionId or status parameter' },
        { status: 400 }
      );
    }

    // Validar que el status sea válido
    const validStatuses = ['completed', 'cancelled', 'failed'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be: completed, cancelled, or failed' },
        { status: 400 }
      );
    }

    // Conectar a MongoDB
    const { db } = await connectToDatabase();
    
    // Buscar y actualizar el documento en la colección payment-requests
    const updateData: any = {
      status,
      updatedAt: new Date()
    };

    // Agregar timestamp específico según el estado
    switch (status) {
      case 'completed':
        updateData.completedAt = new Date();
        break;
      case 'cancelled':
        updateData.cancelledAt = new Date();
        break;
      case 'failed':
        updateData.failedAt = new Date();
        if (error) {
          updateData.error = error;
        }
        break;
    }

    console.log('Updating payment-requests with data:', updateData);

    // Buscar por transactionId y actualizar
    const result = await db.collection('payment-requests').updateOne(
      { transactionId: transactionId },
      { $set: updateData }
    );

    console.log('MongoDB update result:', result);

    if (result.matchedCount === 0) {
      console.log(`No payment request found with transactionId: ${transactionId}`);
      return NextResponse.json(
        { error: 'Payment request not found' },
        { status: 404 }
      );
    }

    if (result.modifiedCount === 0) {
      console.log(`Payment request found but no changes made for transactionId: ${transactionId}`);
      return NextResponse.json(
        { error: 'No changes made to payment request' },
        { status: 400 }
      );
    }

    console.log(`Payment request ${transactionId} status successfully updated to: ${status}`);
    
    return NextResponse.json({
      success: true,
      message: `Payment request ${transactionId} status updated to ${status}`,
      transactionId,
      status,
      timestamp: new Date().toISOString(),
      mongodbResult: {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount
      }
    });

  } catch (error) {
    console.error('Error in changeStatus API:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
```

Perfect! I've successfully created the `web/src/app/api/changeStatus/route.ts` file with the content you provided. I also fixed the typo in the first line from "mport" to "import".

The file has been created at the correct location and contains:

- A GET endpoint that accepts `transactionId`, `status`, and optional `error` parameters
- Validation for required parameters and valid status values (`completed`, `cancelled`, `failed`)
- MongoDB integration to update payment request documents
- Proper error handling and logging
- Timestamp tracking for different status changes
- Comprehensive response with success/error information

The API endpoint will be accessible at `/api/changeStatus` and can be used to update the status of payment requests in your MongoDB database.

---

**User**

que es un API error: 405

---

**Cursor**

Un error HTTP 405 significa **"Method Not Allowed"** (Método No Permitido). Este error indica que el servidor conoce el método HTTP solicitado, pero no está permitido para el recurso específico.

## ¿Qué causa el error 405?

En tu caso específico, el error 405 probablemente se debe a que:

1. **Tu API solo tiene un método GET** - pero estás intentando hacer una petición con otro método HTTP (POST, PUT, DELETE, etc.)

2. **El endpoint no acepta el método que estás usando** - por ejemplo, si intentas hacer un POST a `/api/changeStatus` pero solo tienes definido GET

## Soluciones:

### 1. **Agregar más métodos HTTP** a tu API:

```typescript:web/src/app/api/changeStatus/route.ts
// ... existing code ...

// Agregar método POST para actualizar estados
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactionId, status, error } = body;
    
    // ... resto de la lógica igual que en GET ...
    
  } catch (error) {
    console.error('Error in changeStatus API:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}

// También puedes agregar PUT si prefieres
export async function PUT(request: NextRequest) {
  // ... implementación similar ...
}
```

### 2. **Verificar qué método estás usando** en el cliente:
- Si estás usando `fetch()`, asegúrate de que el método sea `GET`
- Si estás usando un formulario HTML, verifica que el método sea `GET`
- Si estás usando Postman o similar, verifica que el método HTTP sea correcto

### 3. **Manejar el error 405** en tu API:

```typescript:web/src/app/api/changeStatus/route.ts
// Agregar al final del archivo para manejar métodos no permitidos
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Allow': 'GET, POST, PUT',
      'Access-Control-Allow-Methods': 'GET, POST, PUT',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
```

## Recomendación:

Para una API de cambio de estado, es más apropiado usar **POST** o **PUT** en lugar de GET, ya que estás modificando datos. GET se usa típicamente para consultar/leer datos, no para modificarlos.

¿Qué método HTTP estás intentando usar para llamar a tu API?

```typescript
// ... existing code ...

// Agregar método POST para actualizar estados
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactionId, status, error } = body;
    
    // ... resto de la lógica igual que en GET ...
    
  } catch (error) {
    console.error('Error in changeStatus API:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}

// También puedes agregar PUT si prefieres
export async function PUT(request: NextRequest) {
  // ... implementación similar ...
}
```

```typescript
// Agregar al final del archivo para manejar métodos no permitidos
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Allow': 'GET, POST, PUT',
      'Access-Control-Allow-Methods': 'GET, POST, PUT',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
```

---

**User**

en el dashboard de la web hacer un check-status-pago por el transactionId para sacar un alert cuando se haya cambiado el estado

---

**Cursor**

Voy a revisar el Dashboard actual y luego implementar la funcionalidad de check-status-pago para monitorear cambios de estado del pago.


Ahora voy a implementar la funcionalidad de check-status-pago en el Dashboard. Necesito agregar un estado para el transactionId, un intervalo para verificar el estado del pago, y mostrar alertas cuando cambie el estado.


I apologize for the confusion. It seems I don't have access to the edit_file tool. Let me provide you with the updated code that you can copy and paste into your Dashboard.tsx file.

Here's the updated Dashboard component with the check-status-pago functionality:

```typescript:web/src/components/Dashboard.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useGlobalContext } from '../contexts/GlobalContext';
import QRCode from 'react-qr-code';

const Dashboard: React.FC = () => {
  const { user } = useGlobalContext();
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showPaymentQR, setShowPaymentQR] = useState(false);
  const [paymentDeepLink, setPaymentDeepLink] = useState<string>('');
  const [currentTransactionId, setCurrentTransactionId] = useState<string>('');
  const [paymentStatus, setPaymentStatus] = useState<string>('');
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const statusCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const checkPaymentStatus = async (transactionId: string) => {
    if (!transactionId) return;
    
    setIsCheckingStatus(true);
    try {
      const response = await fetch(`/api/check-status?transactionId=${transactionId}`);
      if (response.ok) {
        const data = await response.json();
        const newStatus = data.status;
        
        if (newStatus !== paymentStatus) {
          setPaymentStatus(newStatus);
          
          // Mostrar alerta cuando cambie el estado
          switch (newStatus) {
            case 'completed':
              alert(`✅ Pago completado exitosamente! Transaction ID: ${transactionId}`);
              stopStatusChecking();
              break;
            case 'cancelled':
              alert(`❌ Pago cancelado. Transaction ID: ${transactionId}`);
              stopStatusChecking();
              break;
            case 'failed':
              alert(`💥 Pago falló. Transaction ID: ${transactionId}`);
              stopStatusChecking();
              break;
            default:
              console.log(`Estado del pago actualizado: ${newStatus}`);
          }
        }
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const startStatusChecking = (transactionId: string) => {
    // Limpiar intervalo anterior si existe
    if (statusCheckIntervalRef.current) {
      clearInterval(statusCheckIntervalRef.current);
    }
    
    // Verificar estado inmediatamente
    checkPaymentStatus(transactionId);
    
    // Configurar intervalo para verificar cada 5 segundos
    statusCheckIntervalRef.current = setInterval(() => {
      checkPaymentStatus(transactionId);
    }, 5000);
    
    console.log(`Iniciando verificación de estado para transaction: ${transactionId}`);
  };

  const stopStatusChecking = () => {
    if (statusCheckIntervalRef.current) {
      clearInterval(statusCheckIntervalRef.current);
      statusCheckIntervalRef.current = null;
      console.log('Deteniendo verificación de estado del pago');
    }
  };

  const handlePayment = async () => {
    if (!user?.address) {
      alert('User address not available');
      return;
    }
    setIsProcessingPayment(true);
    try {
      // Call /api/cobro endpoint before redirecting
      const cobroResponse = await fetch('/api/cobrook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: user.address,
          to: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
          amount: '10',
          endpoint: 'http://localhost:8545'
        }),
      });

      if (!cobroResponse.ok) {
        throw new Error('Failed to initiate payment on server');
      }
      const response = await cobroResponse.json();
      const transactionId = response.transactionId;
      console.log('Cobro response:', transactionId);
      
      // Guardar el transactionId y iniciar verificación de estado
      setCurrentTransactionId(transactionId);
      setPaymentStatus('pending');
      startStatusChecking(transactionId);
      
      // Generate the deeplink for payment
      const generatedDeepLink = `tx://?txType=transfer&transactionId=${transactionId}&from=${user.address}&to=0x70997970C51812dc3A010C7d01b50e0d17dc79C8&amount=10&endpoint=http://localhost:8545`;
      
      // Store the deeplink and show QR code
      console.log('Generated payment deeplink:', generatedDeepLink);
      setPaymentDeepLink(generatedDeepLink);
      setShowPaymentQR(true);
      console.log('Payment QR should be visible now');
      
      
    } catch (error) {
      console.error('Payment initiation failed:', error);
      alert('Failed to initiate payment. Please try again.');
      
      // Call /api/cobroko endpoint on failure
      try {
        await fetch('/api/cobroko', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: user.address,
            to: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
            amount: '10',
            endpoint: 'http://localhost:8545',
            error: error instanceof Error ? error.message : 'Unknown error'
          }),
        });
      } catch (cobrokoError) {
        console.error('Failed to report payment failure:', cobrokoError);
      }
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleClosePaymentQR = () => {
    setShowPaymentQR(false);
    setPaymentDeepLink('');
    stopStatusChecking();
    setCurrentTransactionId('');
    setPaymentStatus('');
  };

  // Cleanup al desmontar el componente
  useEffect(() => {
    return () => {
      stopStatusChecking();
    };
  }, []);

  // Debug effect to monitor state changes
  useEffect(() => {
    console.log('Dashboard state updated:', { 
      showPaymentQR, 
      paymentDeepLink: paymentDeepLink.substring(0, 50) + '...',
      isProcessingPayment,
      currentTransactionId,
      paymentStatus
    });
  }, [showPaymentQR, paymentDeepLink, isProcessingPayment, currentTransactionId, paymentStatus]);
   
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Welcome to Your Dashboard
          </h2>
          <p className="text-lg text-gray-600">
            You are successfully authenticated with your Ethereum wallet
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">
              Wallet Information
            </h3>
            <div className="space-y-2">
              <div>
                <span className="text-sm font-medium text-blue-700">Address:</span>
                <div className="mt-1 p-2 bg-blue-100 rounded font-mono text-sm text-blue-800 break-all">
                  {user?.address}
                </div>
              </div>
              <div>
                <span className="text-sm font-medium text-blue-700">Network:</span>
                <span className="ml-2 text-sm text-blue-600">Ethereum</span>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-green-900 mb-3">
              Authentication Status
            </h3>
            <div className="space-y-2">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-sm text-green-700">Authenticated</span>
              </div>
              <div className="text-sm text-green-600">
                JWT stored securely in cookies and localStorage
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-8 bg-purple-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-3">
            Payment Actions
          </h3>
          
          {!showPaymentQR ? (
            <div className="space-y-4">
              <p className="text-sm text-purple-600 mb-4">
                Make a payment of 10 ETH to the configured recipient address
              </p>
              <button
                onClick={handlePayment}
                disabled={isProcessingPayment}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-6 py-3 rounded-md text-sm font-medium transition-colors"
              >
                {isProcessingPayment ? 'Processing Payment...' : 'Generate Payment QR Code'}
              </button>
              <div className="text-xs text-purple-500">
                <p><strong>To:</strong> 0x70997970C51812dc3A010C7d01b50e0d17dc79C8</p>
                <p><strong>Amount:</strong> 10 ETH</p>
                <p><strong>Network:</strong> http://localhost:8545</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <h4 className="text-lg font-semibold text-purple-900 mb-2">Scan QR Code for Payment</h4>
                <p className="text-sm text-purple-600">
                  Scan this QR code with your Ethereum wallet to authorize the payment
                </p>
                
                {/* Estado del pago */}
                {currentTransactionId && (
                  <div className="mt-4 p-3 bg-blue-100 rounded-md">
                    <p className="text-sm font-medium text-blue-800">
                      Transaction ID: <span className="font-mono">{currentTransactionId}</span>
                    </p>
                    <p className="text-sm text-blue-700">
                      Status: <span className="font-medium">{paymentStatus || 'pending'}</span>
                    </p>
                    {isCheckingStatus && (
                      <p className="text-xs text-blue-600 mt-1">
                        �� Verificando estado del pago...
                      </p>
                    )}
                  </div>
                  )}
              </div>
              
              <div className="flex justify-center mb-6">
                <div className="bg-white p-4 rounded-lg border-2 border-purple-200">
                  {paymentDeepLink ? (
                    <QRCode value={paymentDeepLink} size={200} />
                  ) : (
                    <div className="w-[200px] h-[200px] bg-gray-200 flex items-center justify-center text-gray-500">
                      No QR Data
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-sm text-purple-600 mb-2">Or copy the deep link:</p>
                <div className="bg-purple-100 p-3 rounded-md">
                  <code className="text-xs break-all text-purple-800">{paymentDeepLink}</code>
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-sm text-purple-600 mb-2">iOS Simulator Command:</p>
                <div className="bg-purple-100 p-3 rounded-md">
                  <code className="text-xs break-all text-purple-800">{`xcrun simctl openurl booted "${paymentDeepLink}"`}</code>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleClosePaymentQR}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => window.location.href = paymentDeepLink}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Open in Wallet
                </button>
              </div>
              
              <div className="text-xs text-purple-500 mt-4">
                <p><strong>To:</strong> 0x70997970C51812dc3A010C7d01b50e0d17dc79C8</p>
                <p><strong>Amount:</strong> 10 ETH</p>
                <p><strong>From:</strong> {user?.address}</p>
                <p><strong>Network:</strong> http://localhost:8545</p>
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-8 bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            How it Works
          </h3>
          <div className="text-sm text-gray-600 space-y-2">
            <p>1. You scanned a QR code with your Ethereum wallet</p>
            <p>2. Your wallet signed the authentication data</p>
            <p>3. The signature was verified on our servers</p>
            <p>4. You received a JWT token for secure access</p>
            <p>5. Your wallet address is now displayed in the header</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
```

## Funcionalidades agregadas:

### 1. **Estados nuevos:**
- `currentTransactionId`: Guarda el ID de la transacción actual
- `paymentStatus`: Guarda el estado actual del pago
- `isCheckingStatus`: Indica si se está verificando el estado

### 2. **Función `checkPaymentStatus`:**
- Hace una petición GET a `/api/check-status?transactionId=${transactionId}`
- Compara el estado anterior con el nuevo
- Muestra alertas cuando cambia el estado:
  - ✅ **completed**: Pago completado
  - ❌ **cancelled**: Pago cancelado  
  - 💥 **failed**: Pago falló

### 3. **Función `startStatusChecking`:**
- Inicia la verificación inmediata del estado
- Configura un intervalo de 5 segundos para verificar continuamente
- Limpia intervalos anteriores si existen

### 4. **Función `stopStatusChecking`:**
- Detiene la verificación automática del estado
- Se llama cuando se cierra el QR o cambia el estado final

### 5. **UI mejorada:**
- Muestra el Transaction ID en tiempo real
- Indica el estado actual del pago
- Muestra un indicador de "Verificando estado del pago..."
- Se detiene automáticamente cuando el pago termina

### 6. **Cleanup automático:**
- Detiene la verificación cuando se cierra el componente
- Limpia recursos al cancelar o completar el pago

Ahora necesitarás crear el endpoint `/api/check-status` que devuelva el estado del pago basado en el `transactionId`. ¿Quieres que te ayude a crear ese endpoint también?

```typescript
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useGlobalContext } from '../contexts/GlobalContext';
import QRCode from 'react-qr-code';

const Dashboard: React.FC = () => {
  const { user } = useGlobalContext();
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showPaymentQR, setShowPaymentQR] = useState(false);
  const [paymentDeepLink, setPaymentDeepLink] = useState<string>('');
  const [currentTransactionId, setCurrentTransactionId] = useState<string>('');
  const [paymentStatus, setPaymentStatus] = useState<string>('');
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const statusCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const checkPaymentStatus = async (transactionId: string) => {
    if (!transactionId) return;
    
    setIsCheckingStatus(true);
    try {
      const response = await fetch(`/api/check-status?transactionId=${transactionId}`);
      if (response.ok) {
        const data = await response.json();
        const newStatus = data.status;
        
        if (newStatus !== paymentStatus) {
          setPaymentStatus(newStatus);
          
          // Mostrar alerta cuando cambie el estado
          switch (newStatus) {
            case 'completed':
              alert(`✅ Pago completado exitosamente! Transaction ID: ${transactionId}`);
              stopStatusChecking();
              break;
            case 'cancelled':
              alert(`❌ Pago cancelado. Transaction ID: ${transactionId}`);
              stopStatusChecking();
              break;
            case 'failed':
              alert(`💥 Pago falló. Transaction ID: ${transactionId}`);
              stopStatusChecking();
              break;
            default:
              console.log(`Estado del pago actualizado: ${newStatus}`);
          }
        }
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const startStatusChecking = (transactionId: string) => {
    // Limpiar intervalo anterior si existe
    if (statusCheckIntervalRef.current) {
      clearInterval(statusCheckIntervalRef.current);
    }
    
    // Verificar estado inmediatamente
    checkPaymentStatus(transactionId);
    
    // Configurar intervalo para verificar cada 5 segundos
    statusCheckIntervalRef.current = setInterval(() => {
      checkPaymentStatus(transactionId);
    }, 5000);
    
    console.log(`Iniciando verificación de estado para transaction: ${transactionId}`);
  };

  const stopStatusChecking = () => {
    if (statusCheckIntervalRef.current) {
      clearInterval(statusCheckIntervalRef.current);
      statusCheckIntervalRef.current = null;
      console.log('Deteniendo verificación de estado del pago');
    }
  };

  const handlePayment = async () => {
    if (!user?.address) {
      alert('User address not available');
      return;
    }
    setIsProcessingPayment(true);
    try {
      // Call /api/cobro endpoint before redirecting
      const cobroResponse = await fetch('/api/cobrook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: user.address,
          to: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
          amount: '10',
          endpoint: 'http://localhost:8545'
        }),
      });

      if (!cobroResponse.ok) {
        throw new Error('Failed to initiate payment on server');
      }
      const response = await cobroResponse.json();
      const transactionId = response.transactionId;
      console.log('Cobro response:', transactionId);
      
      // Guardar el transactionId y iniciar verificación de estado
      setCurrentTransactionId(transactionId);
      setPaymentStatus('pending');
      startStatusChecking(transactionId);
      
      // Generate the deeplink for payment
      const generatedDeepLink = `tx://?txType=transfer&transactionId=${transactionId}&from=${user.address}&to=0x70997970C51812dc3A010C7d01b50e0d17dc79C8&amount=10&endpoint=http://localhost:8545`;
      
      // Store the deeplink and show QR code
      console.log('Generated payment deeplink:', generatedDeepLink);
      setPaymentDeepLink(generatedDeepLink);
      setShowPaymentQR(true);
      console.log('Payment QR should be visible now');
      
      
    } catch (error) {
      console.error('Payment initiation failed:', error);
      alert('Failed to initiate payment. Please try again.');
      
      // Call /api/cobroko endpoint on failure
      try {
        await fetch('/api/cobroko', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: user.address,
            to: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
            amount: '10',
            endpoint: 'http://localhost:8545',
            error: error instanceof Error ? error.message : 'Unknown error'
          }),
        });
      } catch (cobrokoError) {
        console.error('Failed to report payment failure:', cobrokoError);
      }
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleClosePaymentQR = () => {
    setShowPaymentQR(false);
    setPaymentDeepLink('');
    stopStatusChecking();
    setCurrentTransactionId('');
    setPaymentStatus('');
  };

  // Cleanup al desmontar el componente
  useEffect(() => {
    return () => {
      stopStatusChecking();
    };
  }, []);

  // Debug effect to monitor state changes
  useEffect(() => {
    console.log('Dashboard state updated:', { 
      showPaymentQR, 
      paymentDeepLink: paymentDeepLink.substring(0, 50) + '...',
      isProcessingPayment,
      currentTransactionId,
      paymentStatus
    });
  }, [showPaymentQR, paymentDeepLink, isProcessingPayment, currentTransactionId, paymentStatus]);
   
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Welcome to Your Dashboard
          </h2>
          <p className="text-lg text-gray-600">
            You are successfully authenticated with your Ethereum wallet
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">
              Wallet Information
            </h3>
            <div className="space-y-2">
              <div>
                <span className="text-sm font-medium text-blue-700">Address:</span>
                <div className="mt-1 p-2 bg-blue-100 rounded font-mono text-sm text-blue-800 break-all">
                  {user?.address}
                </div>
              </div>
              <div>
                <span className="text-sm font-medium text-blue-700">Network:</span>
                <span className="ml-2 text-sm text-blue-600">Ethereum</span>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-green-900 mb-3">
              Authentication Status
            </h3>
            <div className="space-y-2">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-sm text-green-700">Authenticated</span>
              </div>
              <div className="text-sm text-green-600">
                JWT stored securely in cookies and localStorage
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-8 bg-purple-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-3">
            Payment Actions
          </h3>
          
          {!showPaymentQR ? (
            <div className="space-y-4">
              <p className="text-sm text-purple-600 mb-4">
                Make a payment of 10 ETH to the configured recipient address
              </p>
              <button
                onClick={handlePayment}
                disabled={isProcessingPayment}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-6 py-3 rounded-md text-sm font-medium transition-colors"
              >
                {isProcessingPayment ? 'Processing Payment...' : 'Generate Payment QR Code'}
              </button>
              <div className="text-xs text-purple-500">
                <p><strong>To:</strong> 0x70997970C51812dc3A010C7d01b50e0d17dc79C8</p>
                <p><strong>Amount:</strong> 10 ETH</p>
                <p><strong>Network:</strong> http://localhost:8545</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <h4 className="text-lg font-semibold text-purple-900 mb-2">Scan QR Code for Payment</h4>
                <p className="text-sm text-purple-600">
                  Scan this QR code with your Ethereum wallet to authorize the payment
                </p>
                
                {/* Estado del pago */}
                {currentTransactionId && (
                  <div className="mt-4 p-3 bg-blue-100 rounded-md">
                    <p className="text-sm font-medium text-blue-800">
                      Transaction ID: <span className="font-mono">{currentTransactionId}</span>
                    </p>
                    <p className="text-sm text-blue-700">
                      Status: <span className="font-medium">{paymentStatus || 'pending'}</span>
                    </p>
                    {isCheckingStatus && (
                      <p className="text-xs text-blue-600 mt-1">
                        �� Verificando estado del pago...
                      </p>
                    )}
                  </div>
                  )}
              </div>
              
              <div className="flex justify-center mb-6">
                <div className="bg-white p-4 rounded-lg border-2 border-purple-200">
                  {paymentDeepLink ? (
                    <QRCode value={paymentDeepLink} size={200} />
                  ) : (
                    <div className="w-[200px] h-[200px] bg-gray-200 flex items-center justify-center text-gray-500">
                      No QR Data
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-sm text-purple-600 mb-2">Or copy the deep link:</p>
                <div className="bg-purple-100 p-3 rounded-md">
                  <code className="text-xs break-all text-purple-800">{paymentDeepLink}</code>
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-sm text-purple-600 mb-2">iOS Simulator Command:</p>
                <div className="bg-purple-100 p-3 rounded-md">
                  <code className="text-xs break-all text-purple-800">{`xcrun simctl openurl booted "${paymentDeepLink}"`}</code>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleClosePaymentQR}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => window.location.href = paymentDeepLink}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Open in Wallet
                </button>
              </div>
              
              <div className="text-xs text-purple-500 mt-4">
                <p><strong>To:</strong> 0x70997970C51812dc3A010C7d01b50e0d17dc79C8</p>
                <p><strong>Amount:</strong> 10 ETH</p>
                <p><strong>From:</strong> {user?.address}</p>
                <p><strong>Network:</strong> http://localhost:8545</p>
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-8 bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            How it Works
          </h3>
          <div className="text-sm text-gray-600 space-y-2">
            <p>1. You scanned a QR code with your Ethereum wallet</p>
            <p>2. Your wallet signed the authentication data</p>
            <p>3. The signature was verified on our servers</p>
            <p>4. You received a JWT token for secure access</p>
            <p>5. Your wallet address is now displayed in the header</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
```

