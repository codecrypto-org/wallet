// Script de prueba para la API de verificación de status de pago
// Ejecutar con: node test-payment-status.js

const API_BASE_URL = 'http://localhost:3000/api';

async function testPaymentStatusAPI() {
  console.log('🧪 Testing Payment Status API...\n');

  // Test 1: Verificar status con GET
  console.log('1️⃣ Testing GET /api/checkPaymentStatus');
  try {
    const transactionId = 'test_tx_123';
    const response = await fetch(`${API_BASE_URL}/checkPaymentStatus?transactionId=${transactionId}`);
    const data = await response.json();
    
    console.log('Status Code:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (response.status === 404) {
      console.log('✅ Expected 404 for non-existent transaction\n');
    } else {
      console.log('❌ Unexpected response\n');
    }
  } catch (error) {
    console.error('❌ Error testing GET:', error.message);
  }

  // Test 2: Verificar status con POST
  console.log('2️⃣ Testing POST /api/checkPaymentStatus');
  try {
    const transactionId = 'test_tx_456';
    const response = await fetch(`${API_BASE_URL}/checkPaymentStatus`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ transactionId }),
    });
    const data = await response.json();
    
    console.log('Status Code:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (response.status === 404) {
      console.log('✅ Expected 404 for non-existent transaction\n');
    } else {
      console.log('❌ Unexpected response\n');
    }
  } catch (error) {
    console.error('❌ Error testing POST:', error.message);
  }

  // Test 3: Verificar sin transactionId (GET)
  console.log('3️⃣ Testing GET without transactionId (should return 400)');
  try {
    const response = await fetch(`${API_BASE_URL}/checkPaymentStatus`);
    const data = await response.json();
    
    console.log('Status Code:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (response.status === 400) {
      console.log('✅ Expected 400 for missing transactionId\n');
    } else {
      console.log('❌ Unexpected response\n');
    }
  } catch (error) {
    console.error('❌ Error testing GET without transactionId:', error.message);
  }

  // Test 4: Verificar sin transactionId (POST)
  console.log('4️⃣ Testing POST without transactionId (should return 400)');
  try {
    const response = await fetch(`${API_BASE_URL}/checkPaymentStatus`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    const data = await response.json();
    
    console.log('Status Code:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (response.status === 400) {
      console.log('✅ Expected 400 for missing transactionId\n');
    } else {
      console.log('❌ Unexpected response\n');
    }
  } catch (error) {
    console.error('❌ Error testing POST without transactionId:', error.message);
  }

  console.log('🏁 Testing completed!');
}

// Ejecutar las pruebas
testPaymentStatusAPI().catch(console.error);
