import mongoose from 'mongoose';
import dbConnect from '../mongodb';
import File from '../models/File';
import Folder from '../models/Folder';

export type DashboardLayout = 'list' | 'grid';

export interface DashboardFolderItem {
  id: string;
  name: string;
  color: string;
  isStarred: boolean;
  updatedAt: Date;
  kind: 'folder';
}

export interface DashboardFileItem {
  id: string;
  name: string;
  isStarred: boolean;
  tags: string[];
  updatedAt: Date;
  kind: 'file';
}

export interface DashboardListResponse {
  layout: DashboardLayout;
  folders: DashboardFolderItem[];
  files: DashboardFileItem[];
}

function toObjectId(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error('Invalid identifier');
  }

  return new mongoose.Types.ObjectId(id);
}

/**
 * Returns dashboard list data with folder colors for immediate frontend reflection.
 */
export async function getDashboardList(
  userId: string,
  options?: { parentId?: string | null; layout?: DashboardLayout },
): Promise<DashboardListResponse> {
  await dbConnect();

  const queryParent = options?.parentId === null || options?.parentId === undefined
    ? null
    : toObjectId(options.parentId);

  const filter = {
    userId: toObjectId(userId),
    status: 'active',
  };

  const [folders, files] = await Promise.all([
    Folder.find(
      {
        ...filter,
        parentId: queryParent,
      },
      { _id: 1, name: 1, color: 1, isStarred: 1, updatedAt: 1 },
      { lean: true },
    ).sort({ isStarred: -1, name: 1 }),
    File.find(
      {
        ...filter,
        folderId: queryParent,
      },
      { _id: 1, name: 1, isStarred: 1, tags: 1, updatedAt: 1 },
      { lean: true },
    ).sort({ isStarred: -1, name: 1 }),
  ]);

  return {
    layout: options?.layout ?? 'list',
    folders: folders.map((folder) => ({
      id: String(folder._id),
      name: folder.name,
      color: folder.color ?? '#3b82f6',
      isStarred: folder.isStarred,
      updatedAt: folder.updatedAt,
      kind: 'folder',
    })),
    files: files.map((file) => ({
      id: String(file._id),
      name: file.name,
      isStarred: file.isStarred,
      tags: file.tags ?? [],
      updatedAt: file.updatedAt,
      kind: 'file',
    })),
  };
}
