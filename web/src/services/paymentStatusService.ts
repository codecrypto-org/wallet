export interface PaymentStatus {
  transactionId: string;
  status: string;
  from: string;
  to: string;
  amount: string;
  endpoint: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  cancelledAt?: string;
  failedAt?: string;
  error?: string;
}

export interface PaymentStatusResponse {
  success: boolean;
  message: string;
  data: PaymentStatus;
}

export class PaymentStatusService {
  private static readonly API_BASE_URL = '/api/checkPaymentStatus';

  /**
   * Verifica el status de un pago usando GET
   * @param transactionId - ID de la transacción
   * @returns Promise con el status del pago
   */
  static async checkStatus(transactionId: string): Promise<PaymentStatusResponse> {
    try {
      const response = await fetch(`${this.API_BASE_URL}?transactionId=${encodeURIComponent(transactionId)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error checking payment status:', error);
      throw error;
    }
  }

  /**
   * Verifica el status de un pago usando POST
   * @param transactionId - ID de la transacción
   * @returns Promise con el status del pago
   */
  static async checkStatusPost(transactionId: string): Promise<PaymentStatusResponse> {
    try {
      const response = await fetch(this.API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ transactionId }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error checking payment status:', error);
      throw error;
    }
  }

  /**
   * Verifica el status de un pago periódicamente hasta que cambie
   * @param transactionId - ID de la transacción
   * @param initialStatus - Status inicial para comparar
   * @param interval - Intervalo en milisegundos (default: 5000ms)
   * @param maxAttempts - Máximo número de intentos (default: 60)
   * @returns Promise que se resuelve cuando el status cambia
   */
  static async waitForStatusChange(
    transactionId: string,
    initialStatus: string,
    interval: number = 5000,
    maxAttempts: number = 60
  ): Promise<PaymentStatusResponse> {
    return new Promise((resolve, reject) => {
      let attempts = 0;
      
      const checkStatus = async () => {
        try {
          attempts++;
          const statusResponse = await this.checkStatus(transactionId);
          
          if (statusResponse.data.status !== initialStatus) {
            resolve(statusResponse);
            return;
          }
          
          if (attempts >= maxAttempts) {
            reject(new Error(`Status did not change after ${maxAttempts} attempts`));
            return;
          }
          
          // Programar siguiente verificación
          setTimeout(checkStatus, interval);
        } catch (error) {
          reject(error);
        }
      };
      
      // Iniciar la primera verificación
      checkStatus();
    });
  }

  /**
   * Obtiene el status actual de un pago
   * @param transactionId - ID de la transacción
   * @returns Promise con el status actual
   */
  static async getCurrentStatus(transactionId: string): Promise<PaymentStatus> {
    const response = await this.checkStatus(transactionId);
    return response.data;
  }
}
