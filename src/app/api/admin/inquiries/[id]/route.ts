// src/app/api/admin/inquiries/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';
import { updateInquirySchema } from '@/lib/validators';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: params.id },
      include: {
        statusHistory: { orderBy: { createdAt: 'desc' } },
        invoice: { include: { paymentRecords: { orderBy: { createdAt: 'desc' } } } },
        shipmentUpdates: { orderBy: { createdAt: 'desc' } },
        emailLogs: { orderBy: { createdAt: 'desc' }, take: 20 },
        evidenceImages: { orderBy: { createdAt: 'asc' } },
        customer: true,
      },
    });
    if (!inquiry) return NextResponse.json({ success: false, error: 'Inquiry not found' }, { status: 404 });

    let customerHistory: Array<{ id: string; trackingId: string; status: string; productRequired: string | null; createdAt: Date }> = [];
    let totalOrdersByCustomer = 0;
    if (inquiry.customerId) {
      const [history, count] = await Promise.all([
        prisma.inquiry.findMany({
          where: { customerId: inquiry.customerId, id: { not: inquiry.id } },
          orderBy: { createdAt: 'desc' }, take: 10,
          select: { id: true, trackingId: true, status: true, productRequired: true, createdAt: true },
        }),
        prisma.inquiry.count({ where: { customerId: inquiry.customerId } }),
      ]);
      customerHistory = history;
      totalOrdersByCustomer = count;
    }

    return NextResponse.json({
      success: true,
      data: { ...inquiry, customerHistory, totalOrdersByCustomer, isReturningCustomer: totalOrdersByCustomer > 1 },
    });
  } catch (error) {
    console.error('Inquiry fetch error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch inquiry' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const parsed = updateInquirySchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: 'Validation error' }, { status: 400 });
    const { status, adminNotes, buyerNotes, statusNote, visibleToBuyer } = parsed.data;

    const existing = await prisma.inquiry.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ success: false, error: 'Inquiry not found' }, { status: 404 });

    const updateData: Record<string, unknown> = { status };
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;
    if (buyerNotes !== undefined) updateData.buyerNotes = buyerNotes;

    const [inquiry] = await prisma.$transaction([
      prisma.inquiry.update({
        where: { id: params.id },
        data: updateData,
        include: {
          statusHistory: { orderBy: { createdAt: 'desc' } },
          invoice: { include: { paymentRecords: true } },
          shipmentUpdates: { orderBy: { createdAt: 'desc' } },
          emailLogs: { orderBy: { createdAt: 'desc' }, take: 20 },
          evidenceImages: { orderBy: { createdAt: 'asc' } },
          customer: true,
        },
      }),
      ...(existing.status !== status
        ? [prisma.inquiryStatusHistory.create({
            data: { inquiryId: params.id, status, note: statusNote || null, visibleToBuyer: visibleToBuyer ?? true, createdBy: session.adminName || session.adminEmail },
          })]
        : []),
    ]);

    return NextResponse.json({ success: true, data: inquiry });
  } catch (error) {
    console.error('Inquiry update error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update inquiry' }, { status: 500 });
  }
}
