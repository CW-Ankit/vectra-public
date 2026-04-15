/**
 * Payload for starring/un-starring a file or folder.
 */
export interface StarItemInput {
  userId: string;
  id: string;
  isStarred: boolean;
}

/**
 * Payload for assigning tags to a file.
 */
export interface TagFileInput {
  userId: string;
  fileId: string;
  tags: string[];
}

/**
 * Payload for assigning a color to a folder.
 */
export interface ColorFolderInput {
  userId: string;
  folderId: string;
  color: string;
}

/**
 * Shared response shape for item mutation operations.
 */
export interface ItemActionResponse {
  id: string;
  updatedAt: Date;
  isStarred?: boolean;
  tags?: string[];
  color?: string;
}
