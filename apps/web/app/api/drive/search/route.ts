import { NextResponse } from 'next/server';
import { dbConnect, File } from '@vectra/db';
import { getSession } from '@vectra/auth';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
  try {
    const session = await getSession(await cookies());
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const userId = session.user.id.toString();
    const { searchParams } = new URL(req.url);
    
    const query = searchParams.get('q');
    const tags = searchParams.get('tags'); // Comma-separated tags
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    if (!query && !tags) {
      return NextResponse.json({ error: 'Search query or tags are required' }, { status: 400 });
    }

    const fileQuery: any = { userId, status: 'active' };

    if (query) {
      fileQuery.name = { $regex: query, $options: 'i' };
    }

    if (tags) {
      const tagList = tags.split(',').filter(Boolean);
      if (tagList.length > 0) {
        // Find files that have ALL the specified tags
        fileQuery.tags = { $all: tagList };
      }
    }

    const files = await File.find(fileQuery)
      .sort({ updatedAt: -1 })
      .skip(offset)
      .limit(limit);

    const total = await File.countDocuments(fileQuery);

    return NextResponse.json({
      success: true,
      files,
      total,
      limit,
      offset,
    });
  } catch (error: any) {
    console.error('Search Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
