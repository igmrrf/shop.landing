import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { verifyPayment } from '@/lib/utils/paystack';

// Paystack webhook event types
interface PaystackWebhookEvent {
  event: string;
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
    metadata: Record<string, any>;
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

// Verify webhook signature
function verifyWebhookSignature(payload: string, signature: string): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    console.error('Paystack secret key not configured');
    return false;
  }

  const hash = crypto
    .createHmac('sha512', secret)
    .update(payload, 'utf8')
    .digest('hex');

  return hash === signature;
}

// Process payment success webhook
async function processPaymentSuccess(event: PaystackWebhookEvent) {
  try {
    const { data } = event;
    
    // Verify the payment with Paystack API to ensure authenticity
    const verificationResult = await verifyPayment(data.reference);
    
    if (!verificationResult.status || verificationResult.data.status !== 'success') {
      console.error('Payment verification failed for reference:', data.reference);
      return false;
    }

    // In a real application, you would:
    // 1. Update order status in database
    // 2. Send confirmation email to customer
    // 3. Update inventory
    // 4. Trigger fulfillment process
    
    console.log('Payment successful for reference:', data.reference);
    console.log('Customer:', data.customer.email);
    console.log('Amount:', data.amount / 100, data.currency);
    
    // TODO: Implement order status update
    // await updateOrderStatus(data.reference, 'paid');
    
    // TODO: Send confirmation email
    // await sendOrderConfirmationEmail(data.reference);
    
    // TODO: Update product inventory
    // await updateInventoryFromOrder(data.reference);
    
    return true;
  } catch (error) {
    console.error('Error processing payment success webhook:', error);
    return false;
  }
}

// Process payment failure webhook
async function processPaymentFailure(event: PaystackWebhookEvent) {
  try {
    const { data } = event;
    
    console.log('Payment failed for reference:', data.reference);
    console.log('Reason:', data.gateway_response);
    
    // In a real application, you would:
    // 1. Update order status to failed
    // 2. Send failure notification
    // 3. Log for analytics
    
    // TODO: Implement order status update
    // await updateOrderStatus(data.reference, 'failed');
    
    // TODO: Send failure notification
    // await sendPaymentFailureNotification(data.reference);
    
    return true;
  } catch (error) {
    console.error('Error processing payment failure webhook:', error);
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get the raw body for signature verification
    const body = await request.text();
    const signature = request.headers.get('x-paystack-signature');
    
    if (!signature) {
      console.error('Missing Paystack signature header');
      return NextResponse.json(
        { success: false, message: 'Missing signature' },
        { status: 400 }
      );
    }

    // Verify webhook signature
    if (!verifyWebhookSignature(body, signature)) {
      console.error('Invalid webhook signature');
      return NextResponse.json(
        { success: false, message: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Parse the webhook event
    const event: PaystackWebhookEvent = JSON.parse(body);
    
    console.log('Received Paystack webhook:', event.event, 'for reference:', event.data.reference);

    // Process different event types
    let processed = false;
    
    switch (event.event) {
      case 'charge.success':
        processed = await processPaymentSuccess(event);
        break;
        
      case 'charge.failed':
        processed = await processPaymentFailure(event);
        break;
        
      case 'transfer.success':
        // Handle successful transfers (refunds, etc.)
        console.log('Transfer successful:', event.data.reference);
        processed = true;
        break;
        
      case 'transfer.failed':
        // Handle failed transfers
        console.log('Transfer failed:', event.data.reference);
        processed = true;
        break;
        
      default:
        console.log('Unhandled webhook event:', event.event);
        processed = true; // Return success for unhandled events to avoid retries
        break;
    }

    if (processed) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json(
        { success: false, message: 'Failed to process webhook' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { success: false, message: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

// Handle other HTTP methods
export async function GET() {
  return NextResponse.json(
    { message: 'Paystack webhook endpoint' },
    { status: 200 }
  );
}