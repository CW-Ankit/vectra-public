import { 
  File, 
  FileText, 
  FileImage, 
  FileVideo, 
  FileAudio, 
  FileCode, 
  FileArchive, 
  Table, 
  Presentation,
  FileDigit,
  Music,
  Video,
  Image,
  Folder,
  Type,
  LucideIcon
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FileIconProps {
  filename?: string;
  className?: string;
  isFolder?: boolean;
}

export function FileIcon({ filename, className, isFolder }: FileIconProps) {
  if (isFolder) {
    return <Folder className={cn("text-amber-500 fill-amber-500/10", className)} />;
  }

  const extension = filename?.split('.').pop()?.toLowerCase();

  const getIconConfig = (): { icon: LucideIcon, colorClass: string } => {
    switch (extension) {
      // Images
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'webp':
      case 'svg':
      case 'bmp':
      case 'ico':
        return { icon: Image, colorClass: "text-emerald-500" };
      
      // Videos
      case 'mp4':
      case 'mov':
      case 'avi':
      case 'mkv':
      case 'webm':
      case 'flv':
        return { icon: Video, colorClass: "text-purple-500" };
      
      // Audio
      case 'mp3':
      case 'wav':
      case 'ogg':
      case 'flac':
      case 'm4a':
      case 'aac':
        return { icon: Music, colorClass: "text-pink-500" };
      
      // Documents
      case 'pdf':
        return { icon: FileText, colorClass: "text-red-500" };
      case 'doc':
      case 'docx':
      case 'odt':
        return { icon: FileText, colorClass: "text-blue-500" };
      case 'txt':
      case 'rtf':
      case 'md':
        return { icon: Type, colorClass: "text-slate-500" };
      
      // Spreadsheets
      case 'xls':
      case 'xlsx':
      case 'csv':
      case 'ods':
        return { icon: Table, colorClass: "text-green-600" };
      
      // Presentations
      case 'ppt':
      case 'pptx':
      case 'odp':
        return { icon: Presentation, colorClass: "text-orange-500" };
      
      // Archives
      case 'zip':
      case 'rar':
      case '7z':
      case 'tar':
      case 'gz':
      case 'bz2':
        return { icon: FileArchive, colorClass: "text-yellow-600" };
      
      // Code
      case 'js':
      case 'ts':
      case 'tsx':
      case 'jsx':
      case 'py':
      case 'java':
      case 'cpp':
      case 'c':
      case 'h':
      case 'html':
      case 'css':
      case 'json':
      case 'sh':
      case 'yml':
      case 'yaml':
      case 'sql':
      case 'php':
      case 'rb':
      case 'go':
      case 'rs':
        return { icon: FileCode, colorClass: "text-indigo-500" };
      
      default:
        return { icon: File, colorClass: "text-slate-400" };
    }
  };

  const { icon: Icon, colorClass } = getIconConfig();

  return <Icon className={cn(colorClass, className)} />;
}
