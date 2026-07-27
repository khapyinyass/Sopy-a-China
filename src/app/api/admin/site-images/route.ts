// src/app/api/admin/site-images/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';
import { SITE_IMAGE_KEYS } from '@/types';

export async function GET() {
  try {
    const stored = await prisma.siteImage.findMany();
    const map: Record<string, string> = {};
    stored.forEach(s => { map[s.key] = s.url; });
    const result = SITE_IMAGE_KEYS.map(k => ({ ...k, currentUrl: map[k.key] || k.fallback, isCustom: !!map[k.key] }));
    return NextResponse.json({ success: true, data: result });
  } catch (e) { return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const { key, url } = await req.json();
    if (!key || !url) return NextResponse.json({ success: false, error: 'key and url required' }, { status: 400 });
    const found = SITE_IMAGE_KEYS.find(k => k.key === key);
    if (!found) return NextResponse.json({ success: false, error: 'Unknown image key' }, { status: 400 });
    const img = await prisma.siteImage.upsert({
      where: { key },
      update: { url, updatedBy: session.adminName || session.adminEmail },
      create: { key, label: found.label, url, description: found.description, updatedBy: session.adminName || session.adminEmail },
    });
    return NextResponse.json({ success: true, data: img });
  } catch (e) { return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 }); }
}
