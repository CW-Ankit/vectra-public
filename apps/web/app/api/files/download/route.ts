import { NextResponse } from 'next/server';
import { dbConnect, File as FileModel } from '@vectra/db';
import { getSession } from '@vectra/auth';
import { getTelegramDownloadUrl } from '@vectra/utils';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
  try {
    const session = await getSession(await cookies());
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const fileId = searchParams.get('fileId');

    if (!fileId) {
      return NextResponse.json({ error: 'File ID is required' }, { status: 400 });
    }

    await dbConnect();
    const file = await FileModel.findOne({ _id: fileId, userId: session.user.id.toString() });

    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Since we are using CHUNKED upload, for now, let's just get the first chunk's URL
    // for preview and simple playback if it's not a multi-chunk file.
    // If it is multi-chunk, we might need a more complex streaming proxy.
    const firstChunk = file.chunks[0];
    if (!firstChunk) {
      return NextResponse.json({ error: 'No chunks found for this file' }, { status: 404 });
    }

    const url = await getTelegramDownloadUrl(firstChunk.fileId);
    const proxy = searchParams.get('proxy') === 'true';

    if (proxy) {
      const response = await fetch(url);
      const blob = await response.blob();
      return new NextResponse(blob, {
        headers: {
          'Content-Type': file.mimeType || 'application/octet-stream',
          'Content-Disposition': `inline; filename="${file.name}"`,
        },
      });
    }
    
    return NextResponse.json({ success: true, url, mimeType: file.mimeType });
  } catch (error: any) {
    console.error('Download Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
