import { pesapalService, PesaPalOrderSubmissionParams, PesaPalSubmissionResult } from '../services/pesapal';

export interface PesaPalInitiationParams extends PesaPalOrderSubmissionParams {
  onRedirecting?: (redirectUrl: string, orderTrackingId: string) => void;
  onError: (errorMsg: string) => void;
}

/**
 * Initiates payment via PesaPal API 3.0 secure backend.
 * Returns the hosted payment checkout URL and order tracking identifier.
 */
export async function initiatePesaPalPayment(params: PesaPalInitiationParams): Promise<PesaPalSubmissionResult> {
  try {
    const result = await pesapalService.submitOrder(params);
    if (!result.success || !result.redirectUrl) {
      params.onError(result.error || 'Failed to generate PesaPal checkout URL');
      return result;
    }

    if (params.onRedirecting && result.orderTrackingId) {
      params.onRedirecting(result.redirectUrl, result.orderTrackingId);
    }

    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to initiate PesaPal transaction';
    params.onError(message);
    return { success: false, error: message };
  }
}
