import { NextResponse } from 'next/server';
import { dbConnect, File, Folder } from '@vectra/db';
import { getSession } from '@vectra/auth';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const session = await getSession(await cookies());
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const { id, type, action, tags, color } = body;

    if (!id || !type || !action) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const Model = type === 'folder' ? Folder : File;
    const item = await Model.findOne({ _id: id, userId: session.user.id.toString() });

    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    switch (action) {
      case 'star':
        item.isStarred = true;
        break;
      case 'unstar':
        item.isStarred = false;
        break;
      case 'trash':
        item.status = 'trashed';
        item.trashedAt = new Date();
        break;
      case 'restore':
        item.status = 'active';
        item.trashedAt = null;
        break;
      case 'tag':
        if (Array.isArray(tags)) item.tags = tags;
        break;
      case 'color':
        if (type === 'folder' && color) item.color = color;
        break;
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    // Explicitly update if it's not a standard Mongoose save (to ensure Star works)
    if (action === 'star' || action === 'unstar') {
      await Model.updateOne({ _id: id }, { isStarred: item.isStarred });
    } else {
      await item.save();
    }

    return NextResponse.json({ success: true, item });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession(await cookies());
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (!id || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const Model = type === 'folder' ? Folder : File;
    const item = await Model.findOneAndDelete({ _id: id, userId: session.user.id.toString() });

    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
