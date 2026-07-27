// src/app/api/admin/invoices/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';
import { sendEmail } from '@/lib/email/mailer';
import { invoiceSentTemplate, paymentConfirmedTemplate } from '@/lib/email/templates';
import { formatCurrency, formatDate } from '@/lib/utils';
import { PaymentStatus } from '@prisma/client';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const invoice = await prisma.invoice.findUnique({ where: { id: params.id }, include: { inquiry: true } });
    if (!invoice) return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });

    const updateData: Record<string, any> = {};
    const fields = ['paymentStatus','notes','shippingNotes','shippingEstimateStatus','dueDate',
      'unitPrice','packagingCost','sourcingFee','inlandTransportCost','shippingCost','otherCharges'];
    
    fields.forEach(f => { 
      if (body[f] !== undefined) {
        updateData[f] = f === 'dueDate' ? (body[f] ? new Date(body[f]) : null) : body[f]; 
      }
    });

    // Enforce NGN and clear manual bank fields
    updateData.currency = 'NGN';
    updateData.bankDetails = null;

    // Recalculate totalAmount based on cost components
    const unitPrice = body.unitPrice !== undefined ? parseFloat(body.unitPrice) : invoice.unitPrice;
    const packagingCost = body.packagingCost !== undefined ? (body.packagingCost ? parseFloat(body.packagingCost) : 0) : (invoice.packagingCost || 0);
    const sourcingFee = body.sourcingFee !== undefined ? (body.sourcingFee ? parseFloat(body.sourcingFee) : 0) : (invoice.sourcingFee || 0);
    const inlandTransportCost = body.inlandTransportCost !== undefined ? (body.inlandTransportCost ? parseFloat(body.inlandTransportCost) : 0) : (invoice.inlandTransportCost || 0);
    const shippingCost = body.shippingCost !== undefined ? (body.shippingCost ? parseFloat(body.shippingCost) : 0) : (invoice.shippingCost || 0);
    const otherCharges = body.otherCharges !== undefined ? (body.otherCharges ? parseFloat(body.otherCharges) : 0) : (invoice.otherCharges || 0);

    const subtotal = unitPrice + packagingCost + sourcingFee + inlandTransportCost + shippingCost + otherCharges;
    updateData.totalAmount = subtotal + 1500;

    if (body.paymentStatus === 'PAID') {
      if (!invoice.paidAt) updateData.paidAt = new Date();
      
      // Update inquiry status
      await prisma.inquiry.update({
        where: { id: invoice.inquiryId },
        data: { status: 'PAYMENT_RECEIVED' },
      });

      // Add a status history log
      await prisma.inquiryStatusHistory.create({
        data: {
          inquiryId: invoice.inquiryId,
          status: 'PAYMENT_RECEIVED',
          note: 'Payment verified successfully. Status changed to PAYMENT_RECEIVED.',
          visibleToBuyer: true,
          createdBy: session.adminName || session.adminEmail || 'ADMIN',
        }
      });
    } else if (body.paymentStatus === 'PENDING') {
      // Revert status to INVOICE_SENT (Quote Sent) if invoice set back to pending
      await prisma.inquiry.update({
        where: { id: invoice.inquiryId },
        data: { status: 'INVOICE_SENT' },
      });
    }

    const updated = await prisma.invoice.update({ where: { id: params.id }, data: updateData });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    if (body.sendInvoiceEmail) {
      const t = invoiceSentTemplate({ buyerName: invoice.inquiry.fullName, trackingId: invoice.inquiry.trackingId, invoiceNumber: invoice.invoiceNumber, totalAmount: formatCurrency(updated.totalAmount, updated.currency), dueDate: updated.dueDate ? formatDate(updated.dueDate) : undefined, appUrl });
      await sendEmail({ to: invoice.inquiry.email, subject: t.subject, html: t.html, inquiryId: invoice.inquiryId, template: 'invoice_sent' });
      await prisma.invoice.update({ where: { id: params.id }, data: { sentAt: new Date() } });
    }
    if (body.sendPaymentEmail && body.paymentStatus === 'PAID') {
      const t = paymentConfirmedTemplate({ buyerName: invoice.inquiry.fullName, trackingId: invoice.inquiry.trackingId, invoiceNumber: invoice.invoiceNumber, amount: formatCurrency(updated.totalAmount, updated.currency), appUrl });
      await sendEmail({ to: invoice.inquiry.email, subject: t.subject, html: t.html, inquiryId: invoice.inquiryId, template: 'payment_confirmed' });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: 'Failed to update invoice' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    await prisma.invoice.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (e) { return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 }); }
}
