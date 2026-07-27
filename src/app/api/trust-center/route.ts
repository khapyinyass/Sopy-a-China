// src/app/api/trust-center/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const items = await prisma.trustItem.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error('Trust Center fetch error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch trust items' }, { status: 500 });
  }
}
