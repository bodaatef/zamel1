/**
 * File Upload System
 * نظام رفع الملفات والمستندات
 */

"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Upload,
  File,
  Image,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Download,
  Trash2,
  Eye,
  Plus,
} from "lucide-react";

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  uploadedAt: string;
  status: 'uploading' | 'completed' | 'error';
  progress: number;
  error?: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

interface FileUploadProps {
  maxFiles?: number;
  maxSize?: number; // in bytes
  acceptedTypes?: string[];
  onFilesChange?: (files: UploadedFile[]) => void;
  context?: 'consultation' | 'profile' | 'application' | 'general';
  showPreview?: boolean;
}

export function FileUpload({
  maxFiles = 5,
  maxSize = MAX_FILE_SIZE,
  acceptedTypes = ALLOWED_TYPES,
  onFilesChange,
  context = 'general',
  showPreview = true,
}: FileUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 بايت';
    const k = 1024;
    const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="h-8 w-8 text-blue-500" />;
    if (type.includes('pdf')) return <FileText className="h-8 w-8 text-red-500" />;
    return <File className="h-8 w-8 text-gray-500" />;
  };

  const validateFile = (file: File): string | null => {
    if (file.size > maxSize) {
      return `حجم الملف كبير جداً. الحد الأقصى ${formatFileSize(maxSize)}`;
    }
    
    if (!acceptedTypes.includes(file.type)) {
      return 'نوع الملف غير مدعوم. الأنواع المسموحة: PDF, صور, Word';
    }
    
    return null;
  };

  const uploadFile = async (file: File): Promise<UploadedFile> => {
    const validationError = validateFile(file);
    if (validationError) {
      return {
        id: `file-${Date.now()}-${Math.random()}`,
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString(),
        status: 'error',
        progress: 0,
        error: validationError,
      };
    }

    // Create file entry with uploading status
    const fileEntry: UploadedFile = {
      id: `file-${Date.now()}-${Math.random()}`,
      name: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
      status: 'uploading',
      progress: 0,
    };

    setFiles(prev => [...prev, fileEntry]);

    // Simulate upload progress
    for (let progress = 0; progress <= 100; progress += 10) {
      await new Promise(resolve => setTimeout(resolve, 100));
      
      setFiles(prev =>
        prev.map(f =>
          f.id === fileEntry.id ? { ...f, progress } : f
        )
      );
    }

    // Simulate completion
    const completedFile: UploadedFile = {
      ...fileEntry,
      status: 'completed',
      progress: 100,
      url: URL.createObjectURL(file),
    };

    setFiles(prev =>
      prev.map(f =>
        f.id === fileEntry.id ? completedFile : f
      )
    );

    return completedFile;
  };

  const handleFiles = useCallback(async (newFiles: FileList | File[]) => {
    setError(null);
    setIsUploading(true);

    const fileArray = Array.from(newFiles);
    
    if (files.length + fileArray.length > maxFiles) {
      setError(`الحد الأقصى لعدد الملفات هو ${maxFiles}`);
      setIsUploading(false);
      return;
    }

    for (const file of fileArray) {
      await uploadFile(file);
    }

    setIsUploading(false);
  }, [files.length, maxFiles]);

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const clearAll = () => {
    setFiles([]);
    setError(null);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const acceptedExtensions = acceptedTypes.map(type => {
    switch (type) {
      case 'application/pdf': return '.pdf';
      case 'image/jpeg': return '.jpg, .jpeg';
      case 'image/png': return '.png';
      default: return '';
    }
  }).filter(Boolean).join(', ');

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          isDragOver
            ? 'border-zameel-teal bg-zameel-teal/5'
            : 'border-muted hover:border-zameel-teal/50 hover:bg-muted/50'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={acceptedExtensions}
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          className="hidden"
        />
        
        <Upload className={`h-12 w-12 mx-auto mb-4 ${
          isDragOver ? 'text-zameel-teal' : 'text-muted-foreground'
        }`} />
        
        <p className="text-lg font-medium mb-2">
          اسحب الملفات هنا أو
        </p>
        
        <Button
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading || files.length >= maxFiles}
        >
          <Plus className="h-4 w-4 ml-2" />
          اختر ملفات
        </Button>
        
        <p className="text-sm text-muted-foreground mt-3">
          الحد الأقصى: {formatFileSize(maxSize)} لكل ملف • حد أقصى {maxFiles} ملفات
        </p>
        
        <p className="text-xs text-muted-foreground mt-1">
          الصيغ المدعومة: PDF, JPG, PNG, GIF, DOC, DOCX
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Files List */}
      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="font-medium text-sm">الملفات ({files.length}/{maxFiles})</p>
            <Button variant="ghost" size="sm" onClick={clearAll}>
              مسح الكل
            </Button>
          </div>

          {files.map((file) => (
            <div
              key={file.id}
              className={`flex items-center gap-3 p-3 rounded-lg border ${
                file.status === 'error' ? 'bg-red-50 border-red-200' :
                file.status === 'completed' ? 'bg-green-50 border-green-200' :
                'bg-muted/50'
              }`}
            >
              <div className="shrink-0">
                {getFileIcon(file.type)}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{formatFileSize(file.size)}</span>
                  {file.status === 'uploading' && (
                    <>
                      <span>•</span>
                      <span>{file.progress}%</span>
                    </>
                  )}
                </div>

                {file.status === 'uploading' && (
                  <Progress value={file.progress} className="h-1 mt-1" />
                )}

                {file.status === 'error' && file.error && (
                  <p className="text-xs text-red-600">{file.error}</p>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {file.status === 'completed' && (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                    {showPreview && file.url && (
                      <Button variant="ghost" size="icon" title="معاينة">
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" title="تحميل">
                      <Download className="h-4 w-4" />
                    </Button>
                  </>
                )}
                
                {file.status === 'error' && (
                  <AlertCircle className="h-5 w-5 text-red-500" />
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFile(file.id)}
                  disabled={isUploading}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {context === 'consultation' && (
        <p className="text-xs text-muted-foreground bg-blue-50 p-3 rounded-lg">
          💡 يمكنك رفع المستندات المتعلقة بقضيتك لمساعدة المحامي على فهمها بشكل أفضل.
        </p>
      )}
    </div>
  );
}

export function SimpleFileUpload(props: Partial<FileUploadProps>) {
  return <FileUpload {...props} />;
}
