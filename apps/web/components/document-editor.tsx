"use client";

import React, { useState, useEffect } from 'react';
import Editor from "@monaco-editor/react";
import { Save, Loader2, FileText, Check, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from './toast';

interface DocumentEditorProps {
  fileId: string;
  filename: string;
  mimeType: string;
  initialUrl: string;
  onSave?: () => void;
}

export function DocumentEditor({ fileId, filename, mimeType, initialUrl, onSave }: DocumentEditorProps) {
  const [content, setContent] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const { toast } = useToast();

  const fetchUrl = `/api/files/download?fileId=${fileId}&proxy=true`;

  const extension = filename.split('.').pop()?.toLowerCase() || 'txt';

  // Map common extensions to Monaco languages
  const languageMap: Record<string, string> = {
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'py': 'python',
    'md': 'markdown',
    'html': 'html',
    'css': 'css',
    'json': 'json',
    'sh': 'shell',
    'yml': 'yaml',
    'yaml': 'yaml',
    'sql': 'sql',
    'txt': 'plaintext'
  };

  const language = languageMap[extension] || 'plaintext';

  useEffect(() => {
    async function fetchContent() {
      setIsLoading(true);
      try {
        const response = await fetch(fetchUrl);
        if (!response.ok) {
           // If proxy fails, try initialUrl as fallback (might hit CORS but worth a try)
           if (initialUrl) {
             const fallbackResponse = await fetch(initialUrl);
             const text = await fallbackResponse.text();
             setContent(text);
             setIsLoading(false);
             return;
           }
           throw new Error("Failed to fetch via proxy");
        }
        const text = await response.text();
        setContent(text);
      } catch (error) {
        console.error("Failed to fetch document content:", error);
        toast({ title: "Error", description: "Could not load file content", type: "error" });
      } finally {
        setIsLoading(false);
      }
    }
    fetchContent();
  }, [fetchUrl, initialUrl]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const formData = new FormData();
      const blob = new Blob([content], { type: mimeType || 'text/plain' });
      formData.append('file', blob, filename);
      // We'll reuse the upload API, but we might want a 'update' flag later
      // For now, it will create a new file record or deduplicate if hash matches
      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (data.success) {
        setIsDirty(false);
        toast({ title: "Saved", description: "Changes saved successfully", type: "success" });
        if (onSave) onSave();
      } else {
        throw new Error(data.error || "Save failed");
      }
    } catch (error: any) {
      toast({ title: "Save Failed", description: error.message, type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center gap-4 bg-muted/5 rounded-xl border">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-sm text-muted-foreground animate-pulse font-medium">Downloading content...</p>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col gap-4 overflow-hidden">
      <div className="flex items-center justify-between bg-muted/20 p-3 rounded-xl border border-muted shrink-0">   
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-bold truncate max-w-50">{filename}</p>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{language}</p>
          </div>
          {isDirty && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase animate-in fade-in zoom-in-95">
              <AlertCircle className="h-3 w-3" />
              Unsaved Changes
            </span>
          )}
        </div>

        <Button
          onClick={handleSave}
          disabled={!isDirty || isSaving}
          size="sm"
          className="gap-2 rounded-lg shadow-lg"
        >
          {isSaving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="flex-1 h-100 rounded-xl overflow-hidden border border-muted shadow-inner bg-background">    
        <Editor
          height="400px"
          language={language}
          theme="vs-dark"
          value={content}
          onChange={(value) => {
            setContent(value || "");
            setIsDirty(true);
          }}
          loading={<div className="h-full w-full flex items-center justify-center text-muted-foreground animate-pulse text-xs">Initializing Editor...</div>}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: "on",
            automaticLayout: true,
            padding: { top: 16, bottom: 16 },
            fontFamily: "var(--font-geist-mono)",
            scrollBeyondLastLine: false,
          }}
        />
      </div>
    </div>
  );
}
