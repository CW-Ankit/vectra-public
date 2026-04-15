import mongoose from 'mongoose';
import dbConnect from '../mongodb';
import File from '../models/File';
import Folder from '../models/Folder';

/**
 * Generic action response returned by file/folder mutation endpoints.
 */
export interface ItemActionResult {
  id: string;
  updatedAt: Date;
  isStarred?: boolean;
  tags?: string[];
  color?: string;
}

const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}){1,2}$/;

/**
 * Converts and validates a MongoDB ObjectId string.
 *
 * @param id - Raw id string.
 * @returns Parsed ObjectId.
 * @throws {Error} When the id is invalid.
 */
function toObjectId(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error('Invalid identifier');
  }

  return new mongoose.Types.ObjectId(id);
}

/**
 * Removes empty/duplicate tag values and caps total tag count.
 *
 * @param tags - Raw input tags.
 * @returns Cleaned list of tags with at most 20 entries.
 */
function normalizeTags(tags: string[]) {
  return [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))].slice(0, 20);
}

/**
 * Stars/un-stars a file for a specific user.
 *
 * @param userId - Owner of the file.
 * @param fileId - File identifier.
 * @param isStarred - Desired starred state.
 * @returns Updated file metadata.
 */
export async function setFileStarred(userId: string, fileId: string, isStarred: boolean): Promise<ItemActionResult> {
  await dbConnect();

  const now = new Date();
  const updated = await File.findOneAndUpdate(
    { _id: toObjectId(fileId), userId: toObjectId(userId), status: { $ne: 'deleted' } },
    { $set: { isStarred, updatedAt: now } },
    {
      new: true,
      lean: true,
      projection: { _id: 1, isStarred: 1, updatedAt: 1 },
    },
  );

  if (!updated) {
    throw new Error('File not found');
  }

  return {
    id: String(updated._id),
    isStarred: updated.isStarred,
    updatedAt: updated.updatedAt,
  };
}

/**
 * Stars/un-stars a folder for a specific user.
 *
 * @param userId - Owner of the folder.
 * @param folderId - Folder identifier.
 * @param isStarred - Desired starred state.
 * @returns Updated folder metadata.
 */
export async function setFolderStarred(userId: string, folderId: string, isStarred: boolean): Promise<ItemActionResult> {
  await dbConnect();

  const now = new Date();
  const updated = await Folder.findOneAndUpdate(
    { _id: toObjectId(folderId), userId: toObjectId(userId), status: { $ne: 'deleted' } },
    { $set: { isStarred, updatedAt: now } },
    {
      new: true,
      lean: true,
      projection: { _id: 1, isStarred: 1, updatedAt: 1 },
    },
  );

  if (!updated) {
    throw new Error('Folder not found');
  }

  return {
    id: String(updated._id),
    isStarred: updated.isStarred,
    updatedAt: updated.updatedAt,
  };
}

/**
 * Sets tags for a file. Folder tagging is intentionally unsupported.
 *
 * @param userId - Owner of the file.
 * @param fileId - File identifier.
 * @param tags - Desired set of tags.
 * @returns Updated file metadata with normalized tags.
 */
export async function setFileTags(userId: string, fileId: string, tags: string[]): Promise<ItemActionResult> {
  await dbConnect();

  const normalized = normalizeTags(tags);
  const now = new Date();
  const updated = await File.findOneAndUpdate(
    { _id: toObjectId(fileId), userId: toObjectId(userId), status: { $ne: 'deleted' } },
    { $set: { tags: normalized, updatedAt: now } },
    {
      new: true,
      lean: true,
      projection: { _id: 1, tags: 1, updatedAt: 1 },
    },
  );

  if (!updated) {
    throw new Error('File not found');
  }

  return {
    id: String(updated._id),
    tags: updated.tags,
    updatedAt: updated.updatedAt,
  };
}

/**
 * Sets folder color and removes legacy folder tags in a single fast update.
 *
 * @param userId - Owner of the folder.
 * @param folderId - Folder identifier.
 * @param color - Hex color string.
 * @returns Updated folder metadata containing color.
 */
export async function setFolderColor(userId: string, folderId: string, color: string): Promise<ItemActionResult> {
  if (!HEX_COLOR_PATTERN.test(color)) {
    throw new Error('Invalid color format. Use hex value like #3b82f6.');
  }

  await dbConnect();

  const now = new Date();
  const updated = await Folder.findOneAndUpdate(
    { _id: toObjectId(folderId), userId: toObjectId(userId), status: { $ne: 'deleted' } },
    {
      $set: { color: color.toLowerCase(), updatedAt: now },
      $unset: { tags: '' },
    },
    {
      new: true,
      lean: true,
      projection: { _id: 1, color: 1, updatedAt: 1 },
    },
  );

  if (!updated) {
    throw new Error('Folder not found');
  }

  return {
    id: String(updated._id),
    color: updated.color,
    updatedAt: updated.updatedAt,
  };
}

/**
 * Cleanup helper to remove legacy folder tags for a user in bulk.
 *
 * @param userId - User whose folders should be normalized.
 * @returns Number of modified folders.
 */
export async function removeLegacyFolderTags(userId: string): Promise<number> {
  await dbConnect();

  const result = await Folder.updateMany(
    { userId: toObjectId(userId), tags: { $exists: true } },
    { $unset: { tags: '' }, $set: { updatedAt: new Date() } },
  );

  return result.modifiedCount;
}
