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

    // If it is multi-chunk, we use a streaming proxy to combine all chunks into one response.
    const proxy = searchParams.get('proxy') === 'true';

    if (proxy) {
      const stream = new ReadableStream({
        async start(controller) {
          try {
            for (const chunk of file.chunks) {
              const chunkUrl = await getTelegramDownloadUrl(chunk.fileId);
              const response = await fetch(chunkUrl);
              
              if (!response.ok) {
                throw new Error(`Failed to fetch chunk ${chunk.chunkIndex}: ${response.statusText}`);
              }
              
              const reader = response.body?.getReader();
              if (!reader) {
                throw new Error(`Failed to get reader for chunk ${chunk.chunkIndex}`);
              }
              
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                controller.enqueue(value);
              }
            }
            controller.close();
          } catch (err: any) {
            console.error('Stream Error:', err);
            controller.error(err);
          }
        },
      });

      return new NextResponse(stream, {
        headers: {
          'Content-Type': file.mimeType || 'application/octet-stream',
          'Content-Disposition': `inline; filename="${file.name}"`,
          'Content-Length': file.size ? file.size.toString() : undefined,
        },
      });
    }

    // For non-proxied requests (e.g. simple previews), we provide the URL of the first chunk.
    const firstChunk = file.chunks[0];
    if (!firstChunk) {
      return NextResponse.json({ error: 'No chunks found for this file' }, { status: 404 });
    }

    const url = await getTelegramDownloadUrl(firstChunk.fileId);
    return NextResponse.json({ success: true, url, mimeType: file.mimeType });
  } catch (error: any) {
    console.error('Download Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
