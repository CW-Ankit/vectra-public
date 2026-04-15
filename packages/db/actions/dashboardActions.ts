import mongoose from 'mongoose';
import dbConnect from '../mongodb';
import File from '../models/File';
import Folder from '../models/Folder';

/**
 * Dashboard layout mode supported by the client UI.
 */
export type DashboardLayout = 'list' | 'grid';

/**
 * Serialized folder record returned in dashboard listings.
 */
export interface DashboardFolderItem {
  id: string;
  name: string;
  color: string;
  isStarred: boolean;
  updatedAt: Date;
  kind: 'folder';
}

/**
 * Serialized file record returned in dashboard listings.
 */
export interface DashboardFileItem {
  id: string;
  name: string;
  isStarred: boolean;
  tags: string[];
  updatedAt: Date;
  kind: 'file';
}

/**
 * Combined dashboard payload shape for list retrieval.
 */
export interface DashboardListResponse {
  layout: DashboardLayout;
  folders: DashboardFolderItem[];
  files: DashboardFileItem[];
}

/**
 * Converts a string id to a MongoDB ObjectId after validation.
 *
 * @param id - Raw object id candidate from a caller.
 * @returns A valid MongoDB ObjectId.
 * @throws {Error} When the identifier is not a valid ObjectId.
 */
function toObjectId(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error('Invalid identifier');
  }

  return new mongoose.Types.ObjectId(id);
}

/**
 * Returns dashboard list data with folder colors for immediate frontend reflection.
 *
 * @param userId - Current authenticated user id.
 * @param options - Optional parent folder and preferred layout mode.
 * @returns Normalized folders and files for the requested location.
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
