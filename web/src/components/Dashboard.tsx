'use client';

import React, { useState, useEffect } from 'react';
import { useGlobalContext } from '../contexts/GlobalContext';
import QRCode from 'react-qr-code';
import { PaymentStatusService, PaymentStatus } from '../services/paymentStatusService';

const Dashboard: React.FC = () => {
  const { user } = useGlobalContext();
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showPaymentQR, setShowPaymentQR] = useState(false);
  const [paymentDeepLink, setPaymentDeepLink] = useState<string>('');
  const [currentTransactionId, setCurrentTransactionId] = useState<string>('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [statusCheckInterval, setStatusCheckInterval] = useState<NodeJS.Timeout | null>(null);
  const [notificationMessage, setNotificationMessage] = useState<string>('');
  const [notificationType, setNotificationType] = useState<'success' | 'error' | 'info'>('info');
  const [showNotification, setShowNotification] = useState(false);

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
      
      // Store transaction ID for status checking
      setCurrentTransactionId(transactionId);
      
      // Generate the deeplink for payment
      const generatedDeepLink = `tx://?txType=transfer&transactionId=${transactionId}&from=${user.address}&to=0x70997970C51812dc3A010C7d01b50e0d17dc79C8&amount=10&endpoint=http://localhost:8545`;
      
      // Store the deeplink and show QR code
      console.log('Generated payment deeplink:', generatedDeepLink);
      setPaymentDeepLink(generatedDeepLink);
      setShowPaymentQR(true);
      console.log('Payment QR should be visible now');
      
      // Start monitoring payment status
      startStatusMonitoring(transactionId);
      
      // Show info message about monitoring
      showNotificationMessage('🔍 Iniciando monitoreo del status del pago...', 'info');
      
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
    setCurrentTransactionId('');
    setPaymentStatus(null);
    setShowNotification(false);
    stopStatusMonitoring();
  };

  const startStatusMonitoring = (transactionId: string) => {
    console.log('Starting status monitoring for transaction:', transactionId);
    
    // Clear any existing interval
    if (statusCheckInterval) {
      console.log('Clearing existing interval before starting new one');
      clearInterval(statusCheckInterval);
      setStatusCheckInterval(null);
    }
    
    // Check status immediately
    console.log('Performing initial status check...');
    checkPaymentStatus(transactionId);
    
    // Set up periodic checking every 5 seconds
    console.log('Setting up interval for every 5 seconds...');
    const interval = setInterval(() => {
      console.log('Interval triggered. ', interval);
      checkPaymentStatus(transactionId);
    }, 5000);
    
    setStatusCheckInterval(interval);
    console.log('Status monitoring started with interval:', interval);
  };

  const stopStatusMonitoring = () => {
    console.log('Stopping status monitoring...');
    console.log('Current interval:', statusCheckInterval);
    
    clearInterval(statusCheckInterval as NodeJS.Timeout);
    if (statusCheckInterval) {
      console.log('Clearing interval...');
      setStatusCheckInterval(null);
      console.log('Interval cleared and set to null');
    } else {
      console.log('No active interval to clear');
    }
    
    setIsCheckingStatus(false);
    console.log('Status monitoring stopped');
  };

  const checkPaymentStatus = async (transactionId: string) => {
    if (!transactionId) return;
    
    try {
      setIsCheckingStatus(true);
      const statusResponse = await PaymentStatusService.checkStatus(transactionId);
      setPaymentStatus(statusResponse.data);
      
      console.log('Payment status received:', statusResponse.data.status);
      
      // If payment is completed, failed, or cancelled, stop monitoring
      if (['completed', 'failed', 'cancelled'].includes(statusResponse.data.status)) {
        console.log('Final status detected, stopping monitoring...', statusCheckInterval);
        clearInterval(statusCheckInterval as NodeJS.Timeout);
        setStatusCheckInterval(null);
        // stopStatusMonitoring();
        
        // Show success message for completed transactions
        if (statusResponse.data.status === 'completed') {
          showNotificationMessage('🎉 ¡Transacción completada exitosamente! El pago ha sido procesado.', 'success');
        } else if (statusResponse.data.status === 'failed') {
          showNotificationMessage('❌ La transacción ha fallado. Por favor, inténtalo de nuevo.', 'error');
        } else if (statusResponse.data.status === 'cancelled') {
          showNotificationMessage('⚠️ La transacción ha sido cancelada.', 'info');
        }
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const showNotificationMessage = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    
    // Auto-hide notification after 5 seconds
    setTimeout(() => {
      setShowNotification(false);
    }, 5000);
  };

  const handleManualStatusCheck = async () => {
    if (!currentTransactionId) {
      showNotificationMessage('No active transaction to check', 'error');
      return;
    }
    await checkPaymentStatus(currentTransactionId);
  };

  // Debug effect to monitor state changes
  useEffect(() => {
    console.log('Dashboard state updated:', { 
      showPaymentQR, 
      paymentDeepLink: paymentDeepLink.substring(0, 50) + '...',
      isProcessingPayment 
    });
  }, [showPaymentQR, paymentDeepLink, isProcessingPayment]);

  // Cleanup effect to clear interval when component unmounts
  useEffect(() => {
    return () => {
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval);
      }
    };
  }, [statusCheckInterval]);

  // Debug effect to monitor statusCheckInterval changes
  useEffect(() => {
    console.log('statusCheckInterval changed:', statusCheckInterval);
  }, [statusCheckInterval]);
   
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Notification Banner */}
      {showNotification && (
        <div className={`mb-6 p-4 rounded-lg border-l-4 ${
          notificationType === 'success' ? 'bg-green-50 border-green-400 text-green-800' :
          notificationType === 'error' ? 'bg-red-50 border-red-400 text-red-800' :
          'bg-blue-50 border-blue-400 text-blue-800'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-lg mr-2">
                {notificationType === 'success' ? '✅' : 
                 notificationType === 'error' ? '❌' : 'ℹ️'}
              </span>
              <span className="font-medium">{notificationMessage}</span>
            </div>
            <button
              onClick={() => setShowNotification(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      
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
                <p className="text-xs text-red-500 mt-2">
                  DEBUG: QR should be visible. DeepLink length: {paymentDeepLink.length}
                </p>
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

              {/* Payment Status Section */}
              {currentTransactionId && (
                <div className="mt-6 bg-blue-50 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-blue-900 mb-3">Payment Status</h4>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-blue-700">Transaction ID:</span>
                      <code className="text-xs text-blue-800 bg-blue-100 px-2 py-1 rounded">
                        {currentTransactionId.substring(0, 20)}...
                      </code>
                    </div>
                    
                    {paymentStatus && (
                      <div className="space-y-2">
                        {/* Status Messages for Final States */}
                        {paymentStatus.status === 'completed' && (
                          <div className="bg-green-100 border border-green-200 rounded-lg p-3 mb-3">
                            <div className="flex items-center">
                              <span className="text-green-600 text-lg mr-2">🎉</span>
                              <div>
                                <p className="text-sm font-semibold text-green-800">¡Transacción Completada!</p>
                                <p className="text-xs text-green-700">El pago ha sido procesado exitosamente</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {paymentStatus.status === 'failed' && (
                          <div className="bg-red-100 border border-red-200 rounded-lg p-3 mb-3">
                            <div className="flex items-center">
                              <span className="text-red-600 text-lg mr-2">❌</span>
                              <div>
                                <p className="text-sm font-semibold text-red-800">Transacción Fallida</p>
                                <p className="text-xs text-red-700">El pago no pudo ser procesado</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {paymentStatus.status === 'cancelled' && (
                          <div className="bg-yellow-100 border border-yellow-200 rounded-lg p-3 mb-3">
                            <div className="flex items-center">
                              <span className="text-yellow-600 text-lg mr-2">⚠️</span>
                              <div>
                                <p className="text-sm font-semibold text-yellow-800">Transacción Cancelada</p>
                                <p className="text-xs text-yellow-700">El pago fue cancelado</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-blue-700">Status:</span>
                          <span className={`text-xs px-2 py-1 rounded font-medium ${
                            paymentStatus.status === 'completed' ? 'bg-green-100 text-green-800' :
                            paymentStatus.status === 'failed' ? 'bg-red-100 text-red-800' :
                            paymentStatus.status === 'cancelled' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {paymentStatus.status.toUpperCase()}
                          </span>
                        </div>
                        
                        {paymentStatus.completedAt && (
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-blue-700">Completed:</span>
                            <span className="text-xs text-blue-800">
                              {new Date(paymentStatus.completedAt).toLocaleString()}
                            </span>
                          </div>
                        )}
                        
                        {paymentStatus.failedAt && (
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-blue-700">Failed:</span>
                            <span className="text-xs text-blue-800">
                              {new Date(paymentStatus.failedAt).toLocaleString()}
                            </span>
                          </div>
                        )}
                        
                        {paymentStatus.error && (
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-blue-700">Error:</span>
                            <span className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                              {paymentStatus.error}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <button
                        onClick={handleManualStatusCheck}
                        disabled={isCheckingStatus}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-3 py-2 rounded text-xs font-medium transition-colors"
                      >
                        {isCheckingStatus ? 'Checking...' : 'Check Status'}
                      </button>
                      
                      {statusCheckInterval && (
                        <button
                          onClick={stopStatusMonitoring}
                          className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded text-xs font-medium transition-colors"
                        >
                          Stop Monitoring
                        </button>
                      )}
                    </div>
                    
                    {statusCheckInterval ? (
                      <p className="text-xs text-blue-600 text-center">
                        🔄 Auto-checking every 5 seconds...
                      </p>
                    ) : paymentStatus && ['completed', 'failed', 'cancelled'].includes(paymentStatus.status) ? (
                      <p className="text-xs text-green-600 text-center">
                        ✅ Monitoreo detenido - Status final alcanzado
                      </p>
                    ) : null}
                    
                    {/* Debug Information */}
                    <div className="mt-3 p-2 bg-gray-100 rounded text-xs">
                      <p className="text-gray-600">
                        <strong>Debug Info:</strong>
                      </p>
                      <p className="text-gray-500">
                        Interval ID: {statusCheckInterval ? statusCheckInterval.toString() : 'null'}
                      </p>
                      <p className="text-gray-500">
                        Monitoring Active: {statusCheckInterval ? 'Yes' : 'No'}
                      </p>
                      <p className="text-gray-500">
                        Current Status: {paymentStatus?.status || 'None'}
                      </p>
                    </div>
                    
                    {/* Debug Buttons */}
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => console.log('Current interval:', statusCheckInterval)}
                        className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded text-xs font-medium transition-colors"
                      >
                        Log Interval
                      </button>
                      <button
                        onClick={() => console.log('Payment status:', paymentStatus)}
                        className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded text-xs font-medium transition-colors"
                      >
                        Log Status
                      </button>
                    </div>
                  </div>
                </div>
              )}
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
