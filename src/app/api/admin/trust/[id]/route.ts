// src/app/api/admin/trust/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = params;
    const body = await req.json();
    const { type, title, description, mediaUrl, rating, authorName, authorRole, companyName, featured } = body;

    if (!type || !title) {
      return NextResponse.json({ success: false, error: 'Type and Title are required' }, { status: 400 });
    }

    const updated = await prisma.trustItem.update({
      where: { id },
      data: {
        type,
        title,
        description: description || null,
        mediaUrl: mediaUrl || null,
        rating: rating ? parseInt(rating) : null,
        authorName: authorName || null,
        authorRole: authorRole || null,
        companyName: companyName || null,
        featured: !!featured,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Failed to update trust item:', error);
    return NextResponse.json({ success: false, error: 'Failed to update trust item' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = params;
    await prisma.trustItem.delete({
      where: { id },
    });
    return NextResponse.json({ success: true, message: 'Trust item deleted successfully' });
  } catch (error) {
    console.error('Failed to delete trust item:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete trust item' }, { status: 500 });
  }
}
