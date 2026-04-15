import { NextResponse } from 'next/server';
import { dbConnect, File, Folder } from '@vectra/db';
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
    const folderId = searchParams.get('folderId') === 'null' ? null : searchParams.get('folderId');
    const view = searchParams.get('view') || 'drive';

    let folderQuery: any = { userId };
    let fileQuery: any = { userId };
    let folderSort: any = { name: 1 };
    let fileSort: any = { updatedAt: -1 };

    switch (view) {
      case 'recent':
        folderQuery = null; // Don't show folders in recent view
        fileQuery.status = 'active';
        fileSort = { updatedAt: -1 };
        break;
      case 'starred':
        folderQuery.isStarred = true;
        folderQuery.status = 'active';
        fileQuery.isStarred = true;
        fileQuery.status = 'active';
        break;
      case 'trash':
        folderQuery.status = 'trashed';
        fileQuery.status = 'trashed';
        break;
      case 'drive':
      default:
        folderQuery.parentId = folderId || null;
        folderQuery.status = 'active';
        fileQuery.folderId = folderId || null;
        fileQuery.status = 'active';
        break;
    }

    const [folders, files] = await Promise.all([
      folderQuery ? Folder.find(folderQuery).sort(folderSort) : Promise.resolve([]),
      fileQuery ? File.find(fileQuery).sort(fileSort).limit(view === 'recent' ? 50 : 1000) : Promise.resolve([])
    ]);
    return NextResponse.json({ 
      success: true, 
      folders, 
      files 
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
