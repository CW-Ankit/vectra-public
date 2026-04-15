"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/logo";
import { useToast } from "@/components/toast";
import { Modal } from "@/components/modal";
import { 
  Plus, 
  Search, 
  HardDrive, 
  Clock, 
  Star, 
  Trash2, 
  Folder as FolderIcon, 
  File as LucideFileIcon, 
  Grid, 
  List, 
  MoreVertical,
  Upload,
  LogOut,
  Settings,
  Loader2,
  ChevronRight,
  X,
  RotateCcw,
  Tag,
  Palette
} from "lucide-react";
import { FileIcon } from "@/components/file-icon";
import { VideoPlayer } from "@/components/video-player";
import { DocumentEditor } from "@/components/document-editor";
import { cn } from "@/lib/utils";

interface DashboardClientProps {
  user: {
    id: string;
    username: string;
  };
}

export default function DashboardClient({ user }: DashboardClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastPreviewRequestId = useRef<string | null>(null);
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState<'drive' | 'recent' | 'starred' | 'trash'>('drive');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [folders, setFolders] = useState<any[]>([]);
  const [files, setFiles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<{id: string, name: string}[]>([]);
  
  // UI States
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  // Tag Modal State
  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [taggingItem, setTaggingItem] = useState<{id: string, type: 'file' | 'folder', tags: string[] } | null>(null);
  const [newTag, setNewTag] = useState("");

  // Color Modal State
  const [isColorModalOpen, setIsColorModalOpen] = useState(false);
  const [coloringFolderId, setColoringFolderId] = useState<string | null>(null);
  
  // Upload States
  const [uploads, setUploads] = useState<Record<string, { progress: number, name: string, status: string }>>({});

  // Preview States
  const [selectedFile, setSelectedFile] = useState<any | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fetchDriveData = useCallback(async (showLoading = false) => {
    if (showLoading) setIsLoading(true);
    try {
      let url = `/api/drive?view=${activeTab}`;
      if (activeTab === 'drive' && currentFolderId) {
        url += `&folderId=${currentFolderId}`;
      }
      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setFolders(data.folders || []);
        setFiles(data.files || []);
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to fetch data", type: "error" });
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, [activeTab, currentFolderId, toast]);

  useEffect(() => {
    fetchDriveData(true);
  }, [fetchDriveData]);

  async function handleFileClick(file: any) {
    if (activeTab === 'trash') return;
    setSelectedFile(file);
    setIsPreviewModalOpen(true);
    setPreviewUrl(null); 

    const requestId = Math.random().toString(36);
    lastPreviewRequestId.current = requestId;

    try {
      const response = await fetch(`/api/files/download?fileId=${file._id}`);
      const data = await response.json();
      
      // Prevent race condition: only update if this was the last request
      if (lastPreviewRequestId.current === requestId && data.success) {
        setPreviewUrl(data.url);
      }
    } catch (error) {
      if (lastPreviewRequestId.current === requestId) {
        toast({ title: "Error", description: "Failed to load preview", type: "error" });
      }
    }
  }

  async function handleAction(id: string, type: 'file' | 'folder', action: 'star' | 'unstar' | 'trash' | 'restore' | 'tag' | 'color', extraData?: any) {
    // --- 1. Comprehensive Optimistic Updates ---
    
    // Star/Unstar
    if (action === 'star' || action === 'unstar') {
      const isStarred = action === 'star';
      const updater = (items: any[]) => items.map(f => f._id === id ? { ...f, isStarred } : f);
      
      if (activeTab === 'starred' && action === 'unstar') {
        // Remove from view if in Starred tab
        if (type === 'file') setFiles(files.filter(f => f._id !== id));
        else setFolders(folders.filter(f => f._id !== id));
      } else {
        if (type === 'file') setFiles(updater(files));
        else setFolders(updater(folders));
      }
    } 
    // Trash/Restore
    else if (action === 'trash' || action === 'restore') {
      // Always remove from current view if it's a state change (active -> trash or trash -> active)
      if (type === 'file') setFiles(files.filter(f => f._id !== id));
      else setFolders(folders.filter(f => f._id !== id));
    }
    // Tagging
    else if (action === 'tag') {
      const updater = (items: any[]) => items.map(f => f._id === id ? { ...f, tags: extraData.tags } : f);
      if (type === 'file') setFiles(updater(files));
      else setFolders(updater(folders));
    }
    // Coloring
    else if (action === 'color') {
      const updater = (items: any[]) => items.map(f => f._id === id ? { ...f, color: extraData.color } : f);
      setFolders(updater(folders));
    }

    try {
      const response = await fetch('/api/drive/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type, action, ...extraData }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Action failed");
      
      // Silent sync if needed (usually only for complex actions)
      if (['trash', 'restore'].includes(action)) {
        fetchDriveData(false);
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, type: "error" });
      fetchDriveData(false); // Revert to server truth on error
    }
  }

  async function handleTagsUpdate() {
    if (!taggingItem) return;
    await handleAction(taggingItem.id, taggingItem.type, 'tag', { tags: taggingItem.tags });
    setIsTagModalOpen(false);
  }

  async function handleColorUpdate(color: string) {
    if (!coloringFolderId) return;
    await handleAction(coloringFolderId, 'folder', 'color', { color });
    setIsColorModalOpen(false);
  }

  async function handleDelete(id: string, type: 'file' | 'folder') {
    if (!confirm("Permanently delete? This cannot be undone.")) return;
    
    // Optimistic remove
    if (type === 'file') setFiles(files.filter(f => f._id !== id));
    else setFolders(folders.filter(f => f._id !== id));

    try {
      const response = await fetch(`/api/drive/actions?id=${id}&type=${type}`, { method: 'DELETE' });
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
    } catch (error: any) {
      toast({ title: "Error", description: error.message, type: "error" });
      fetchDriveData(false);
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (error) {
      toast({ title: "Logout Failed", type: "error" });
    } finally {
      setIsLoggingOut(false);
    }
  }

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const uploadId = Math.random().toString(36).substring(7);
    setUploads(prev => ({ ...prev, [uploadId]: { name: file.name, progress: 0, status: 'uploading' } }));
    const formData = new FormData();
    formData.append('file', file);
    if (currentFolderId) formData.append('folderId', currentFolderId);
    try {
      const response = await fetch('/api/files/upload', { method: 'POST', body: formData });
      const data = await response.json();
      if (data.success) {
        setUploads(prev => ({ ...prev, [uploadId]: { ...prev[uploadId], progress: 100, status: 'complete' } }));
        fetchDriveData(false);
        setTimeout(() => setUploads(prev => { const next = { ...prev }; delete next[uploadId]; return next; }), 3000);
      }
    } catch (error: any) {
      setUploads(prev => ({ ...prev, [uploadId]: { ...prev[uploadId], status: 'error' } }));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleCreateFolder() {
    if (!newFolderName.trim()) return;
    setIsCreatingFolder(true);
    try {
      const response = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newFolderName, parentId: currentFolderId }),
      });
      const data = await response.json();
      if (data.success) {
        setIsFolderModalOpen(false);
        setNewFolderName("");
        fetchDriveData(false);
      }
    } finally {
      setIsCreatingFolder(false);
    }
  }

  function formatSize(bytes: number) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  function handleFolderClick(folder: any) {
    if (activeTab === 'trash') return;
    setBreadcrumbs([...breadcrumbs, { id: folder._id, name: folder.name }]);
    setCurrentFolderId(folder._id);
    setActiveTab('drive');
  }

  function navigateToBreadcrumb(index: number) {
    setActiveTab('drive');
    if (index === -1) {
      if (currentFolderId === null) return; // Already at root
      setBreadcrumbs([]);
      setCurrentFolderId(null);
    } else {
      const target = breadcrumbs[index];
      if (currentFolderId === target.id) return; // Already there
      const newBreadcrumbs = breadcrumbs.slice(0, index + 1);
      setBreadcrumbs(newBreadcrumbs);
      setCurrentFolderId(newBreadcrumbs[index].id);
    }
  }

  function switchTab(tab: 'drive' | 'recent' | 'starred' | 'trash') {
    if (activeTab === tab && currentFolderId === null) return;
    setActiveTab(tab);
    setCurrentFolderId(null);
    setBreadcrumbs([]);
  }

  const isEmpty = folders.length === 0 && files.length === 0;

  const renderActionButtons = (item: any, type: 'file' | 'folder') => (
    <div className={cn(
      "flex gap-1 transition-opacity",
      viewMode === 'grid' ? "absolute top-2 right-2 opacity-0 group-hover:opacity-100" : "opacity-0 group-hover:opacity-100"
    )}>
      <Button 
        variant="ghost" 
        size="icon" 
        className={cn(
          "h-8 w-8 rounded-lg bg-background/80 backdrop-blur-sm shadow-sm hover:text-amber-500", 
          item.isStarred && "text-amber-500 opacity-100"
        )} 
        onClick={(e) => {
          e.stopPropagation();
          handleAction(item._id, type, item.isStarred ? 'unstar' : 'star');
        }}
      >
        <Star className={cn("h-4 w-4", item.isStarred && "fill-current")} />
      </Button>

      {activeTab !== 'trash' && (
        <>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 rounded-lg bg-background/80 backdrop-blur-sm shadow-sm hover:text-primary" 
            title="Tags"
            onClick={(e) => {
              e.stopPropagation();
              setTaggingItem({ id: item._id, type, tags: item.tags || [] });
              setIsTagModalOpen(true);
            }}
          >
            <Tag className="h-4 w-4" />
          </Button>
          {type === 'folder' && (
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 rounded-lg bg-background/80 backdrop-blur-sm shadow-sm hover:text-primary" 
              title="Folder Color"
              onClick={(e) => {
                e.stopPropagation();
                setColoringFolderId(item._id);
                setIsColorModalOpen(true);
              }}
            >
              <Palette className="h-4 w-4" />
            </Button>
          )}
        </>
      )}
      
      {activeTab === 'trash' ? (
        <>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 rounded-lg bg-background/80 backdrop-blur-sm shadow-sm hover:text-emerald-500" 
            onClick={(e) => { e.stopPropagation(); handleAction(item._id, type, 'restore'); }}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 rounded-lg bg-background/80 backdrop-blur-sm shadow-sm hover:text-destructive" 
            onClick={(e) => { e.stopPropagation(); handleDelete(item._id, type); }}
          >
            <X className="h-4 w-4" />
          </Button>
        </>
      ) : (
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 rounded-lg bg-background/80 backdrop-blur-sm shadow-sm hover:text-destructive" 
          onClick={(e) => { e.stopPropagation(); handleAction(item._id, type, 'trash'); }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden transition-colors duration-300">
      <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

      {/* Folder Creation Modal */}
      <Modal isOpen={isFolderModalOpen} onClose={() => setIsFolderModalOpen(false)} title="New Folder">
        <Input placeholder="Folder Name" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} autoFocus onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()} />
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="ghost" onClick={() => setIsFolderModalOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateFolder} disabled={isCreatingFolder}>Create</Button>
        </div>
      </Modal>

      {/* Tagging Modal */}
      <Modal isOpen={isTagModalOpen} onClose={() => setIsTagModalOpen(false)} title="Manage Tags">
        <div className="flex gap-2 mb-4">
          <Input 
            placeholder="Add tag..." 
            value={newTag} 
            onChange={(e) => setNewTag(e.target.value)} 
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newTag.trim() && taggingItem) {
                setTaggingItem({ ...taggingItem, tags: [...taggingItem.tags, newTag.trim()] });
                setNewTag("");
              }
            }} 
          />
          <Button onClick={() => { 
            if (newTag.trim() && taggingItem) { 
              setTaggingItem({ ...taggingItem, tags: [...taggingItem.tags, newTag.trim()] }); 
              setNewTag(""); 
            } 
          }}>Add</Button>
        </div>
        <div className="flex flex-wrap gap-2 min-h-[60px] p-3 bg-muted/20 rounded-xl border">
          {taggingItem?.tags.map((tag, i) => (
            <span key={i} className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary text-xs font-bold rounded-lg group">
              {tag}
              <button onClick={() => setTaggingItem({ ...taggingItem!, tags: taggingItem!.tags.filter((_, idx) => idx !== i) })}>
                <X className="h-3 w-3 hover:text-destructive" />
              </button>
            </span>
          ))}
          {(!taggingItem || taggingItem.tags.length === 0) && <p className="text-xs text-muted-foreground italic">No tags added yet.</p>}
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="ghost" onClick={() => setIsTagModalOpen(false)}>Cancel</Button>
          <Button onClick={handleTagsUpdate} disabled={!taggingItem}>Save Tags</Button>
        </div>
      </Modal>

      {/* Color Modal */}
      <Modal isOpen={isColorModalOpen} onClose={() => setIsColorModalOpen(false)} title="Folder Color">
        <div className="grid grid-cols-5 gap-3">
          {['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280', '#06b6d4', '#f97316', '#71717a'].map(color => (
            <button 
              key={color} 
              className="w-10 h-10 rounded-full border-2 border-transparent hover:scale-110 transition-transform shadow-sm"
              style={{ backgroundColor: color }}
              onClick={() => handleColorUpdate(color)}
            />
          ))}
        </div>
      </Modal>

      <aside className="w-64 border-r flex flex-col bg-muted/20">
        <div className="p-6"> <Logo /> </div>
        <div className="px-4 py-2 space-y-2">
          <Button onClick={() => fileInputRef.current?.click()} className="w-full justify-start gap-2 shadow-sm rounded-xl h-11 bg-primary text-primary-foreground hover:bg-primary/90 transition-all"> <Plus className="h-4 w-4" /> Upload File </Button>
          <Button variant="outline" onClick={() => setIsFolderModalOpen(true)} className="w-full justify-start gap-2 shadow-sm rounded-xl h-11 border-muted"> <FolderIcon className="h-4 w-4" /> New Folder </Button>
        </div>
        <nav className="flex-1 px-3 py-6 space-y-1">
          <Button variant="ghost" onClick={() => switchTab('drive')} className={`w-full justify-start gap-3 rounded-xl h-10 ${activeTab === 'drive' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted opacity-70 hover:opacity-100'}`}> <HardDrive className="h-4 w-4" /> My Drive </Button>
          <Button variant="ghost" onClick={() => switchTab('recent')} className={`w-full justify-start gap-3 rounded-xl h-10 ${activeTab === 'recent' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted opacity-70 hover:opacity-100'}`}> <Clock className="h-4 w-4" /> Recent </Button>
          <Button variant="ghost" onClick={() => switchTab('starred')} className={`w-full justify-start gap-3 rounded-xl h-10 ${activeTab === 'starred' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted opacity-70 hover:opacity-100'}`}> <Star className="h-4 w-4" /> Starred </Button>
          <Button variant="ghost" onClick={() => switchTab('trash')} className={`w-full justify-start gap-3 rounded-xl h-10 ${activeTab === 'trash' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted opacity-70 hover:opacity-100'}`}> <Trash2 className="h-4 w-4" /> Trash </Button>
        </nav>
        <div className="p-4 border-t bg-muted/10">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="h-9 w-9 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold uppercase"> {user.username.substring(0, 2)} </div>
            <div className="flex-1 min-w-0"> <p className="text-sm font-semibold truncate">{user.username}</p> <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Unlimited Storage</p> </div>
          </div>
          <div className="space-y-1">
            <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl h-9 text-xs py-0 hover:bg-muted"> <Settings className="h-3.5 w-3.5" /> Settings </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl h-9 text-xs py-0 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={handleLogout} disabled={isLoggingOut}> <LogOut className="h-3.5 w-3.5" /> {isLoggingOut ? "..." : "Logout"} </Button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
        <header className="h-16 border-b flex items-center justify-between px-6 shrink-0 bg-background/50 backdrop-blur-md z-10">
          <div className="flex-1 max-w-2xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search files and tags..." className="pl-10 bg-muted/40 border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/20 rounded-xl h-10" />
          </div>
          <div className="flex items-center gap-4 ml-4">
            <Button variant="outline" size="icon" className="rounded-xl border-muted" onClick={() => fileInputRef.current?.click()}> <Upload className="h-4 w-4 text-muted-foreground" /> </Button>
          </div>
        </header>

        <div className="h-12 border-b flex items-center justify-between px-6 shrink-0 bg-background/30 backdrop-blur-sm">
          <div className="flex items-center text-sm font-medium text-muted-foreground">
            <button onClick={() => navigateToBreadcrumb(-1)} className="hover:text-primary transition-colors"> My Drive </button>
            {breadcrumbs.map((crumb, i) => (
              <div key={crumb.id} className="flex items-center">
                <ChevronRight className="h-4 w-4 mx-1 opacity-50" />
                <button onClick={() => navigateToBreadcrumb(i)} className={`hover:text-primary transition-colors ${i === breadcrumbs.length - 1 ? 'text-foreground font-bold' : ''}`}> {crumb.name} </button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className={`h-8 w-8 rounded-lg ${viewMode === 'list' ? 'bg-primary/10 text-primary' : ''}`} onClick={() => setViewMode('list')}> <List className="h-4 w-4" /> </Button>
            <Button variant="ghost" size="icon" className={`h-8 w-8 rounded-lg ${viewMode === 'grid' ? 'bg-primary/10 text-primary' : ''}`} onClick={() => setViewMode('grid')}> <Grid className="h-4 w-4" /> </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-muted/5">
          {isLoading ? (
            <div className="h-full flex items-center justify-center"> <Loader2 className="h-8 w-8 text-primary animate-spin" /> </div>
          ) : isEmpty ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-center animate-in fade-in zoom-in-95 duration-500">
              <div className="w-24 h-24 bg-muted/20 rounded-full flex items-center justify-center mb-4">
                {activeTab === 'starred' ? <Star className="h-10 w-10 opacity-20" /> : activeTab === 'trash' ? <Trash2 className="h-10 w-10 opacity-20" /> : <HardDrive className="h-10 w-10 opacity-20" />}
              </div>
              <p className="font-medium italic">Empty.</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {folders.map(folder => (
                <Card key={folder._id} className="hover:shadow-lg transition-all cursor-pointer group border-muted bg-background/50 rounded-2xl overflow-hidden" onClick={() => handleFolderClick(folder)}>
                  <CardContent className="p-0 flex flex-col items-center">
                    <div className="w-full aspect-square bg-muted/20 flex items-center justify-center relative transition-colors group-hover:bg-primary/5 text-primary/60">
                      <FileIcon isFolder className="h-16 w-16" style={{ color: folder.color || '#3b82f6' }} />
                      {renderActionButtons(folder, 'folder')}
                      <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
                        {folder.tags?.slice(0, 2).map((t: string, i: number) => <span key={i} className="px-1 py-0.5 bg-primary/20 text-[8px] font-bold rounded uppercase">{t}</span>)}
                      </div>
                    </div>
                    <div className="p-4 w-full border-t">
                      <div className="text-sm font-semibold truncate w-full">{folder.name}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {files.map(file => (
                <Card key={file._id} className="hover:shadow-lg transition-all cursor-pointer group border-muted bg-background/50 rounded-2xl overflow-hidden" onClick={() => handleFileClick(file)}>
                  <CardContent className="p-0 flex flex-col items-center">
                    <div className="w-full aspect-square bg-muted/20 flex items-center justify-center relative transition-colors group-hover:bg-primary/5 overflow-hidden">
                      {file.previewUrl ? <img src={file.previewUrl} alt={file.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" /> : <FileIcon filename={file.name} className="h-16 w-16 text-muted-foreground/40" />}
                      {renderActionButtons(file, 'file')}
                      <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
                        {file.tags?.slice(0, 2).map((t: string, i: number) => <span key={i} className="px-1 py-0.5 bg-primary/20 text-[8px] font-bold rounded uppercase">{t}</span>)}
                      </div>
                    </div>
                    <div className="p-4 w-full border-t">
                      <div className="text-sm font-semibold truncate w-full">{file.name}</div>
                      <div className="text-[10px] text-muted-foreground">{formatSize(file.size || 0)}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="w-full border rounded-2xl overflow-hidden border-muted bg-background/50 shadow-sm">
              <table className="w-full text-left">
                <thead className="bg-muted/30 border-b text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Tags</th>
                    <th className="px-6 py-4">Size</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-muted/20">
                  {folders.map(folder => (
                    <tr key={folder._id} className="hover:bg-primary/5 cursor-pointer group transition-colors" onClick={() => handleFolderClick(folder)}>
                      <td className="px-6 py-4 flex items-center gap-4">
                        <FileIcon isFolder className="h-5 w-5" style={{ color: folder.color || '#3b82f6' }} />
                        <span className="text-sm font-semibold">{folder.name}</span>
                      </td>
                      <td className="px-6 py-4 flex gap-1">
                        {folder.tags?.map((t: string, i: number) => (
                          <span key={i} className="px-1.5 py-0.5 bg-primary/10 text-[9px] font-bold rounded">{t}</span>
                        ))}
                      </td>
                      <td className="px-6 py-4 text-[10px] uppercase font-bold text-muted-foreground opacity-50 italic">Folder</td>
                      <td className="px-6 py-4 text-right flex justify-end">
                        {renderActionButtons(folder, 'folder')}
                      </td>
                    </tr>
                  ))}
                  {files.map(file => (
                    <tr key={file._id} className="hover:bg-primary/5 cursor-pointer group transition-colors" onClick={() => handleFileClick(file)}>
                      <td className="px-6 py-4 flex items-center gap-4">
                        <FileIcon filename={file.name} className="h-5 w-5 text-muted-foreground/40" />
                        <span className="text-sm font-semibold">{file.name}</span>
                      </td>
                      <td className="px-6 py-4 flex gap-1">
                        {file.tags?.map((t: string, i: number) => (
                          <span key={i} className="px-1.5 py-0.5 bg-primary/10 text-[9px] font-bold rounded">{t}</span>
                        ))}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{formatSize(file.size || 0)}</td>
                      <td className="px-6 py-4 text-right flex justify-end">
                        {renderActionButtons(file, 'file')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Modal isOpen={isPreviewModalOpen} onClose={() => setIsPreviewModalOpen(false)} title={selectedFile?.name || "File Preview"} fullScreen>
        {!previewUrl ? (
          <div className="flex flex-col items-center justify-center gap-4 py-20 w-full"> <Loader2 className="h-10 w-10 text-primary animate-spin" /> <p className="text-sm text-muted-foreground">Fetching...</p> </div>
        ) : (
          <div className="w-full flex-1 flex flex-col overflow-hidden">
            {(selectedFile?.mimeType?.startsWith('text/') || selectedFile?.mimeType === 'application/json' || ['js', 'ts', 'jsx', 'tsx', 'py', 'md', 'html', 'css', 'json', 'sh', 'yml', 'yaml', 'sql'].includes(selectedFile?.name.split('.').pop()?.toLowerCase() || '')) ? (
              <DocumentEditor fileId={selectedFile._id} filename={selectedFile.name} mimeType={selectedFile.mimeType} initialUrl={previewUrl} onSave={() => fetchDriveData(false)} />
            ) : (
              <div className="w-full h-full flex flex-col gap-6">
                <div className="flex-1 w-full flex items-center justify-center overflow-hidden rounded-xl bg-muted/10 border">
                  {selectedFile?.mimeType?.startsWith('image/') ? <img src={previewUrl} alt={selectedFile.name} className="max-w-full max-h-full object-contain" /> : selectedFile?.mimeType?.startsWith('video/') ? <VideoPlayer originalUrl={previewUrl} qualities={selectedFile.qualities} filename={selectedFile.name} /> : <div className="flex flex-col items-center gap-4"> <FileIcon filename={selectedFile?.name} className="h-20 w-20" /> <p>Preview not available.</p> <Button onClick={() => window.open(previewUrl, '_blank')}>Open</Button> </div>}
                </div>
                <div className="w-full max-w-2xl mx-auto bg-muted/20 p-4 rounded-2xl border flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-4"> <FileIcon filename={selectedFile?.name} className="h-10 w-10" /> <div> <p className="text-sm font-bold truncate">{selectedFile?.name}</p> <p className="text-[10px] text-muted-foreground">{selectedFile?.mimeType} • {formatSize(selectedFile?.size || 0)}</p> </div> </div>
                  <Button onClick={() => window.open(previewUrl, '_blank')} className="rounded-xl shadow-lg">Download Original</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
