// src/app/api/admin/invoices/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';
import { generateInvoiceNumber } from '@/lib/utils';
import { sendEmail } from '@/lib/email/mailer';
import { invoiceSentTemplate } from '@/lib/email/templates';
import { formatCurrency, formatDate } from '@/lib/utils';

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const { inquiryId, buyerName, product, quantity, unitPrice, packagingCost, sourcingFee,
      inlandTransportCost, shippingCost, otherCharges, paymentStatus,
      dueDate, notes, shippingNotes, shippingEstimateStatus, sendEmail: doSendEmail } = body;

    if (!inquiryId) return NextResponse.json({ success: false, error: 'inquiryId required' }, { status: 400 });

    const inquiry = await prisma.inquiry.findUnique({ where: { id: inquiryId } });
    if (!inquiry) return NextResponse.json({ success: false, error: 'Inquiry not found' }, { status: 404 });

    const existing = await prisma.invoice.findUnique({ where: { inquiryId } });
    if (existing) return NextResponse.json({ success: false, error: 'Invoice already exists for this inquiry' }, { status: 400 });

    let invoiceNumber = generateInvoiceNumber();
    for (let i = 0; i < 5; i++) {
      if (!(await prisma.invoice.findUnique({ where: { invoiceNumber } }))) break;
      invoiceNumber = generateInvoiceNumber();
    }

    const subtotal = (parseFloat(unitPrice) || 0) +
      (packagingCost ? parseFloat(packagingCost) : 0) +
      (sourcingFee ? parseFloat(sourcingFee) : 0) +
      (inlandTransportCost ? parseFloat(inlandTransportCost) : 0) +
      (shippingCost ? parseFloat(shippingCost) : 0) +
      (otherCharges ? parseFloat(otherCharges) : 0);
      
    const finalTotal = subtotal + 1500;

    const invoice = await prisma.invoice.create({
      data: {
        inquiryId,
        invoiceNumber,
        buyerName: buyerName || inquiry.fullName,
        product: product || inquiry.productRequired,
        quantity: quantity || inquiry.quantity,
        unitPrice: parseFloat(unitPrice) || 0,
        packagingCost: packagingCost ? parseFloat(packagingCost) : null,
        sourcingFee: sourcingFee ? parseFloat(sourcingFee) : null,
        inlandTransportCost: inlandTransportCost ? parseFloat(inlandTransportCost) : null,
        shippingCost: shippingCost ? parseFloat(shippingCost) : null,
        otherCharges: otherCharges ? parseFloat(otherCharges) : null,
        totalAmount: finalTotal,
        currency: 'NGN',
        paymentStatus: paymentStatus || 'PENDING',
        dueDate: dueDate ? new Date(dueDate) : null,
        notes: notes || null,
        bankDetails: null,
        shippingNotes: shippingNotes || null,
        shippingEstimateStatus: shippingEstimateStatus || 'estimated',
      },
    });

    // Automatically transition inquiry status to INVOICE_SENT (Quote Sent)
    await prisma.inquiry.update({
      where: { id: inquiryId },
      data: { status: 'INVOICE_SENT' },
    });

    await prisma.inquiryStatusHistory.create({
      data: {
        inquiryId,
        status: 'INVOICE_SENT',
        note: 'Invoice generated and quote sent automatically. Awaiting secure online payment.',
        visibleToBuyer: true,
        createdBy: session.adminName || session.adminEmail || 'SYSTEM',
      },
    });

    if (doSendEmail) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const emailData = invoiceSentTemplate({
        buyerName: inquiry.fullName,
        trackingId: inquiry.trackingId,
        invoiceNumber: invoice.invoiceNumber,
        totalAmount: formatCurrency(invoice.totalAmount, invoice.currency),
        dueDate: invoice.dueDate ? formatDate(invoice.dueDate) : undefined,
        appUrl,
      });
      await sendEmail({ to: inquiry.email, subject: emailData.subject, html: emailData.html, inquiryId: inquiry.id, template: 'invoice_sent' });
      await prisma.invoice.update({ where: { id: invoice.id }, data: { sentAt: new Date() } });
    }

    return NextResponse.json({ success: true, data: invoice });
  } catch (error) {
    console.error('Invoice create error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create invoice' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') || '';
  const paymentStatus = searchParams.get('paymentStatus') || '';
  try {
    const where: Record<string, unknown> = {};
    if (search) { where.OR = [{ invoiceNumber: { contains: search, mode: 'insensitive' } }, { buyerName: { contains: search, mode: 'insensitive' } }]; }
    if (paymentStatus) where.paymentStatus = paymentStatus;
    const invoices = await prisma.invoice.findMany({
      where, orderBy: { createdAt: 'desc' },
      include: { inquiry: { select: { id: true, trackingId: true, email: true, country: true } } },
    });
    const [totalPaid, totalPending, totalOverdue] = await Promise.all([
      prisma.invoice.count({ where: { paymentStatus: 'PAID' } }),
      prisma.invoice.count({ where: { paymentStatus: 'PENDING' } }),
      prisma.invoice.count({ where: { paymentStatus: 'OVERDUE' } }),
    ]);
    return NextResponse.json({ success: true, data: { invoices, stats: { totalPaid, totalPending, totalOverdue, totalInvoices: invoices.length } } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: 'Failed to fetch invoices' }, { status: 500 });
  }
}
