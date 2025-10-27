import { useCallback, useState, useRef } from "react";
import { CloudArrowUpIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";

interface FileUploadZoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number;
  disabled?: boolean;
}

export function FileUploadZone({ 
  onFileSelect, 
  accept = ".txt,.md,.mp4,.mov",
  maxSize = 100 * 1024 * 1024,
  disabled = false
}: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = accept.split(',').map(ext => ext.replace('.', '').trim());
    
    if (extension && !allowedExtensions.includes(extension)) {
      return `Invalid file type. Allowed: ${accept}`;
    }
    
    if (file.size > maxSize) {
      return `File too large. Maximum size: ${Math.round(maxSize / 1024 / 1024)}MB`;
    }
    
    return null;
  };

  const handleFile = useCallback((file: File) => {
    setError("");
    const validationError = validateFile(file);
    
    if (validationError) {
      setError(validationError);
      return;
    }
    
    onFileSelect(file);
  }, [onFileSelect, validateFile]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [disabled, handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleClick = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
    // Reset input so same file can be uploaded again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileInputChange}
        className="hidden"
        data-testid="file-input"
        disabled={disabled}
      />
      
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        data-testid="file-upload-zone"
        className={cn(
          "relative flex flex-col items-center justify-center",
          "min-h-64 rounded-xl border-2 border-dashed",
          "transition-all duration-200 cursor-pointer",
          "hover-elevate",
          disabled && "opacity-50 cursor-not-allowed",
          isDragging && !disabled ? "border-primary bg-primary/5 scale-[1.02]" : "border-border",
          !isDragging && !disabled && "hover:border-primary/50"
        )}
      >
        <CloudArrowUpIcon className={cn(
          "w-12 h-12 mb-4 transition-colors",
          isDragging && !disabled ? "text-primary" : "text-muted-foreground"
        )} />
        
        <h3 className="text-lg font-semibold text-foreground mb-2">
          {isDragging ? "Drop file here" : "Upload your content"}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-1">
          Drag and drop or click to browse
        </p>
        
        <p className="text-xs text-muted-foreground mt-4">
          Supported formats: .txt, .md, .mp4, .mov
        </p>
        
        <p className="text-xs text-muted-foreground">
          Maximum file size: {Math.round(maxSize / 1024 / 1024)}MB
        </p>
      </div>
      
      {error && (
        <p className="text-sm text-destructive mt-2" data-testid="upload-error">
          {error}
        </p>
      )}
    </div>
  );
}
