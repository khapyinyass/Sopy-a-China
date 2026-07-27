// src/app/api/admin/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/session';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const ALLOWED = [
  'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif',
  'application/pdf',
  'video/mp4', 'video/webm', 'video/quicktime'
];

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const folder = (formData.get('folder') as string) || 'evidence';
    if (!file) return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    if (!ALLOWED.includes(file.type)) return NextResponse.json({ success: false, error: 'Invalid file type. JPEG, PNG, WebP, GIF, PDF, and videos (MP4, WebM, QuickTime) only.' }, { status: 400 });
    if (file.size > 25 * 1024 * 1024) return NextResponse.json({ success: false, error: 'File too large. Max 25MB.' }, { status: 400 });
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder);
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ success: true, data: { url: `/uploads/${folder}/${filename}`, filename, originalName: file.name } });
  } catch (e) {
    console.error('Upload error:', e);
    return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
  }
}
