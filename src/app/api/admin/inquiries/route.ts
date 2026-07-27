// src/app/api/admin/inquiries/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';
import { InquiryStatus } from '@prisma/client';

export async function GET(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const type = searchParams.get('type') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
  const skip = (page - 1) * limit;

  try {
    const where: Record<string, any> = {};

    if (search) {
      where.OR = [
        { trackingId: { contains: search, mode: 'insensitive' } },
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { companyName: { contains: search, mode: 'insensitive' } },
        { productRequired: { contains: search, mode: 'insensitive' } },
        { country: { contains: search, mode: 'insensitive' } },
        { travelDestinationCities: { contains: search, mode: 'insensitive' } },
        { factoryName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status && Object.values(InquiryStatus).includes(status as InquiryStatus)) {
      where.status = status as InquiryStatus;
    }

    if (type && ['SOURCING', 'TRAVEL', 'INSPECTION'].includes(type.toUpperCase())) {
      where.type = type.toUpperCase();
    }

    const [inquiries, total] = await Promise.all([
      prisma.inquiry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          invoice: {
            select: { paymentStatus: true, totalAmount: true, currency: true, invoiceNumber: true },
          },
          customer: { select: { id: true } },
          _count: {
            select: { statusHistory: true, emailLogs: true, shipmentUpdates: true },
          },
        },
      }),
      prisma.inquiry.count({ where }),
    ]);

    // Attach previous order count per inquiry
    const enriched = await Promise.all(
      inquiries.map(async (inq) => {
        let previousOrders = 0;
        if (inq.customerId) {
          previousOrders = await prisma.inquiry.count({
            where: { customerId: inq.customerId, id: { not: inq.id } },
          });
        }
        return { ...inq, previousOrders };
      })
    );

    return NextResponse.json({
      success: true,
      data: {
        inquiries: enriched,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Inquiries fetch error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch inquiries' }, { status: 500 });
  }
}
