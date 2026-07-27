// src/app/api/admin/me/route.ts
import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/session';

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({
    success: true,
    data: {
      id: session.adminId,
      email: session.adminEmail,
      name: session.adminName,
    },
  });
}
