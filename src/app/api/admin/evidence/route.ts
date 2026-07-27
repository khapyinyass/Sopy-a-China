// src/app/api/admin/evidence/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';

export async function GET(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  const inquiryId = new URL(req.url).searchParams.get('inquiryId');
  if (!inquiryId) return NextResponse.json({ success: false, error: 'inquiryId required' }, { status: 400 });
  const images = await prisma.evidenceImage.findMany({ where: { inquiryId }, orderBy: { createdAt: 'asc' } });
  return NextResponse.json({ success: true, data: images });
}

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const { inquiryId, url, filename, caption, stage, visibleToBuyer } = await req.json();
    if (!inquiryId || !url || !filename) return NextResponse.json({ success: false, error: 'inquiryId, url, filename required' }, { status: 400 });
    const image = await prisma.evidenceImage.create({
      data: { inquiryId, url, filename, caption: caption || null, stage: stage || null, visibleToBuyer: visibleToBuyer !== false, uploadedBy: session.adminName || session.adminEmail },
    });
    return NextResponse.json({ success: true, data: image });
  } catch (e) { console.error(e); return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 }); }
}
