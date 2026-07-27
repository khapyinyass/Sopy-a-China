// src/app/api/tracking/[trackingId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_req: NextRequest, { params }: { params: { trackingId: string } }) {
  try {
    const { trackingId } = params;
    if (!trackingId || trackingId.length < 3) {
      return NextResponse.json({ success: false, error: 'Invalid tracking ID' }, { status: 400 });
    }
    const inquiry = await prisma.inquiry.findUnique({
      where: { trackingId: trackingId.toUpperCase() },
      include: {
        statusHistory: { where: { visibleToBuyer: true }, orderBy: { createdAt: 'desc' } },
        invoice: { include: { paymentRecords: { orderBy: { createdAt: 'desc' } } } },
        shipmentUpdates: { where: { visibleToBuyer: true }, orderBy: { createdAt: 'desc' } },
        evidenceImages: { where: { visibleToBuyer: true }, orderBy: { createdAt: 'asc' } },
        emailLogs: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
    });
    if (!inquiry) {
      return NextResponse.json({ success: false, error: 'Tracking ID not found. Please check and try again.' }, { status: 404 });
    }
    const feeSetting = await prisma.settings.findUnique({ where: { key: 'website_service_fee' } });
    const websiteServiceFee = 1500;

    const gatewaySetting = await prisma.settings.findUnique({ where: { key: 'payment_gateway' } });
    const activeGateway = gatewaySetting?.value || 'paystack';

    return NextResponse.json({ success: true, data: { ...inquiry, adminNotes: undefined }, websiteServiceFee, activeGateway });
  } catch (error) {
    console.error('Tracking error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch tracking information' }, { status: 500 });
  }
}
