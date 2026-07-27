// src/app/api/admin/email/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';
import { sendEmail } from '@/lib/email/mailer';
import {
  quotationReadyTemplate,
  invoiceSentTemplate,
  paymentConfirmedTemplate,
  shipmentUpdateTemplate,
  deliveryCompletedTemplate,
} from '@/lib/email/templates';
import { formatCurrency, formatDate } from '@/lib/utils';

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { inquiryId, templateName, customSubject, customBody, attachmentUrl, attachmentName } = body;

    if (!inquiryId) {
      return NextResponse.json(
        { success: false, error: 'inquiryId is required' },
        { status: 400 }
      );
    }

    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      include: { invoice: true },
    });

    if (!inquiry) {
      return NextResponse.json({ success: false, error: 'Inquiry not found' }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    let subject = '';
    let html = '';

    // Parse attachments and log in Traveler vault
    let attachments: any[] = [];
    if (attachmentUrl && attachmentName) {
      const fullUrl = attachmentUrl.startsWith('http') ? attachmentUrl : `${appUrl}${attachmentUrl}`;
      attachments.push({
        filename: attachmentName,
        path: fullUrl,
      });

      let attachmentStage = "TRAVEL_DOCUMENT";
      if (inquiry.type === "INSPECTION") {
        attachmentStage = "INSPECTION_REPORT";
      } else if (inquiry.type === "SOURCING") {
        attachmentStage = "SOURCING_ATTACHMENT";
      }

      await prisma.evidenceImage.create({
        data: {
          inquiryId: inquiry.id,
          url: attachmentUrl,
          filename: attachmentName,
          caption: `Email Attachment: ${attachmentName}`,
          stage: attachmentStage,
          visibleToBuyer: true,
          uploadedBy: session.adminEmail || 'admin',
        }
      });
    }

    switch (templateName) {
      case 'quotation_ready': {
        const t = quotationReadyTemplate({
          buyerName: inquiry.fullName,
          trackingId: inquiry.trackingId,
          appUrl,
        });
        subject = t.subject;
        html = t.html;
        break;
      }

      case 'invoice_sent': {
        if (!inquiry.invoice) {
          return NextResponse.json(
            { success: false, error: 'No invoice found for this inquiry. Please create an invoice first.' },
            { status: 400 }
          );
        }
        const t = invoiceSentTemplate({
          buyerName: inquiry.fullName,
          trackingId: inquiry.trackingId,
          invoiceNumber: inquiry.invoice.invoiceNumber,
          totalAmount: formatCurrency(inquiry.invoice.totalAmount, inquiry.invoice.currency),
          dueDate: inquiry.invoice.dueDate ? formatDate(inquiry.invoice.dueDate) : undefined,
          appUrl,
        });
        subject = t.subject;
        html = t.html;
        // Mark invoice as sent
        await prisma.invoice.update({
          where: { id: inquiry.invoice.id },
          data: { sentAt: new Date() },
        });
        break;
      }

      case 'payment_confirmed': {
        if (!inquiry.invoice) {
          return NextResponse.json(
            { success: false, error: 'No invoice found for this inquiry.' },
            { status: 400 }
          );
        }
        const t = paymentConfirmedTemplate({
          buyerName: inquiry.fullName,
          trackingId: inquiry.trackingId,
          invoiceNumber: inquiry.invoice.invoiceNumber,
          amount: formatCurrency(inquiry.invoice.totalAmount, inquiry.invoice.currency),
          appUrl,
        });
        subject = t.subject;
        html = t.html;
        break;
      }

      case 'shipment_update': {
        const t = shipmentUpdateTemplate({
          buyerName: inquiry.fullName,
          trackingId: inquiry.trackingId,
          updateTitle: body.updateTitle || 'Shipment Update',
          updateDescription: body.updateDescription,
          appUrl,
        });
        subject = t.subject;
        html = t.html;
        break;
      }

      case 'delivery_completed': {
        const t = deliveryCompletedTemplate({
          buyerName: inquiry.fullName,
          trackingId: inquiry.trackingId,
          appUrl,
        });
        subject = t.subject;
        html = t.html;
        break;
      }

      case 'custom': {
        if (!customSubject || !customBody) {
          return NextResponse.json(
            { success: false, error: 'Subject and message are required for a custom email.' },
            { status: 400 }
          );
        }
        subject = customSubject;
        html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:20px;background:#EBF0F5;font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#fff;">
    <div style="background:#0F2747;padding:32px 40px;text-align:center;">
      <p style="color:#fff;font-size:22px;font-weight:700;margin:0;letter-spacing:-0.3px;">SOPY a CHINA</p>
      <p style="color:#C79A3B;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;margin:6px 0 0;">Source. Verify. Ship.</p>
    </div>
    <div style="padding:40px;">
      <p style="color:#24364A;font-size:15px;line-height:1.7;white-space:pre-line;">${customBody}</p>
      <hr style="border:none;border-top:1px solid #EBF0F5;margin:24px 0;" />
      <p style="color:#24364A;font-size:14px;">Your Tracking ID: <strong style="font-family:monospace;color:#0F2747;">${inquiry.trackingId}</strong></p>
      <p style="color:#24364A;font-size:14px;">Track your order: <a href="${appUrl}/tracking?id=${inquiry.trackingId}" style="color:#0F2747;">Click here</a></p>
      <p style="color:#617182;font-size:14px;margin-top:24px;">Best regards,<br><strong style="color:#10233E;">The SOPY a CHINA Team</strong></p>
    </div>
    <div style="background:#F5F7FA;padding:20px 40px;text-align:center;border-top:1px solid #E2E8F0;">
      <p style="color:#8A96A3;font-size:12px;margin:0;">© ${new Date().getFullYear()} SOPY a CHINA. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
        break;
      }

      default:
        return NextResponse.json(
          { success: false, error: `Unknown template: "${templateName}". Valid options are: quotation_ready, invoice_sent, payment_confirmed, shipment_update, delivery_completed, custom.` },
          { status: 400 }
        );
    }

    const sent = await sendEmail({
      to: inquiry.email,
      subject,
      html,
      inquiryId: inquiry.id,
      template: templateName || 'custom',
      attachments: attachments.length > 0 ? attachments : undefined,
    });

    if (!sent) {
      return NextResponse.json(
        { success: false, error: 'Email sending failed. Please check your SMTP configuration in .env.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Email sent successfully to ${inquiry.email}`,
    });
  } catch (error) {
    console.error('Email send error:', error);
    return NextResponse.json({ success: false, error: 'Failed to send email' }, { status: 500 });
  }
}
