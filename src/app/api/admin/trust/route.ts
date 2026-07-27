// src/app/api/admin/trust/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';

export async function GET(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const items = await prisma.trustItem.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error('Failed to fetch admin trust items:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch trust items' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { type, title, description, mediaUrl, rating, authorName, authorRole, companyName, featured } = body;

    if (!type || !title) {
      return NextResponse.json({ success: false, error: 'Type and Title are required' }, { status: 400 });
    }

    const item = await prisma.trustItem.create({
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

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error('Failed to create trust item:', error);
    return NextResponse.json({ success: false, error: 'Failed to create trust item' }, { status: 500 });
  }
}
