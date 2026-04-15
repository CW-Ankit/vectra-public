export type DashboardLayout = 'list' | 'grid';

export interface DashboardFolder {
  id: string;
  name: string;
  color: string;
  isStarred: boolean;
  updatedAt: Date;
  kind: 'folder';
}

export interface DashboardFile {
  id: string;
  name: string;
  isStarred: boolean;
  tags: string[];
  updatedAt: Date;
  kind: 'file';
}

export interface DashboardListData {
  layout: DashboardLayout;
  folders: DashboardFolder[];
  files: DashboardFile[];
}
