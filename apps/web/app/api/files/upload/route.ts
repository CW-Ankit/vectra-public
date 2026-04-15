import { NextResponse } from 'next/server';
import { dbConnect, File as FileModel } from '@vectra/db';
import { getSession } from '@vectra/auth';
import { uploadToTelegram, uploadToCloudinary, processVideoQualities } from '@vectra/utils';
import { cookies } from 'next/headers';
import crypto from 'crypto';

const CHUNK_SIZE = 1.9 * 1024 * 1024 * 1024; 

export async function POST(req: Request) {
  try {
    const session = await getSession(await cookies());
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const userId = session.user.id.toString();
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const folderId = formData.get('folderId') || null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const fullBuffer = Buffer.from(arrayBuffer);
    
    const hash = crypto.createHash('sha256').update(fullBuffer).digest('hex');

    let existingFile = await FileModel.findOne({ 
      userId: userId, 
      hash: hash,
      status: 'active'
    });

    if (existingFile) {
      const newFile = await FileModel.create({
        userId: userId,
        folderId: folderId || null,
        name: file.name,
        mimeType: file.type,
        size: file.size,
        hash: hash,
        chunks: existingFile.chunks,
      });
      return NextResponse.json({ success: true, file: newFile, deduplicated: true });
    }

    const chunks: any[] = [];
    const numChunks = Math.ceil(fullBuffer.length / CHUNK_SIZE);

    for (let i = 0; i < numChunks; i++) {
      const start = i * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, fullBuffer.length);
      const chunkBuffer = fullBuffer.subarray(start, end);
      
      const chunkName = numChunks > 1 ? `${file.name}.part${i + 1}` : file.name;
      const telegramData = await uploadToTelegram(chunkBuffer, chunkName, file.type);
      
      chunks.push({
        fileId: telegramData.file_id,
        messageId: telegramData.message_id,
        chunkIndex: i
      });
    }

    let previewUrl = null;
    let qualities = {};
    const isVideo = file.type.startsWith('video/');
    const isPreviewable = file.type.startsWith('image/') || isVideo || file.type === 'application/pdf';
    
    if (isPreviewable && file.size < 100 * 1024 * 1024) {
      try {
        previewUrl = await uploadToCloudinary(fullBuffer, 'vectra/previews');
      } catch (cloudinaryError) {
        console.error('Cloudinary Upload Error:', cloudinaryError);
      }
    }

    if (isVideo) {
      try {
        qualities = await processVideoQualities(fullBuffer, file.name);
      } catch (error) {
        console.error('Video Transcoding Error:', error);
      }
    }

    const newFile = await FileModel.create({
      userId: userId,
      folderId: folderId || null,
      name: file.name,
      mimeType: file.type,
      size: file.size,
      hash: hash,
      chunks: chunks,
      previewUrl: previewUrl,
      qualities: qualities,
    });

    return NextResponse.json({ success: true, file: newFile });
  } catch (error: any) {
    console.error('Upload Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
