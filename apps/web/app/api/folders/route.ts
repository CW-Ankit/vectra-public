import { NextResponse } from 'next/server';
import { dbConnect, Folder } from '@vectra/db';
import { getSession } from '@vectra/auth';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const session = await getSession(await cookies());
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { name, parentId } = await req.json();

    if (!name) {
      return NextResponse.json({ error: 'Missing folder name' }, { status: 400 });
    }

    const folder = await Folder.create({
      userId: session.user.id.toString(),
      parentId: parentId || null,
      name,
    });

    return NextResponse.json({ success: true, folder });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
