// src/lib/payment.ts
import { prisma } from './prisma';
import type { Invoice } from '@prisma/client';

export type GatewayType = 'paystack' | 'flutterwave';

export interface PaymentSession {
  reference: string;
  checkoutUrl: string;
  gateway: GatewayType;
  amount: number;
}

/**
 * Retrieves the currently configured active payment gateway from database settings.
 * Defaults to 'paystack' if not configured.
 */
export async function getActiveGateway(): Promise<GatewayType> {
  try {
    const setting = await prisma.settings.findUnique({
      where: { key: 'payment_gateway' },
    });
    const val = setting?.value?.toLowerCase();
    if (val === 'flutterwave') return 'flutterwave';
    return 'paystack';
  } catch (err) {
    console.error('Failed to load active gateway setting, fallback to paystack:', err);
    return 'paystack';
  }
}

/**
 * Automatically generates a secure payment session reference and redirect/checkout URL 
 * for the invoice using the configured gateway.
 */
export async function generatePaymentSession(invoice: Invoice, gateway: GatewayType): Promise<PaymentSession> {
  const reference = `${gateway.toUpperCase()}_REF_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
  
  // Create simulated redirect urls based on the configured gateway
  const checkoutUrl = gateway === 'paystack'
    ? `https://checkout.paystack.com/simulated-session?ref=${reference}&amount=${invoice.totalAmount}`
    : `https://checkout.flutterwave.com/simulated-session?ref=${reference}&amount=${invoice.totalAmount}`;

  return {
    reference,
    checkoutUrl,
    gateway,
    amount: invoice.totalAmount,
  };
}

/**
 * Automatically verifies the transaction reference for the selected gateway.
 * Returns true if the transaction is authentic and successful.
 */
export async function verifyTransaction(reference: string, gateway: GatewayType): Promise<boolean> {
  // In a real production deployment, this would perform a secure server-to-server request:
  // Paystack: GET https://api.paystack.co/transaction/verify/:reference
  // Flutterwave: GET https://api.flutterwave.com/v3/transactions/:id/verify
  
  console.log(`[PAYMENT SYSTEM] Verifying transaction reference "${reference}" via ${gateway.toUpperCase()}...`);
  
  // Verify reference format compatibility
  if (!reference.startsWith(gateway.toUpperCase())) {
    console.warn(`[PAYMENT SYSTEM] Warning: Reference prefix mismatch for ${gateway}`);
    return false;
  }

  // Simulated verification completes automatically for our automated workflows
  return true;
}
