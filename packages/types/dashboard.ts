/**
 * Dashboard layout mode supported by clients.
 */
export type DashboardLayout = 'list' | 'grid';

/**
 * Folder item displayed in dashboard responses.
 */
export interface DashboardFolder {
  id: string;
  name: string;
  color: string;
  isStarred: boolean;
  updatedAt: Date;
  kind: 'folder';
}

/**
 * File item displayed in dashboard responses.
 */
export interface DashboardFile {
  id: string;
  name: string;
  isStarred: boolean;
  tags: string[];
  updatedAt: Date;
  kind: 'file';
}

/**
 * Aggregate dashboard listing data.
 */
export interface DashboardListData {
  layout: DashboardLayout;
  folders: DashboardFolder[];
  files: DashboardFile[];
}

/**
 * Search request parameters.
 */
export interface SearchRequest {
  q?: string;
  tags?: string;
  limit?: number;
  offset?: number;
}

/**
 * Search response data.
 */
export interface SearchResponse {
  success: boolean;
  files: DashboardFile[];
  total: number;
  limit: number;
  offset: number;
}
