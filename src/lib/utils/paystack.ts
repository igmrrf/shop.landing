// Paystack inline-js types
declare global {
  interface Window {
    PaystackPop: {
      setup: (options: PaystackInlineOptions) => {
        openIframe: () => void;
      };
    };
  }
}

// Paystack inline options interface
export interface PaystackInlineOptions {
  key: string;
  email: string;
  amount: number;
  ref?: string;
  currency?: string;
  channels?: string[];
  metadata?: Record<string, unknown>;
  callback?: (response: PaystackResponse) => void;
  onClose?: () => void;
}

// Paystack response interface
export interface PaystackResponse {
  message: string;
  reference: string;
  status: string;
  trans: string;
  transaction: string;
  trxref: string;
}

// Paystack configuration
export const paystackConfig = {
  publicKey:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_PAYSTACK_PUBLIC_KEY) ||
    (typeof process !== 'undefined' &&
      (process.env.VITE_PAYSTACK_PUBLIC_KEY || process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY)) ||
    '',
  secretKey: (typeof process !== 'undefined' && process.env.PAYSTACK_SECRET_KEY) || '',
  baseUrl: 'https://api.paystack.co',
};

// Payment initialization data
export interface PaymentInitData {
  email: string;
  amount: number; // in kobo (smallest currency unit)
  reference?: string;
  currency?: string;
  channels?: string[];
  metadata?: Record<string, unknown>;
  callback_url?: string;
}

// Payment verification response
export interface PaymentVerificationResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    domain: string;
    status: 'success' | 'failed' | 'abandoned';
    reference: string;
    amount: number;
    message: string | null;
    gateway_response: string;
    paid_at: string;
    created_at: string;
    channel: string;
    currency: string;
    ip_address: string;
    metadata: Record<string, unknown>;
    fees: number;
    customer: {
      id: number;
      first_name: string;
      last_name: string;
      email: string;
      phone: string | null;
    };
    authorization: {
      authorization_code: string;
      bin: string;
      last4: string;
      exp_month: string;
      exp_year: string;
      channel: string;
      card_type: string;
      bank: string;
      country_code: string;
      brand: string;
    };
  };
}

// Generate unique payment reference
export const generatePaymentReference = (prefix: string = 'PAY'): string => {
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}_${timestamp}_${randomStr}`;
};

// Convert USD to Kobo (assuming fixed exchange rate for demo, in production use real rate)
export const convertUsdToKobo = (usdAmount: number, exchangeRate: number = 1500): number => {
  const ngnAmount = usdAmount * exchangeRate;
  return Math.round(ngnAmount * 100);
};

// Convert amount to kobo (Paystack uses kobo for NGN)
export const convertToKobo = (amount: number): number => {
  return Math.round(amount * 100);
};

// Convert amount from kobo to naira
export const convertFromKobo = (amount: number): number => {
  return amount / 100;
};

// Convert Kobo to NGN
export const convertKoboToNgn = (koboAmount: number): number => {
  return koboAmount / 100;
};

// Format currency for display
export const formatNgn = (amount: number): string => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatCurrency = (amount: number, currency: string = 'NGN'): string => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Validate payment amount
export const validatePaymentAmount = (
  amount: number,
): {
  isValid: boolean;
  error?: string;
} => {
  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    return { isValid: false, error: 'Invalid payment amount' };
  }

  if (amount <= 0) {
    return { isValid: false, error: 'Payment amount must be greater than 0' };
  }

  // Minimum amount for Paystack is 100 kobo (1 NGN)
  if (amount < 100) {
    return { isValid: false, error: 'Payment amount must be at least 1 NGN' };
  }

  // Maximum amount check
  if (amount > 100000000) {
    return { isValid: false, error: 'Payment amount exceeds maximum limit' };
  }

  return { isValid: true };
};

// Load Paystack inline script dynamically
export const loadPaystackScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.PaystackPop) {
      resolve(true);
      return;
    }

    const existingScript = document.getElementById('paystack-inline-js');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true));
      existingScript.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.id = 'paystack-inline-js';
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.head.appendChild(script);
  });
};

// Initialize payment with Paystack server-to-server
export const initializePayment = async (
  data: PaymentInitData,
): Promise<{
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}> => {
  try {
    const response = await fetch(`${paystackConfig.baseUrl}/transaction/initialize`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${paystackConfig.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...data,
        amount: convertToKobo(data.amount),
        reference: data.reference || generatePaymentReference(),
        currency: data.currency || 'NGN',
        channels: data.channels || ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer'],
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Payment initialization failed');
    }

    return result;
  } catch (error) {
    console.error('Payment initialization error:', error);
    return {
      status: false,
      message: error instanceof Error ? error.message : 'Payment initialization failed',
    };
  }
};

// Verify payment with Paystack server-to-server
export const verifyPayment = async (reference: string): Promise<PaymentVerificationResponse> => {
  try {
    const response = await fetch(`${paystackConfig.baseUrl}/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${paystackConfig.secretKey}`,
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Payment verification failed');
    }

    return result;
  } catch (error) {
    console.error('Payment verification error:', error);
    throw error;
  }
};

// Initialize Paystack inline popup in browser
export const initializePaystackInline = async (options: {
  email: string;
  amount: number;
  reference: string;
  onSuccess: (response: PaystackResponse) => void;
  onClose: () => void;
  metadata?: Record<string, unknown>;
}): Promise<void> => {
  try {
    const loaded = await loadPaystackScript();
    if (!loaded || !window.PaystackPop) {
      throw new Error('Failed to load Paystack checkout script');
    }

    const validation = validatePaymentAmount(convertToKobo(options.amount));
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    const handler = window.PaystackPop.setup({
      key: paystackConfig.publicKey,
      email: options.email,
      amount: convertToKobo(options.amount),
      ref: options.reference,
      currency: 'NGN',
      channels: ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer'],
      metadata: options.metadata || {},
      callback: options.onSuccess,
      onClose: options.onClose,
    });

    handler.openIframe();
  } catch (error) {
    console.error('Paystack inline initialization error:', error);
    throw error;
  }
};
