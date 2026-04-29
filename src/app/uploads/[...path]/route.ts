import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';

const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
};

export async function GET(
  _req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');

  // Reconstruct the relative path and resolve it
  const relativePath = params.path.map(decodeURIComponent).join('/');
  const fullPath = path.resolve(uploadsDir, relativePath);

  // Security: prevent path traversal outside uploads dir
  if (!fullPath.startsWith(uploadsDir + path.sep) && fullPath !== uploadsDir) {
    return new NextResponse('Not Found', { status: 404 });
  }

  try {
    const file = await readFile(fullPath);
    const ext = path.extname(fullPath).replace('.', '').toLowerCase();
    const contentType = MIME[ext] ?? 'application/octet-stream';

    return new NextResponse(file, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new NextResponse('Not Found', { status: 404 });
  }
}
