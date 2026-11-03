/**
 * PesaPal API 3.0 Client Service
 * Interacts with the backend proxy routes to initiate hosted checkout,
 * poll authoritative transaction status, and register IPN webhooks.
 */

export interface PesaPalServerConfig {
  enabled: boolean;
  environment: 'sandbox' | 'production';
  credentialsConfigured: boolean;
  ipnConfigured: boolean;
  ipnId?: string;
  ipnUrl?: string;
  callbackUrl?: string;
  currency: string;
  supportedNetworks: string[];
}

export interface PesaPalOrderSubmissionParams {
  orderNumber: string;
  totalAmount: number;
  currency?: string;
  deliveryFee?: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  district: string;
  fulfillmentType: 'delivery' | 'pickup';
  pickupLocationId?: string;
  customerId?: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal?: number;
    [key: string]: any;
  }>;
}

export interface PesaPalSubmissionResult {
  success: boolean;
  redirectUrl?: string;
  orderTrackingId?: string;
  merchantReference?: string;
  amount?: number;
  currency?: string;
  error?: string;
}

export interface PesaPalStatusResult {
  success: boolean;
  paymentStatus: 'pending_payment' | 'paid' | 'failed' | 'cancelled';
  statusDescription: string;
  statusCode?: number;
  confirmationCode?: string;
  paymentMethod?: string;
  amount?: number;
  currency?: string;
  createdDate?: string;
  error?: string;
}

async function safeParseJson<T = any>(response: Response): Promise<T | null> {
  try {
    const text = await response.text();
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null;
  }
}

export const pesapalService = {
  /**
   * Fetch current PesaPal public configuration and health status from backend (paused for maintenance)
   */
  async getConfig(): Promise<PesaPalServerConfig> {
    return {
      enabled: false,
      environment: 'sandbox',
      credentialsConfigured: false,
      ipnConfigured: false,
      ipnId: '',
      ipnUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/api/pesapal/ipn`,
      callbackUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/api/pesapal/callback`,
      currency: 'UGX',
      supportedNetworks: ['MTN Mobile Money', 'Airtel Money'],
    };
  },

  /**
   * Submit an order to PesaPal API 3.0 via the secure server proxy (paused)
   */
  async submitOrder(_params: PesaPalOrderSubmissionParams): Promise<PesaPalSubmissionResult> {
    return {
      success: false,
      error: 'PesaPal gateway is temporarily paused. Please use Option 1 (Merchant Till Code) to complete your order.',
    };
  },

  /**
   * Authoritatively verify transaction status with PesaPal API 3.0 via the secure server proxy
   */
  async checkStatus(orderTrackingId: string, merchantReference?: string): Promise<PesaPalStatusResult> {
    try {
      const params = new URLSearchParams({ orderTrackingId });
      if (merchantReference) {
        params.append('merchantReference', merchantReference);
      }

      const response = await fetch(`/api/pesapal/status?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      const data = await safeParseJson<any>(response);
      if (!response.ok || !data?.success) {
        return {
          success: false,
          paymentStatus: 'pending_payment',
          statusDescription: data?.error || 'Pending verification',
          error: data?.error,
        };
      }

      return {
        success: true,
        paymentStatus: data.paymentStatus,
        statusDescription: data.statusDescription,
        statusCode: data.statusCode,
        confirmationCode: data.confirmationCode,
        paymentMethod: data.paymentMethod,
        amount: data.amount,
        currency: data.currency,
        createdDate: data.createdDate,
      };
    } catch (err: unknown) {
      console.error('[PesaPal Service] Status query failed:', err);
      return {
        success: false,
        paymentStatus: 'pending_payment',
        statusDescription: 'Failed to reach payment verification server',
        error: err instanceof Error ? err.message : 'Unknown status query error',
      };
    }
  },

  /**
   * Register IPN URL endpoint with PesaPal API 3.0 (Admin action)
   */
  async registerIpn(
    consumerKey?: string,
    consumerSecret?: string,
    customUrl?: string,
    environment?: 'sandbox' | 'production'
  ): Promise<{ success: boolean; ipn_id?: string; url?: string; created_date?: string; environment?: string; error?: string }> {
    try {
      const response = await fetch('/api/pesapal/register-ipn', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ consumerKey, consumerSecret, customUrl, environment }),
      });

      const data = await safeParseJson<any>(response);
      return (
        data || {
          success: false,
          error: `Server responded with status ${response.status}`,
        }
      );
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to register IPN',
      };
    }
  },

  /**
   * List existing registered IPN URLs from PesaPal
   */
  async listIpns(
    consumerKey?: string,
    consumerSecret?: string,
    environment?: 'sandbox' | 'production'
  ): Promise<{ success: boolean; ipns?: Array<{ url: string; created_date: string; ipn_id: string }>; environment?: string; error?: string }> {
    try {
      const response = await fetch('/api/pesapal/list-ipns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ consumerKey, consumerSecret, environment }),
      });

      const data = await safeParseJson<any>(response);
      return (
        data || {
          success: false,
          error: `Server responded with status ${response.status}`,
        }
      );
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to fetch registered IPNs',
      };
    }
  },

  /**
   * Test and verify credentials without registering an IPN URL
   */
  async verifyCredentials(
    consumerKey: string,
    consumerSecret: string,
    environment: 'sandbox' | 'production' = 'sandbox'
  ): Promise<{ success: boolean; environment?: string; message?: string; error?: string }> {
    try {
      const response = await fetch('/api/pesapal/verify-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ consumerKey, consumerSecret, environment }),
      });

      const data = await safeParseJson<any>(response);
      return (
        data || {
          success: false,
          error: `Server responded with status ${response.status}`,
        }
      );
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Network error verifying credentials',
      };
    }
  },

  /**
   * Save and verify credentials on the backend server
   */
  async saveCredentials(
    consumerKey: string,
    consumerSecret: string,
    environment: 'sandbox' | 'production' = 'sandbox'
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch('/api/pesapal/save-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ consumerKey, consumerSecret, environment }),
      });

      const data = await safeParseJson<any>(response);
      return (
        data || {
          success: false,
          error: `Server responded with status ${response.status}`,
        }
      );
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to save credentials',
      };
    }
  },
};
