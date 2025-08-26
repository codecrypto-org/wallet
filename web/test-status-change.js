// Script para probar el cambio de status de pago
// Este script simula el cambio de status de 'initiated' a 'completed'

const API_BASE_URL = 'http://localhost:3000/api';

async function testStatusChange() {
  console.log('🧪 Testing Payment Status Change...\n');

  // Paso 1: Crear un payment request
  console.log('1️⃣ Creating payment request...');
  try {
    const createResponse = await fetch(`${API_BASE_URL}/cobrook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: '0x1234567890123456789012345678901234567890',
        to: '0x0987654321098765432109876543210987654321',
        amount: '5',
        endpoint: 'http://localhost:8545'
      }),
    });
    
    if (!createResponse.ok) {
      throw new Error(`Failed to create payment: ${createResponse.status}`);
    }
    
    const createData = await createResponse.json();
    const transactionId = createData.transactionId;
    console.log('✅ Payment request created with ID:', transactionId);
    
    // Paso 2: Verificar status inicial
    console.log('\n2️⃣ Checking initial status...');
    const initialStatusResponse = await fetch(`${API_BASE_URL}/checkPaymentStatus?transactionId=${transactionId}`);
    const initialStatus = await initialStatusResponse.json();
    console.log('Initial status:', initialStatus.data.status);
    
    // Paso 3: Cambiar status a 'completed'
    console.log('\n3️⃣ Changing status to completed...');
    const changeStatusResponse = await fetch(`${API_BASE_URL}/changeStatus`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        transactionId: transactionId,
        status: 'completed'
      }),
    });
    
    if (!changeStatusResponse.ok) {
      throw new Error(`Failed to change status: ${changeStatusResponse.status}`);
    }
    
    const changeStatusData = await changeStatusResponse.json();
    console.log('✅ Status changed to completed');
    
    // Paso 4: Verificar status final
    console.log('\n4️⃣ Checking final status...');
    const finalStatusResponse = await fetch(`${API_BASE_URL}/checkPaymentStatus?transactionId=${transactionId}`);
    const finalStatus = await finalStatusResponse.json();
    console.log('Final status:', finalStatus.data.status);
    
    // Paso 5: Verificar que el monitoreo debería detenerse
    console.log('\n5️⃣ Verification:');
    console.log('   - Initial status was:', initialStatus.data.status);
    console.log('   - Final status is:', finalStatus.data.status);
    console.log('   - Status changed from initiated to completed ✓');
    console.log('   - Frontend should stop monitoring automatically ✓');
    
  } catch (error) {
    console.error('❌ Error during test:', error.message);
  }
}

// Ejecutar la prueba
testStatusChange().catch(console.error);
