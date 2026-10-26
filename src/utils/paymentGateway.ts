import { paymentConfigService } from '../services/paymentConfig';

declare global {
  interface Window {
    FlutterwaveCheckout?: (options: any) => void;
  }
}

export interface PaymentInitiationParams {
  orderNumber: string;
  totalAmount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  currency?: string;
  onSuccess: (paymentData: { transactionReference: string; gateway: string; details: any }) => void;
  onError: (errorMsg: string) => void;
  onCancel: () => void;
}

export const initiateFlutterwavePayment = (params: PaymentInitiationParams): void => {
  const config = paymentConfigService.getPaymentConfig().flutterwave;

  const txRef = `FLW-${params.orderNumber}-${Date.now()}`;
  const effectiveKey = config.publicKey.trim() || 'FLWPUBK_TEST-SANDBOX_DEMO_KEY-X';

  // Check if Flutterwave SDK is loaded
  if (typeof window !== 'undefined' && typeof window.FlutterwaveCheckout === 'function' && !effectiveKey.includes('SANDBOX_DEMO_KEY')) {
    try {
      window.FlutterwaveCheckout({
        public_key: effectiveKey,
        tx_ref: txRef,
        amount: params.totalAmount,
        currency: params.currency || 'UGX',
        payment_options: 'mobilemoneyuganda,card,ussd,banktransfer',
        customer: {
          email: params.customerEmail || 'athlete@sportech.ug',
          phone_number: params.customerPhone,
          name: params.customerName,
        },
        customizations: {
          title: 'Sportech Athlete Shop Uganda',
          description: `Payment for Order ${params.orderNumber}`,
          logo: `${window.location.origin}/assets/aistudio/Sportech_Athlete_Shop_NoBG_2dc49ed1.png`,
        },
        callback: (data: any) => {
          console.log('Flutterwave payment completed:', data);
          if (data.status === 'successful' || data.status === 'completed') {
            params.onSuccess({
              transactionReference: data.transaction_id ? String(data.transaction_id) : (data.tx_ref || txRef),
              gateway: 'flutterwave',
              details: data,
            });
          } else {
            params.onError(data.message || 'Payment was not completed successfully.');
          }
        },
        onclose: () => {
          params.onCancel();
        },
      });
      return;
    } catch (err) {
      console.warn('FlutterwaveCheckout initialization error, falling back to simulated sandbox:', err);
    }
  }

  // If in sandbox demo mode or offline script, open built-in interactive simulator modal
  simulateSandboxMoMoPayment(params, txRef);
};

// Interactive simulated MoMo prompt for developer and owner testing before live credentials
const simulateSandboxMoMoPayment = (params: PaymentInitiationParams, txRef: string) => {
  // Create an interactive overlay
  const overlay = document.createElement('div');
  overlay.id = 'sportech-sandbox-modal';
  overlay.className = 'fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 animate-in fade-in duration-200';

  overlay.innerHTML = `
    <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-left font-sans text-slate-900 relative">
      <div class="flex items-center justify-between pb-4 border-b border-slate-100">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-[#245BFF] text-white flex items-center justify-center font-black text-sm">
            FW
          </div>
          <div>
            <h3 class="text-sm font-bold text-slate-900">Flutterwave · Uganda MoMo</h3>
            <span class="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              Demo Test Environment
            </span>
          </div>
        </div>
        <button id="close-sandbox-btn" class="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 cursor-pointer">✕</button>
      </div>

      <div class="py-5 space-y-4">
        <div class="p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl space-y-1">
          <div class="text-[11px] font-semibold text-blue-700 uppercase tracking-wider">Simulated USSD Push to Customer Phone</div>
          <div class="text-xs text-slate-600">
            Payment request for <span class="font-bold text-slate-900">USh ${params.totalAmount.toLocaleString()}</span> sent to <span class="font-bold text-slate-900">${params.customerPhone || 'Customer Phone'}</span>.
          </div>
        </div>

        <div class="space-y-2">
          <label class="text-xs font-bold text-slate-700">Select Test Result:</label>
          <div class="grid grid-cols-2 gap-2 text-xs font-bold">
            <button id="approve-test-btn" class="p-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer shadow-sm text-center">
              ✓ Approve (Simulate PIN)
            </button>
            <button id="decline-test-btn" class="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-all cursor-pointer text-center">
              ✕ Cancel / Insufficient
            </button>
          </div>
        </div>

        <p class="text-[11px] text-slate-400 leading-tight">
          ℹ️ When your live Flutterwave Public Key is entered in the Admin Console, customers will receive the real mobile prompt directly on their phone screen.
        </p>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const cleanup = () => {
    const el = document.getElementById('sportech-sandbox-modal');
    if (el) el.remove();
  };

  document.getElementById('close-sandbox-btn')?.addEventListener('click', () => {
    cleanup();
    params.onCancel();
  });

  document.getElementById('decline-test-btn')?.addEventListener('click', () => {
    cleanup();
    params.onError('Transaction declined by user in test environment.');
  });

  document.getElementById('approve-test-btn')?.addEventListener('click', () => {
    cleanup();
    params.onSuccess({
      transactionReference: txRef,
      gateway: 'flutterwave_test',
      details: {
        status: 'successful',
        amount: params.totalAmount,
        currency: 'UGX',
        customerPhone: params.customerPhone,
        paymentType: 'mobilemoneyuganda',
      },
    });
  });
};
