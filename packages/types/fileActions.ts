export interface StarItemInput {
  userId: string;
  id: string;
  isStarred: boolean;
}

export interface TagFileInput {
  userId: string;
  fileId: string;
  tags: string[];
}

export interface ColorFolderInput {
  userId: string;
  folderId: string;
  color: string;
}

export interface ItemActionResponse {
  id: string;
  updatedAt: Date;
  isStarred?: boolean;
  tags?: string[];
  color?: string;
}
