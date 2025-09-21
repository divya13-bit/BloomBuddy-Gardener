import { createWriteStream } from 'fs';
import { mkdir, stat } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export const runtime = 'nodejs';

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const data = await req.formData();
  const file = data.get('file');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No file' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const hash = crypto.createHash('md5').update(buffer).digest('hex').slice(0, 8);
  const ext = path.extname(file.name) || '.jpg';

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  try { await stat(uploadsDir); } catch { await mkdir(uploadsDir, { recursive: true }); }

  const filename = `plant-${Date.now()}-${hash}${ext}`;
  const filepath = path.join(uploadsDir, filename);

  await new Promise((resolve, reject) => {
    const stream = createWriteStream(filepath);
    stream.on('error', reject);
    stream.on('finish', resolve);
    stream.end(buffer);
  });

  return NextResponse.json({ path: `/uploads/${filename}` });
}
