// src/app/api/admin/shipments/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';
import { shipmentUpdateSchema } from '@/lib/validators';
import { sendEmail } from '@/lib/email/mailer';
import { shipmentUpdateTemplate, deliveryCompletedTemplate } from '@/lib/email/templates';

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = shipmentUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const inquiry = await prisma.inquiry.findUnique({ where: { id: data.inquiryId } });
    if (!inquiry) {
      return NextResponse.json({ success: false, error: 'Inquiry not found' }, { status: 404 });
    }

    const update = await prisma.shipmentUpdate.create({
      data: {
        inquiryId: data.inquiryId,
        title: data.title,
        description: data.description || null,
        location: data.location || null,
        stage: data.stage || null,
        visibleToBuyer: data.visibleToBuyer ?? true,
        createdBy: session.adminName || session.adminEmail,
      },
    });

    // Send email notification if requested
    if (body.sendEmail) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const isDelivery = data.stage === 'delivered' || data.title.toLowerCase().includes('deliver');

      const emailData = isDelivery
        ? deliveryCompletedTemplate({
            buyerName: inquiry.fullName,
            trackingId: inquiry.trackingId,
            appUrl,
          })
        : shipmentUpdateTemplate({
            buyerName: inquiry.fullName,
            trackingId: inquiry.trackingId,
            updateTitle: data.title,
            updateDescription: data.description,
            appUrl,
          });

      await sendEmail({
        to: inquiry.email,
        subject: emailData.subject,
        html: emailData.html,
        inquiryId: inquiry.id,
        template: isDelivery ? 'delivery_completed' : 'shipment_update',
      });
    }

    return NextResponse.json({ success: true, data: update });
  } catch (error) {
    console.error('Shipment update error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create shipment update' }, { status: 500 });
  }
}
