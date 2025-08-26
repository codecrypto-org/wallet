# ESPECIFICACIONES DEL PROYECTO

## 📋 Resumen Ejecutivo

Este proyecto es una **plataforma completa de gestión blockchain** que incluye:

1. **Aplicación Flutter** (`flutter_application_1`) - Gestión de wallets, cuentas y transacciones
2. **Librería Blockchain** (`blockchain_lib`) - Operaciones criptográficas y blockchain
3. **Librería de Base de Datos** (`bdd_lib`) - Persistencia local con SQLite
4. **Aplicación Web** (`web`) - Sistema de autenticación y pagos con deeplinks

---

## 🏗️ Arquitectura del Sistema

### Estructura General
```
flutter-test/
├── flutter_application_1/     # App Flutter principal
├── blockchain_lib/            # Librería de operaciones blockchain
├── bdd_lib/                   # Librería de base de datos
└── web/                       # Aplicación web de autenticación
```

### Tecnologías Utilizadas
- **Frontend**: Flutter, React/Next.js
- **Backend**: Node.js, MongoDB
- **Blockchain**: Ethereum, Solana, Web3Dart
- **Base de Datos**: SQLite (local), MongoDB (web)
- **Autenticación**: JWT, ECDSA signatures

---

## 📱 APLICACIÓN FLUTTER (`flutter_application_1`)

### Propósito
Aplicación móvil para gestionar endpoints, mnemonics, cuentas y transacciones blockchain.

### Funcionalidades Principales

#### 1. Gestión de Endpoints
- **CRUD completo** de endpoints blockchain
- **Campos**: id, name, url, chanId, createdAt
- **Validación** de URLs y formatos

#### 2. Gestión de Mnemonics
- **Almacenamiento seguro** de frases mnemotécnicas
- **Campos**: id, name, mnemonic, passphrase, masterKey, timestamps
- **Generación** de claves maestras

#### 3. Gestión de Cuentas
- **Derivación** de cuentas desde mnemonics
- **Campos**: id, mnemonicId, name, address, derivationIndex, derivationPathPattern
- **Relaciones** con mnemonics (foreign key)

#### 4. Gestión de Transacciones
- **Envío** de transacciones blockchain
- **Campos**: id, fromAccount, toAddress, amount, endpoint, status, timestamps
- **Integración** con servicios blockchain

### Arquitectura Técnica

#### Patrón de Diseño
- **Provider Pattern** para gestión de estado
- **Repository Pattern** para acceso a datos
- **Service Layer** para lógica de negocio

#### Estructura de Código
```
lib/
├── main.dart                  # Punto de entrada
├── models/                    # Modelos de datos
├── providers/                 # Gestión de estado
├── screens/                   # Interfaces de usuario
└── services/                  # Lógica de negocio
```

#### Navegación
- **Sistema de tabs** con 4 secciones principales
- **Navegación jerárquica** entre pantallas
- **Deep linking** para integración externa

---

## 🔗 LIBRERÍA BLOCKCHAIN (`blockchain_lib`)

### Propósito
Proporciona funcionalidades criptográficas y operaciones blockchain para Flutter.

### Características Principales

#### 1. Estándares BIP
- **BIP39**: Generación y validación de mnemonics
- **BIP32**: Wallets jerárquicos deterministas
- **BIP44**: Jerarquía multi-cuenta

#### 2. Soporte Blockchain
- **Ethereum**: Web3Dart integration, transacciones, balances
- **Solana**: RPC integration, transferencias, airdrops
- **BS58**: Codificación/decodificación Base58

#### 3. Operaciones Criptográficas
- **Generación de claves** desde mnemonics
- **Firma digital** de mensajes
- **Validación** de direcciones
- **Derivación** de rutas HD

### API Principal

#### BlockchainService
```dart
class BlockchainService {
  // Mnemonic operations
  String generateMnemonic();
  bool validateMnemonic(String mnemonic);
  Uint8List mnemonicToSeed(String mnemonic);
  
  // Account generation
  Map<String, dynamic> generateAccountFromMnemonic(
    String mnemonic, 
    String path
  );
  
  // Blockchain operations
  Future<String> getEthereumBalance(String address, String endpoint);
  Future<String> transferEthereum(Map<String, dynamic> fromAccount, ...);
  Future<String> getSolanaBalance(String address, String endpoint);
}
```

---

## 🗄️ LIBRERÍA DE BASE DE DATOS (`bdd_lib`)

### Propósito
Abstracción de base de datos SQLite para gestión local de datos blockchain.

### Características

#### 1. Base de Datos SQLite
- **Persistencia local** para aplicaciones móviles
- **Transacciones ACID** para integridad de datos
- **Relaciones** con claves foráneas y CASCADE

#### 2. Modelos de Datos
```dart
// Mnemonic (entidad raíz)
class Mnemonic {
  int? id;
  String name;
  String mnemonic;
  String passphrase;
  String masterKey;
  DateTime createdAt;
  DateTime updatedAt;
}

// Account (relacionada con Mnemonic)
class Account {
  int? id;
  int mnemonicId;  // Foreign key
  String name;
  String address;
  int derivationIndex;
  String derivationPathPattern;
  DateTime createdAt;
}

// Endpoint (independiente)
class Endpoint {
  int? id;
  String name;
  String url;
  String chanId;
  DateTime createdAt;
}

// Balance (relacionada con Account y Endpoint)
class Balance {
  int? id;
  int accountId;   // Foreign key
  int endpointId;  // Foreign key
  String balance;
  DateTime createdAt;
}
```

#### 3. Operaciones CRUD
- **Create**: Crear nuevas entidades
- **Read**: Consultas simples y complejas con JOINs
- **Update**: Actualización con timestamps
- **Delete**: Eliminación con CASCADE automático

#### 4. Repositorios
```dart
class MnemonicRepository {
  Future<int> createNewMnemonic({...});
  Future<List<Mnemonic>> getAllMnemonics();
  Future<Mnemonic?> getMnemonicById(int id);
  Future<void> updateMnemonicWithTimestamp(Mnemonic mnemonic);
  Future<void> deleteMnemonic(int id);
}

class AccountRepository {
  Future<int> createNewAccount({...});
  Future<List<Account>> getAccountsByMnemonicId(int mnemonicId);
  Future<Map<String, dynamic>?> getAccountWithMnemonic(int id);
}

class BalanceRepository {
  Future<List<Map<String, dynamic>>> getAllBalancesWithDetails();
  Future<Map<String, dynamic>?> getBalanceWithDetails(int id);
}
```

---

## 🌐 APLICACIÓN WEB (`web`)

### Propósito
Sistema de autenticación y pagos con integración blockchain y deeplinks.

### Funcionalidades Principales

#### 1. Sistema de Autenticación
- **Login con QR Code** usando wallets Ethereum
- **Verificación ECDSA** de firmas
- **JWT tokens** con expiración configurable
- **MongoDB** para persistencia de sesiones

#### 2. Sistema de Pagos
- **Deeplinks** para transacciones blockchain
- **Webhooks** para confirmación de pagos
- **Monitoreo** de status de transacciones
- **Integración** con APIs blockchain

#### 3. Deep Linking
- **Esquemas**: `login://` y `tx://`
- **Flujos**: Login y Transfer
- **Parámetros** dinámicos y configurables

### Arquitectura Técnica

#### Frontend (React/Next.js)
```typescript
// Componentes principales
- GlobalContext: Estado global de autenticación
- Header: Navegación y estado de usuario
- LoginForm: Generación de QR codes
- Dashboard: Panel principal post-autenticación

// Servicios
- PaymentStatusService: Monitoreo de pagos
- AuthService: Gestión de autenticación
```

#### Backend (Node.js/Next.js)
```typescript
// APIs principales
POST /api/auth/generate-login      // Generar QR de login
GET  /api/auth/check-status/[id]  // Verificar estado
POST /api/auth/verify-signature    // Verificar firma
POST /api/cobrook                  // Confirmar pago exitoso
POST /api/cobroko                  // Registrar pago fallido
GET  /api/checkPaymentStatus       // Verificar status de pago
```

#### Base de Datos (MongoDB)
```javascript
// Colección: login-requests
{
  id: "string",
  domain: "string",
  random: "string (32 bytes hex)",
  timestamp: "number",
  serverAddress: "string",
  signature: "string",
  status: "pending" | "completed",
  userAddress: "string",
  jwt: "string",
  createdAt: "Date",
  expiresAt: "Date",
  completedAt: "Date"
}

// Colección: payment-requests
{
  transactionId: "string",
  from: "string",
  to: "string",
  amount: "string",
  endpoint: "string",
  status: "initiated" | "completed" | "failed",
  createdAt: "Date",
  updatedAt: "Date"
}
```

---

## 🔐 SISTEMA DE AUTENTICACIÓN

### Flujo de Login

#### 1. Generación de QR
```typescript
// Backend genera datos de autenticación
const authData = {
  domain: "example.com",
  random: generateRandomHex(32),
  timestamp: Date.now(),
  serverAddress: serverWallet.address
};

// Firma los datos con clave privada del servidor
const signature = serverWallet.signMessage(authData);

// Crea deeplink
const deepLink = `login://?aleatorio=${random}&timestamp=${timestamp}&address=${serverAddress}&signature=${signature}`;
```

#### 2. Verificación del Cliente
```typescript
// Cliente recibe deeplink y firma el mensaje
const message = random; // Solo el random, con 0x
const clientSignature = clientWallet.signMessage(message);

// Envía verificación al backend
POST /api/auth/verify-signature {
  random: random,
  address: clientAddress,
  signature: clientSignature
}
```

#### 3. Validación y JWT
```typescript
// Backend verifica firma del cliente
const recoveredAddress = ethers.verifyMessage(message, signature);
const isValid = recoveredAddress.toLowerCase() === address.toLowerCase();

if (isValid) {
  // Genera JWT con dirección del cliente
  const jwt = jwt.sign(
    { address: clientAddress },
    JWT_SECRET,
    { expiresIn: '3m' }
  );
  
  // Actualiza estado a 'completed'
  await updateLoginRequest(id, { status: 'completed', jwt });
}
```

### Seguridad
- **Expiración**: 10 minutos para requests, 3 minutos para JWT
- **Verificación ECDSA**: Doble verificación de firmas
- **Timestamps**: Prevención de replay attacks
- **HTTPS**: Obligatorio en producción

---

## 💰 SISTEMA DE PAGOS

### Flujo de Pago

#### 1. Inicio de Pago
```typescript
// Usuario autenticado inicia pago
const paymentData = {
  from: userAddress,
  to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", // Fijo
  amount: "10", // ETH fijo
  endpoint: "http://localhost:8545" // Fijo
};

// Backend registra intento de pago
const transactionId = generateTransactionId();
await createPaymentRequest({
  ...paymentData,
  transactionId,
  status: "initiated"
});
```

#### 2. Generación de Deeplink
```typescript
// Se genera deeplink para la wallet
const paymentDeepLink = `tx://?txType=transfer&from=${from}&to=${to}&amount=${amount}&endpoint=${endpoint}`;

// Usuario es redirigido al deeplink
window.location.href = paymentDeepLink;
```

#### 3. Confirmación de Pago
```typescript
// Wallet procesa transacción
// En caso de éxito, llama a webhook
POST /api/cobrook {
  transactionId: "tx_123...",
  status: "completed"
}

// En caso de fallo, llama a webhook de error
POST /api/cobroko {
  transactionId: "tx_123...",
  status: "failed",
  error: "Insufficient funds"
}
```

### Monitoreo de Status
```typescript
// Frontend monitorea cambios de status
const startStatusMonitoring = (transactionId: string) => {
  const interval = setInterval(async () => {
    const status = await PaymentStatusService.checkStatus(transactionId);
    if (status !== 'initiated') {
      clearInterval(interval);
      updateUI(status);
    }
  }, 5000); // Cada 5 segundos
};
```

---

## 🔗 DEEP LINKING

### Esquemas de URL

#### 1. Esquema de Login
```
login://?aleatorio={random}&timestamp={timestamp}&address={serverAddress}&signature={signature}
```

#### 2. Esquema de Transacción
```
tx://?txType=transfer&from={from}&to={to}&amount={amount}&endpoint={endpoint}
```

### Configuración por Plataforma

#### Android
```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<activity android:name=".MainActivity">
  <intent-filter android:autoVerify="true">
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="login" />
    <data android:scheme="tx" />
  </intent-filter>
</activity>
```

#### iOS
```xml
<!-- ios/Runner/Info.plist -->
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLName</key>
    <string>login</string>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>login</string>
      <string>tx</string>
    </array>
  </dict>
</array>
```

### Testing de Deep Links

#### Android
```bash
adb shell am start -W -a android.intent.action.VIEW \
  -d "tx://?txType=transfer&from=0x123&to=0x456&amount=0.1&endpoint=http://localhost:8545" \
  com.example.flutter_application_1
```

#### iOS Simulator
```bash
xcrun simctl openurl booted "tx://?txType=transfer&from=0x123&to=0x456&amount=0.1&endpoint=http://localhost:8545"
```

---

## 🧪 TESTING Y CALIDAD

### Tests E2E (Playwright)
```typescript
// web/tests/auth-flow.spec.ts
describe('Authentication Flow', () => {
  test('Complete login flow', async () => {
    // 1. Generar QR code
    await page.click('[data-testid="generate-qr"]');
    
    // 2. Verificar QR generado
    await expect(page.locator('[data-testid="qr-code"]')).toBeVisible();
    
    // 3. Simular firma de wallet
    await simulateWalletSignature();
    
    // 4. Verificar redirección al dashboard
    await expect(page.locator('[data-testid="dashboard"]')).toBeVisible();
    
    // 5. Verificar JWT en storage
    const jwt = await page.evaluate(() => localStorage.getItem('jwt'));
    expect(jwt).toBeTruthy();
  });
});
```

### Tests de Librerías
```dart
// blockchain_lib/test/blockchain_lib_test.dart
void main() {
  group('BlockchainService Tests', () {
    test('should generate valid mnemonic', () {
      final service = BlockchainService();
      final mnemonic = service.generateMnemonic();
      expect(service.validateMnemonic(mnemonic), isTrue);
    });
    
    test('should generate Ethereum account', () {
      final service = BlockchainService();
      final mnemonic = service.generateMnemonic();
      final path = service.generateEthereumPath(0);
      final account = service.generateAccountFromMnemonic(mnemonic, path);
      
      expect(account['address'], isNotEmpty);
      expect(account['privateKey'], isNotEmpty);
      expect(account['derivationPath'], equals(path));
    });
  });
}
```

---

## 🚀 DESPLIEGUE Y CONFIGURACIÓN

### Variables de Entorno

#### Web App
```bash
# .env.local
MONGODB_URI=mongodb://localhost:27017
JWT_SECRET=your-super-secret-jwt-key-change-in-production
NODE_ENV=development
```

#### Flutter App
```yaml
# pubspec.yaml
dependencies:
  blockchain_lib:
    path: ../blockchain_lib
  bdd_lib:
    path: ../bdd_lib
  sqflite: ^2.3.2
  path: ^1.8.3
  provider: ^6.0.5
```

### Comandos de Ejecución

#### Web
```bash
cd web
npm install
npm run dev
# Abrir http://localhost:3000
```

#### Flutter
```bash
cd flutter_application_1
flutter pub get
flutter run
```

#### Tests
```bash
# Web tests
cd web
npm run test:e2e

# Flutter tests
cd flutter_application_1
flutter test
```

---

## 📊 MONITOREO Y LOGGING

### Métricas de Sistema
- **Autenticaciones exitosas/fallidas**
- **Transacciones completadas/pendientes/fallidas**
- **Tiempo de respuesta** de APIs
- **Uso de recursos** (CPU, memoria, base de datos)

### Logging
```typescript
// Logging estructurado para debugging
logger.info('Payment initiated', {
  transactionId,
  from: userAddress,
  amount,
  timestamp: new Date().toISOString()
});

logger.error('Payment failed', {
  transactionId,
  error: error.message,
  stack: error.stack
});
```

---

## 🔒 CONSIDERACIONES DE SEGURIDAD

### Mejores Prácticas
1. **Claves privadas**: Nunca almacenar en texto plano
2. **JWT**: Expiración corta y rotación de secretos
3. **HTTPS**: Obligatorio en producción
4. **Rate limiting**: Prevenir ataques de fuerza bruta
5. **Validación**: Verificar todos los inputs del usuario

### Auditoría de Seguridad
- **Verificación de firmas**: Doble validación ECDSA
- **Expiración de tokens**: Timestamps con tolerancia
- **Sanitización de datos**: Prevenir inyección de código
- **Logs de auditoría**: Rastrear todas las operaciones críticas

---

## 📈 ROADMAP Y MEJORAS FUTURAS

### Fase 1 (Completada)
- ✅ Sistema de autenticación básico
- ✅ Gestión de wallets y cuentas
- ✅ Deep linking para login y pagos
- ✅ Integración blockchain básica

### Fase 2 (En Desarrollo)
- 🔄 Monitoreo de status de transacciones
- 🔄 Mejoras en UI/UX
- 🔄 Tests automatizados completos
- 🔄 Documentación técnica

### Fase 3 (Planificada)
- 📋 Soporte para más blockchains
- 📋 Sistema de notificaciones push
- 📋 Dashboard avanzado con analytics
- 📋 Integración con exchanges
- 📋 Sistema de backup y recuperación

---

## 📚 DOCUMENTACIÓN ADICIONAL

### Archivos de Referencia
- `README.md` - Visión general del proyecto
- `blockchain_lib/README.md` - Documentación de la librería blockchain
- `bdd_lib/README.md` - Documentación de la librería de base de datos
- `web/README.md` - Guía de la aplicación web
- `web/PAYMENT_IMPLEMENTATION.md` - Detalles de implementación de pagos
- `web/SETUP.md` - Instrucciones de configuración
- `web/tests/README.md` - Guía de testing E2E

### Contacto y Soporte
- **Repositorio**: Proyecto privado
- **Tecnologías**: Flutter, React, Node.js, MongoDB, SQLite
- **Licencia**: MIT (para librerías públicas)

---

*Documento generado automáticamente basado en la documentación del proyecto*
*Última actualización: Enero 2025*
