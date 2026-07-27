// src/app/api/tracking/[trackingId]/pay/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { PaymentStatus, InquiryStatus } from '@prisma/client';
import { getActiveGateway, generatePaymentSession, verifyTransaction } from '@/lib/payment';
import { sendEmail } from '@/lib/email/mailer';
import { paymentConfirmedTemplate } from '@/lib/email/templates';
import { formatCurrency } from '@/lib/utils';

export async function POST(req: NextRequest, { params }: { params: { trackingId: string } }) {
  try {
    // Find inquiry by trackingId (case-insensitive) or ID
    const inquiryId = params.trackingId.trim().toUpperCase();
    const inquiry = await prisma.inquiry.findFirst({
      where: {
        OR: [
          { trackingId: inquiryId },
          { id: params.trackingId }
        ]
      },
      include: { invoice: true },
    });

    if (!inquiry) {
      return NextResponse.json({ success: false, error: 'Inquiry not found' }, { status: 404 });
    }

    if (!inquiry.invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found for this inquiry' }, { status: 400 });
    }

    // 1. Configurable Gateway Selection & Automatic Payment Session Generation
    const activeGateway = await getActiveGateway();
    const session = await generatePaymentSession(inquiry.invoice, activeGateway);

    // 2. Automatic Payment Verification
    const isVerified = await verifyTransaction(session.reference, activeGateway);
    if (!isVerified) {
      return NextResponse.json({ success: false, error: 'Transaction verification failed' }, { status: 400 });
    }

    // 3. Mark invoice as PAID and record payment timestamp
    const updatedInvoice = await prisma.invoice.update({
      where: { id: inquiry.invoice.id },
      data: {
        paymentStatus: PaymentStatus.PAID,
        paidAt: new Date(),
      },
    });

    // 4. Create status history log for PAYMENT_RECEIVED with gateway details
    await prisma.inquiryStatusHistory.create({
      data: {
        inquiryId: inquiry.id,
        status: InquiryStatus.PAYMENT_RECEIVED,
        note: `Online payment successfully authorized, processed, and verified via configured gateway [${activeGateway.toUpperCase()}]. TxRef: ${session.reference}.`,
        visibleToBuyer: true,
        createdBy: 'SYSTEM_GATEWAY',
      },
    });

    // 5. Update the main inquiry status to PAYMENT_RECEIVED
    await prisma.inquiry.update({
      where: { id: inquiry.id },
      data: {
        status: InquiryStatus.PAYMENT_RECEIVED,
      },
    });

    // 6. Send payment confirmation email automatically
    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const emailHtml = paymentConfirmedTemplate({
        buyerName: inquiry.fullName,
        trackingId: inquiry.trackingId,
        invoiceNumber: inquiry.invoice.invoiceNumber,
        amount: formatCurrency(updatedInvoice.totalAmount, updatedInvoice.currency),
        appUrl,
      });
      await sendEmail({
        to: inquiry.email,
        subject: emailHtml.subject,
        html: emailHtml.html,
        inquiryId: inquiry.id,
        template: 'payment_confirmed',
      });
    } catch (emailErr) {
      console.error('Failed to send payment confirmation email:', emailErr);
    }

    return NextResponse.json({
      success: true,
      message: `Transaction verified successfully via ${activeGateway.toUpperCase()}.`,
      data: {
        invoice: updatedInvoice,
        reference: session.reference,
        gateway: activeGateway,
      },
    });
  } catch (error) {
    console.error('Customer payment simulation error:', error);
    return NextResponse.json({ success: false, error: 'Failed to process payment verification' }, { status: 500 });
  }
}
