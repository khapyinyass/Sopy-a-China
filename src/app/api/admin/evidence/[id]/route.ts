// src/app/api/admin/evidence/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';
import { unlink } from 'fs/promises';
import path from 'path';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const img = await prisma.evidenceImage.update({
      where: { id: params.id },
      data: {
        ...(body.caption !== undefined && { caption: body.caption }),
        ...(body.stage !== undefined && { stage: body.stage }),
        ...(body.visibleToBuyer !== undefined && { visibleToBuyer: body.visibleToBuyer }),
      },
    });
    return NextResponse.json({ success: true, data: img });
  } catch (e) { return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 }); }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const img = await prisma.evidenceImage.findUnique({ where: { id: params.id } });
    if (!img) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    if (img.url.startsWith('/uploads/')) {
      try { await unlink(path.join(process.cwd(), 'public', img.url)); } catch {}
    }
    await prisma.evidenceImage.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (e) { return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 }); }
}
