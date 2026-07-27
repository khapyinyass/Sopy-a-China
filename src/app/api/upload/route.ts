// src/app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const ALLOWED_TYPES = [
  'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'video/mp4', 'video/webm', 'video/quicktime'
];

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const folder = (formData.get('folder') as string) || 'customer-docs';

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid file type. Only JPEG, PNG, WebP, GIF, PDF, Word Documents, and MP4/WebM/QuickTime videos are allowed.'
      }, { status: 400 });
    }

    // Limit files to 25MB
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json({ success: false, error: 'File is too large. Maximum size is 25MB.' }, { status: 400 });
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    
    // Resolve upload directory
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder);
    await mkdir(uploadDir, { recursive: true });
    
    // Write file to local disk
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), fileBuffer);
    
    return NextResponse.json({
      success: true,
      data: {
        url: `/uploads/${folder}/${filename}`,
        filename,
        originalName: file.name,
        type: file.type
      }
    });
  } catch (error) {
    console.error('Public upload error:', error);
    return NextResponse.json({ success: false, error: 'Failed to upload file. Please try again.' }, { status: 500 });
  }
}
