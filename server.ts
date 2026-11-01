import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

function updateEnvFile(updates: Record<string, string>) {
  const envPath = path.resolve(process.cwd(), '.env');
  let currentContent = '';
  try {
    if (fs.existsSync(envPath)) {
      currentContent = fs.readFileSync(envPath, 'utf8');
    }
  } catch (e) {
    console.warn('Could not read existing .env:', e);
  }

  const lines = currentContent ? currentContent.split('\n') : [];
  const keysToUpdate = Object.keys(updates);
  const foundKeys = new Set<string>();

  const newLines = lines.map((line) => {
    const match = line.match(/^\s*([A-Za-z_0-9]+)\s*=/);
    if (match && updates[match[1]] !== undefined) {
      foundKeys.add(match[1]);
      return `${match[1]}="${updates[match[1]]}"`;
    }
    return line;
  });

  for (const k of keysToUpdate) {
    if (!foundKeys.has(k)) {
      newLines.push(`${k}="${updates[k]}"`);
    }
    process.env[k] = updates[k];
  }

  try {
    fs.writeFileSync(envPath, newLines.join('\n').trim() + '\n', 'utf8');
    console.log('[Server Config] Server .env updated with keys:', keysToUpdate.join(', '));
  } catch (err) {
    console.warn('[Server Config] Warning writing .env file:', err);
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Server authoritative order store (eliminates unauthenticated Firestore write errors)
interface ServerOrderRecord {
  orderNumber: string;
  totalAmount: number;
  currency: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  district: string;
  fulfillmentType: string;
  paymentMethod: string;
  paymentStatus: 'pending_payment' | 'paid' | 'failed' | 'cancelled';
  orderStatus: string;
  transactionReference?: string;
  orderTrackingId?: string;
  confirmationCode?: string;
  createdAt: string;
  updatedAt: string;
}

const serverOrdersStore = new Map<string, ServerOrderRecord>();

// In-memory payment config defaults
const paymentSettings = {
  directMoMo: {
    enabled: true,
    mtnMerchantCode: process.env.MTN_MERCHANT_CODE || '848539912',
    mtnAccountName: 'SPORTECH ATHLETE SHOP',
    airtelMerchantCode: process.env.AIRTEL_MERCHANT_CODE || '7271163',
    airtelAccountName: 'SPORTECH ATHLETE SHOP',
    instructions:
      'Dial *165*3# for MTN MoMoPay or *185*9# for Airtel Pay. Enter the Merchant Code and exact amount. Once confirmed, enter your Telco Transaction ID below.',
  },
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuration
const PESAPAL_CONFIG = {
  get environment(): 'sandbox' | 'production' {
    return (process.env.PESAPAL_ENVIRONMENT === 'production' ? 'production' : 'sandbox');
  },
  get baseUrl(): string {
    return this.environment === 'production'
      ? 'https://pay.pesapal.com/v3'
      : 'https://cybqa.pesapal.com/pesapalv3';
  },
  get consumerKey(): string {
    return process.env.PESAPAL_CONSUMER_KEY || '';
  },
  get consumerSecret(): string {
    return process.env.PESAPAL_CONSUMER_SECRET || '';
  },
  get ipnId(): string {
    return process.env.PESAPAL_IPN_ID || '';
  },
  get appUrl(): string {
    return process.env.APP_URL || '';
  },
};

// In-memory token cache
interface TokenCache {
  token: string | null;
  expiresAt: number; // epoch ms
}

const tokenCache: TokenCache = {
  token: null,
  expiresAt: 0,
};

function cleanKeyString(val?: string): string {
  if (!val) return '';
  let str = String(val)
    .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '') // remove invisible zero-width and non-breaking spaces
    .replace(/[\r\n\t]/g, '') // remove line breaks & tabs
    .trim();
  // Strip common label prefixes like "Consumer Key:" or "Secret:" if user accidentally copied them
  str = str.replace(/^(?:consumer[\s_-]?(?:key|secret)|key|secret)[:=\s]+/i, '').trim();
  // Strip accidental surrounding quotes
  str = str.replace(/^["'`]|["'`]$/g, '').trim();
  return str;
}

interface AuthTokenResult {
  token: string;
  environment: 'sandbox' | 'production';
}

/**
 * Obtain or reuse cached PesaPal API 3.0 Bearer token with intelligent Sandbox & Production auto-fallback
 */
async function getPesaPalAuthTokenWithFallback(
  overrideKey?: string,
  overrideSecret?: string,
  preferredEnv?: 'sandbox' | 'production'
): Promise<AuthTokenResult> {
  const consumerKey = cleanKeyString(overrideKey || PESAPAL_CONFIG.consumerKey);
  const consumerSecret = cleanKeyString(overrideSecret || PESAPAL_CONFIG.consumerSecret);

  if (!consumerKey || !consumerSecret) {
    throw new Error('PesaPal credentials missing. Please enter your Consumer Key and Consumer Secret.');
  }

  const primaryEnv: 'sandbox' | 'production' = preferredEnv || PESAPAL_CONFIG.environment;
  const secondaryEnv: 'sandbox' | 'production' = primaryEnv === 'sandbox' ? 'production' : 'sandbox';

  const tryAuth = async (env: 'sandbox' | 'production'): Promise<string> => {
    const baseUrl = env === 'production' ? 'https://pay.pesapal.com/v3' : 'https://cybqa.pesapal.com/pesapalv3';
    const url = `${baseUrl}/api/Auth/RequestToken`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        consumer_key: consumerKey,
        consumer_secret: consumerSecret,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let cleanMsg = errorText;
      try {
        const p = JSON.parse(errorText);
        if (p.code === 'invalid_consumer_key_or_secret_provided') {
          cleanMsg = 'invalid_consumer_key_or_secret_provided (PesaPal rejected this Consumer Key and Consumer Secret combination)';
        } else if (p.message && p.message.trim()) {
          cleanMsg = p.message;
        } else if (p.error?.message) {
          cleanMsg = p.error.message;
        } else if (p.error_type) {
          cleanMsg = `${p.error_type}: ${p.code || 'authentication failed'}`;
        }
      } catch {}
      throw new Error(`(${env.toUpperCase()}) ${cleanMsg}`);
    }

    const data = await response.json();
    if (data.error || !data.token) {
      throw new Error(data.message || JSON.stringify(data.error) || 'No token returned');
    }

    return data.token;
  };

  try {
    const token = await tryAuth(primaryEnv);
    return { token, environment: primaryEnv };
  } catch (primaryErr: unknown) {
    const primaryMsg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
    console.warn(`[PesaPal Auth] Primary check on ${primaryEnv} failed: ${primaryMsg}. Testing ${secondaryEnv}...`);

    try {
      const fallbackToken = await tryAuth(secondaryEnv);
      console.log(`[PesaPal Auth] Succeeded on ${secondaryEnv}! Auto-switching environment to ${secondaryEnv}.`);
      process.env.PESAPAL_ENVIRONMENT = secondaryEnv;
      updateEnvFile({ PESAPAL_ENVIRONMENT: secondaryEnv });
      return { token: fallbackToken, environment: secondaryEnv };
    } catch {
      throw new Error(
        `PesaPal rejected the credentials. ${primaryMsg}. Please check that you copied the complete Consumer Key and Secret from your PesaPal dashboard (Integrations -> API Credentials) and selected the matching environment.`
      );
    }
  }
}

async function getPesaPalAuthToken(overrideKey?: string, overrideSecret?: string): Promise<string> {
  const res = await getPesaPalAuthTokenWithFallback(overrideKey, overrideSecret);
  return res.token;
}

// -------------------------------------------------------------
// API ROUTES
// -------------------------------------------------------------

/**
 * GET /api/pesapal/config
 * Public configuration status (safe for browser, no secrets)
 */
app.get('/api/pesapal/config', (req: Request, res: Response) => {
  const hasCredentials = Boolean(PESAPAL_CONFIG.consumerKey && PESAPAL_CONFIG.consumerSecret);
  const host = req.get('host') || 'localhost:3000';
  const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
  const effectiveAppUrl = PESAPAL_CONFIG.appUrl || `${protocol}://${host}`;

  res.json({
    enabled: true,
    environment: PESAPAL_CONFIG.environment,
    credentialsConfigured: hasCredentials,
    ipnConfigured: Boolean(PESAPAL_CONFIG.ipnId),
    ipnId: PESAPAL_CONFIG.ipnId,
    ipnUrl: `${effectiveAppUrl}/api/pesapal/ipn`,
    callbackUrl: `${effectiveAppUrl}/api/pesapal/callback`,
    currency: 'UGX',
    supportedNetworks: ['MTN Mobile Money', 'Airtel Money'],
  });
});

/**
 * POST /api/pesapal/register-ipn
 * Registers an IPN notification URL with PesaPal API 3.0
 */
app.post('/api/pesapal/register-ipn', async (req: Request, res: Response) => {
  try {
    const { consumerKey, consumerSecret, customUrl, environment } = req.body || {};
    const host = req.get('host') || 'localhost:3000';
    const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
    const effectiveAppUrl = customUrl || PESAPAL_CONFIG.appUrl || `${protocol}://${host}`;
    const targetIpnUrl = `${effectiveAppUrl}/api/pesapal/ipn`;

    const { token, environment: activeEnv } = await getPesaPalAuthTokenWithFallback(
      consumerKey,
      consumerSecret,
      environment
    );

    const baseUrl = activeEnv === 'production' ? 'https://pay.pesapal.com/v3' : 'https://cybqa.pesapal.com/pesapalv3';
    const url = `${baseUrl}/api/URLSetup/RegisterIPN`;

    console.log(`[PesaPal IPN] Registering IPN endpoint on ${activeEnv}:`, targetIpnUrl);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        url: targetIpnUrl,
        ipn_notification_type: 'POST',
      }),
    });

    const data = await response.json();
    if (!response.ok || data.error || !data.ipn_id) {
      console.error('[PesaPal IPN] Registration error:', data);
      return res.status(response.status || 400).json({
        success: false,
        error: data.message || data.error || 'Failed to register IPN with PesaPal API 3.0',
      });
    }

    // Persist registered IPN ID and credentials server-side
    const cleanK = cleanKeyString(consumerKey);
    const cleanS = cleanKeyString(consumerSecret);
    const updatesToEnv: Record<string, string> = {
      PESAPAL_IPN_ID: data.ipn_id,
      PESAPAL_ENVIRONMENT: activeEnv,
    };
    if (cleanK) updatesToEnv.PESAPAL_CONSUMER_KEY = cleanK;
    if (cleanS) updatesToEnv.PESAPAL_CONSUMER_SECRET = cleanS;

    updateEnvFile(updatesToEnv);

    console.log('[PesaPal IPN] Successfully registered IPN. ID:', data.ipn_id);
    return res.json({
      success: true,
      ipn_id: data.ipn_id,
      url: data.url || targetIpnUrl,
      created_date: data.created_date,
      environment: activeEnv,
    });
  } catch (err: unknown) {
    console.error('[PesaPal IPN] Error registering IPN:', err);
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Internal server error while registering IPN',
    });
  }
});

/**
 * POST /api/pesapal/verify-credentials
 * Tests PesaPal API 3.0 credentials without registering an IPN URL
 */
app.post('/api/pesapal/verify-credentials', async (req: Request, res: Response) => {
  try {
    const { consumerKey, consumerSecret, environment } = req.body || {};
    const { token, environment: activeEnv } = await getPesaPalAuthTokenWithFallback(
      consumerKey,
      consumerSecret,
      environment
    );

    return res.json({
      success: true,
      environment: activeEnv,
      message: `Authentication successful! Connected to PesaPal API 3.0 on ${activeEnv.toUpperCase()}.`,
    });
  } catch (err: unknown) {
    return res.status(400).json({
      success: false,
      error: err instanceof Error ? err.message : 'Authentication verification failed',
    });
  }
});

/**
 * GET /api/payment/config
 * Returns current payment gateway & direct merchant till codes
 */
app.get('/api/payment/config', (req: Request, res: Response) => {
  res.json({
    directMoMo: paymentSettings.directMoMo,
    pesapal: {
      enabled: true,
      environment: PESAPAL_CONFIG.environment,
      ipnId: PESAPAL_CONFIG.ipnId,
      isLive: PESAPAL_CONFIG.environment === 'production',
    },
  });
});

/**
 * POST /api/payment/save-config
 * Persists direct merchant till codes and options
 */
app.post('/api/payment/save-config', (req: Request, res: Response) => {
  try {
    const { directMoMo, pesapal } = req.body || {};
    if (directMoMo) {
      if (directMoMo.mtnMerchantCode) {
        paymentSettings.directMoMo.mtnMerchantCode = directMoMo.mtnMerchantCode;
        updateEnvFile({ MTN_MERCHANT_CODE: directMoMo.mtnMerchantCode });
      }
      if (directMoMo.airtelMerchantCode) {
        paymentSettings.directMoMo.airtelMerchantCode = directMoMo.airtelMerchantCode;
        updateEnvFile({ AIRTEL_MERCHANT_CODE: directMoMo.airtelMerchantCode });
      }
    }
    if (pesapal?.environment) {
      updateEnvFile({ PESAPAL_ENVIRONMENT: pesapal.environment });
    }
    if (pesapal?.ipnId) {
      updateEnvFile({ PESAPAL_IPN_ID: pesapal.ipnId });
    }
    return res.json({ success: true, message: 'Payment configuration saved successfully on server' });
  } catch (err: unknown) {
    return res.status(500).json({ success: false, error: 'Failed to persist payment settings' });
  }
});

/**
 * POST /api/pesapal/list-ipns
 * Queries existing registered IPNs from PesaPal API 3.0
 */
app.post('/api/pesapal/list-ipns', async (req: Request, res: Response) => {
  try {
    const { consumerKey, consumerSecret } = req.body || {};
    const token = await getPesaPalAuthToken(consumerKey, consumerSecret);
    const url = `${PESAPAL_CONFIG.baseUrl}/api/URLSetup/GetIPNList`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();
    if (!response.ok || (data && data.error)) {
      return res.status(response.status || 400).json({
        success: false,
        error: data.message || data.error || 'Failed to fetch registered IPN list from PesaPal',
      });
    }

    return res.json({
      success: true,
      ipns: Array.isArray(data) ? data : [],
    });
  } catch (err: unknown) {
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Error fetching IPN list',
    });
  }
});

/**
 * POST /api/pesapal/save-credentials
 * Saves validated PesaPal credentials to server-side .env
 */
app.post('/api/pesapal/save-credentials', async (req: Request, res: Response) => {
  try {
    const { consumerKey, consumerSecret, environment = 'sandbox' } = req.body || {};
    if (!consumerKey || !consumerSecret) {
      return res.status(400).json({ success: false, error: 'Consumer Key and Consumer Secret are required' });
    }

    // Validate credentials by requesting a token
    const testToken = await getPesaPalAuthToken(consumerKey, consumerSecret);
    if (!testToken) {
      return res.status(401).json({ success: false, error: 'PesaPal rejected the supplied credentials' });
    }

    // Save to server-side .env
    updateEnvFile({
      PESAPAL_CONSUMER_KEY: consumerKey.trim(),
      PESAPAL_CONSUMER_SECRET: consumerSecret.trim(),
      PESAPAL_ENVIRONMENT: environment === 'production' ? 'production' : 'sandbox',
    });

    return res.json({
      success: true,
      message: 'Credentials verified and saved successfully to server environment',
      environment,
      credentialsConfigured: true,
    });
  } catch (err: unknown) {
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Error validating and saving credentials',
    });
  }
});

/**
 * POST /api/pesapal/submit-order
 * Initiates order with PesaPal API 3.0 and returns redirect_url
 */
app.post('/api/pesapal/submit-order', async (req: Request, res: Response) => {
  try {
    const {
      orderNumber,
      totalAmount,
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      district,
      items,
      deliveryFee = 0,
      fulfillmentType = 'delivery',
      pickupLocationId,
      customerId,
    } = req.body;

    // 1. Validation
    if (!orderNumber || !totalAmount || !customerPhone) {
      return res.status(400).json({
        success: false,
        error: 'Missing required order fields (orderNumber, totalAmount, customerPhone)',
      });
    }

    // 2. Validate price calculation server-side
    let calculatedSubtotal = 0;
    if (Array.isArray(items) && items.length > 0) {
      for (const item of items) {
        const unit = Number(item.unitPrice || 0);
        const qty = Number(item.quantity || 1);
        calculatedSubtotal += unit * qty;
      }
    }

    const calculatedTotal = calculatedSubtotal + Number(deliveryFee);
    const amountToCharge = calculatedTotal > 0 ? calculatedTotal : Number(totalAmount);

    if (amountToCharge <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid order amount',
      });
    }

    // 3. Obtain Token and resolved active environment
    const { token, environment: activeEnv } = await getPesaPalAuthTokenWithFallback();
    const baseUrl = activeEnv === 'production' ? 'https://pay.pesapal.com/v3' : 'https://cybqa.pesapal.com/pesapalv3';

    // 4. Construct callback URL
    const host = req.get('host') || 'localhost:3000';
    const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
    const effectiveAppUrl = PESAPAL_CONFIG.appUrl || `${protocol}://${host}`;
    const callbackUrl = `${effectiveAppUrl}/api/pesapal/callback`;

    // Format customer names
    const names = (customerName || 'Sportech Athlete').trim().split(' ');
    const firstName = names[0] || 'Sportech';
    const lastName = names.slice(1).join(' ') || 'Athlete';

    // Format Ugandan phone
    let formattedPhone = (customerPhone || '').replace(/\s+/g, '').replace(/\+/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '256' + formattedPhone.substring(1);
    } else if (!formattedPhone.startsWith('256')) {
      formattedPhone = '256' + formattedPhone;
    }

    // Merchant reference
    const merchantReference = orderNumber.startsWith('SPT-')
      ? `${orderNumber}-${Date.now().toString().slice(-4)}`
      : `SPT-${orderNumber}-${Date.now().toString().slice(-4)}`;

    const pesapalPayload = {
      id: merchantReference,
      currency: 'UGX',
      amount: amountToCharge,
      description: `Sportech Equipment Order ${orderNumber} (${items?.length || 1} items)`,
      callback_url: callbackUrl,
      notification_id: PESAPAL_CONFIG.ipnId || undefined,
      billing_address: {
        email_address: customerEmail || 'athlete@sportech.ug',
        phone_number: formattedPhone,
        country_code: 'UG',
        first_name: firstName,
        last_name: lastName,
        line_1: deliveryAddress || 'Kampala Precinct',
        city: district || 'Kampala',
      },
    };

    console.log('[PesaPal SubmitOrder] Submitting order to PesaPal API 3.0 on', activeEnv, ':', {
      merchantReference,
      amount: amountToCharge,
      phone: formattedPhone,
    });

    const submitUrl = `${baseUrl}/api/Transactions/SubmitOrderRequest`;
    const response = await fetch(submitUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(pesapalPayload),
    });

    const responseText = await response.text();
    let data: any = null;
    try {
      data = JSON.parse(responseText);
    } catch {
      console.error('[PesaPal SubmitOrder] Received non-JSON response from gateway:', responseText.slice(0, 300));
      return res.status(response.status || 502).json({
        success: false,
        error: `PesaPal gateway returned non-JSON response (${response.status} ${response.statusText}).`,
      });
    }

    if (!response.ok || data.error) {
      console.error('[PesaPal SubmitOrder] Submission failed:', data);
      const errMsg =
        data.message ||
        (typeof data.error === 'string' ? data.error : data.error?.message) ||
        'PesaPal order registration rejected';
      return res.status(response.status || 400).json({
        success: false,
        error: errMsg,
      });
    }

    const { order_tracking_id, redirect_url } = data;

    // 5. Store pending payment in server authoritative cache
    const initialRecord: ServerOrderRecord = {
      orderNumber,
      totalAmount: amountToCharge,
      currency: 'UGX',
      customerName: customerName || '',
      customerPhone: formattedPhone,
      customerEmail: customerEmail || '',
      deliveryAddress: deliveryAddress || '',
      district: district || 'Kampala Central',
      fulfillmentType,
      paymentMethod: 'pesapal',
      paymentStatus: 'pending_payment',
      orderStatus: 'pending',
      transactionReference: merchantReference,
      orderTrackingId: order_tracking_id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    serverOrdersStore.set(orderNumber, initialRecord);
    serverOrdersStore.set(order_tracking_id, initialRecord);

    return res.json({
      success: true,
      redirectUrl: redirect_url,
      orderTrackingId: order_tracking_id,
      merchantReference,
      amount: amountToCharge,
      currency: 'UGX',
    });
  } catch (err: unknown) {
    console.error('[PesaPal SubmitOrder] Unexpected error:', err);
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Internal error initiating PesaPal order',
    });
  }
});

/**
 * GET /api/pesapal/status
 * Queries transaction status from PesaPal API 3.0
 */
app.get('/api/pesapal/status', async (req: Request, res: Response) => {
  try {
    const orderTrackingId = req.query.orderTrackingId as string;
    const merchantReference = req.query.merchantReference as string;

    if (!orderTrackingId) {
      return res.status(400).json({ success: false, error: 'Missing orderTrackingId query parameter' });
    }

    const { token, environment: activeEnv } = await getPesaPalAuthTokenWithFallback();
    const baseUrl = activeEnv === 'production' ? 'https://pay.pesapal.com/v3' : 'https://cybqa.pesapal.com/pesapalv3';
    const url = `${baseUrl}/api/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ success: false, error: errText });
    }

    const data = await response.json();
    console.log('[PesaPal Status] Status query result:', {
      orderTrackingId,
      statusDescription: data.payment_status_description,
      statusCode: data.status_code,
      confirmationCode: data.confirmation_code,
    });

    const statusDesc = (data.payment_status_description || '').toUpperCase();
    const statusCode = Number(data.status_code);

    let mappedPaymentStatus: 'paid' | 'failed' | 'pending_payment' | 'cancelled' = 'pending_payment';
    if (statusDesc === 'COMPLETED' || statusCode === 1) {
      mappedPaymentStatus = 'paid';
    } else if (statusDesc === 'FAILED' || statusCode === 2) {
      mappedPaymentStatus = 'failed';
    } else if (statusDesc === 'REVERSED' || statusCode === 3) {
      mappedPaymentStatus = 'cancelled';
    }

    // If payment verified, update server authoritative order cache
    if (merchantReference || data.merchant_reference) {
      const targetRef = merchantReference || data.merchant_reference;
      const orderNum = targetRef.split('-')[0] === 'SPT' ? targetRef.split('-').slice(0, 2).join('-') : targetRef;
      const cached = serverOrdersStore.get(orderNum) || serverOrdersStore.get(orderTrackingId);
      if (cached) {
        cached.paymentStatus = mappedPaymentStatus;
        if (mappedPaymentStatus === 'paid') {
          cached.orderStatus = 'processing';
          cached.confirmationCode = data.confirmation_code || cached.confirmationCode;
        } else if (mappedPaymentStatus === 'failed') {
          cached.orderStatus = 'failed';
        }
        cached.updatedAt = new Date().toISOString();
        serverOrdersStore.set(orderNum, cached);
      }
      console.log(`[PesaPal Status] Order ${orderNum} status cached as: ${mappedPaymentStatus}`);
    }

    return res.json({
      success: true,
      paymentStatus: mappedPaymentStatus,
      statusDescription: data.payment_status_description,
      statusCode: data.status_code,
      confirmationCode: data.confirmation_code,
      paymentMethod: data.payment_method,
      amount: data.amount,
      currency: data.currency,
      createdDate: data.created_date,
    });
  } catch (err: unknown) {
    console.error('[PesaPal Status] Status check error:', err);
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Internal error querying transaction status',
    });
  }
});

/**
 * POST /api/pesapal/ipn and GET /api/pesapal/ipn
 * Authoritative Webhook endpoint called by PesaPal IPN system
 */
const handleIpnRequest = async (req: Request, res: Response) => {
  try {
    const orderTrackingId = (req.body?.OrderTrackingId || req.query?.OrderTrackingId) as string;
    const orderMerchantReference = (req.body?.OrderMerchantReference || req.query?.OrderMerchantReference) as string;
    const orderNotificationType = (req.body?.OrderNotificationType || req.query?.OrderNotificationType || 'IPNCHANGE') as string;

    console.log('[PesaPal IPN Webhook Received]:', {
      orderTrackingId,
      orderMerchantReference,
      orderNotificationType,
    });

    if (!orderTrackingId) {
      return res.status(400).json({ error: 'Missing OrderTrackingId' });
    }

    // 1. Authoritative check via PesaPal API
    const { token, environment: activeEnv } = await getPesaPalAuthTokenWithFallback();
    const baseUrl = activeEnv === 'production' ? 'https://pay.pesapal.com/v3' : 'https://cybqa.pesapal.com/pesapalv3';
    const statusUrl = `${baseUrl}/api/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`;

    const verifyRes = await fetch(statusUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (verifyRes.ok) {
      const verifiedData = await verifyRes.json();
      console.log('[PesaPal IPN Verified Data]:', verifiedData);

      const statusDesc = (verifiedData.payment_status_description || '').toUpperCase();
      const statusCode = Number(verifiedData.status_code);
      const isPaid = statusDesc === 'COMPLETED' || statusCode === 1;

      // Extract order number from merchant reference
      const targetOrderNumber = orderMerchantReference?.startsWith('SPT-')
        ? orderMerchantReference.split('-').slice(0, 2).join('-')
        : orderMerchantReference;

      if (targetOrderNumber) {
        const cached = serverOrdersStore.get(targetOrderNumber) || serverOrdersStore.get(orderTrackingId);
        if (cached) {
          cached.paymentStatus = isPaid ? 'paid' : statusDesc === 'FAILED' ? 'failed' : 'pending_payment';
          if (isPaid) {
            cached.orderStatus = 'processing';
            cached.confirmationCode = verifiedData.confirmation_code || cached.confirmationCode;
          } else if (statusDesc === 'FAILED') {
            cached.orderStatus = 'failed';
          }
          cached.updatedAt = new Date().toISOString();
          serverOrdersStore.set(targetOrderNumber, cached);
        }
        console.log(`[PesaPal IPN] Webhook updated status for Order ${targetOrderNumber}: ${isPaid ? 'PAID' : statusDesc}`);
      }
    }

    // Standard PesaPal IPN response acknowledgment
    return res.json({
      orderNotificationType: orderNotificationType || 'IPNCHANGE',
      orderTrackingId: orderTrackingId,
      orderMerchantReference: orderMerchantReference,
      status: '200',
    });
  } catch (err: unknown) {
    console.error('[PesaPal IPN] Webhook processing failed:', err);
    return res.status(500).json({ error: 'IPN processing error' });
  }
};

app.post('/api/pesapal/ipn', handleIpnRequest);
app.get('/api/pesapal/ipn', handleIpnRequest);

/**
 * GET /api/pesapal/callback
 * Customer browser return redirection URL after PesaPal hosted checkout
 */
app.get('/api/pesapal/callback', (req: Request, res: Response) => {
  const orderTrackingId = req.query.OrderTrackingId as string;
  const merchantReference = req.query.OrderMerchantReference as string;

  console.log('[PesaPal Customer Return]:', { orderTrackingId, merchantReference });

  // Redirect back to storefront with query parameters for automatic status check
  res.redirect(`/?pesapal_return=true&tracking_id=${encodeURIComponent(orderTrackingId || '')}&ref=${encodeURIComponent(merchantReference || '')}`);
});

// -------------------------------------------------------------
// VITE DEV SERVER / STATIC ASSETS
// -------------------------------------------------------------
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    // Mount Vite in middleware mode for instant dev experience and HMR
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Sportech Server] Listening on http://0.0.0.0:${PORT} (${isDev ? 'Development + Vite' : 'Production'})`);
    console.log(`[PesaPal Integration] Active environment: ${PESAPAL_CONFIG.environment.toUpperCase()}`);
    console.log(`[PesaPal Integration] Base URL: ${PESAPAL_CONFIG.baseUrl}`);
    console.log(`[PesaPal Integration] Credentials configured: ${Boolean(PESAPAL_CONFIG.consumerKey && PESAPAL_CONFIG.consumerSecret)}`);
  });
}

startServer().catch((err) => {
  console.error('[Sportech Server] Startup error:', err);
  process.exit(1);
});
