import { useState } from "react";
import { XMarkIcon, PencilSquareIcon, CheckIcon } from "@heroicons/react/24/outline";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TagPillProps {
  tag: {
    id: string;
    text: string;
    confidence?: number;
  };
  onEdit: (id: string, newText: string) => void;
  onRemove: (id: string) => void;
  editable?: boolean;
}

export function TagPill({ tag, onEdit, onRemove, editable = true }: TagPillProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(tag.text);

  const handleSave = () => {
    if (editValue.trim() && editValue !== tag.text) {
      onEdit(tag.id, editValue.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditValue(tag.text);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-1">
        <Input
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          autoFocus
          className="h-8 w-32 text-sm"
          data-testid={`input-edit-tag-${tag.id}`}
        />
        <button
          onClick={handleSave}
          className="p-1 rounded hover-elevate active-elevate-2"
          data-testid={`button-save-tag-${tag.id}`}
        >
          <CheckIcon className="w-4 h-4 text-foreground" />
        </button>
      </div>
    );
  }

  return (
    <Badge
      variant="secondary"
      className={cn(
        "group relative pl-4 pr-2 py-2 rounded-full text-sm font-medium",
        "flex items-center gap-2",
        "transition-all"
      )}
      data-testid={`tag-${tag.id}`}
    >
      <span className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[200px]">
        {tag.text}
      </span>
      
      {tag.confidence && (
        <span className="text-xs text-muted-foreground">
          {Math.round(tag.confidence * 100)}%
        </span>
      )}
      
      {editable && (
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsEditing(true)}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover-elevate active-elevate-2"
            data-testid={`button-edit-tag-${tag.id}`}
          >
            <PencilSquareIcon className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
          
          <button
            onClick={() => onRemove(tag.id)}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover-elevate active-elevate-2"
            data-testid={`button-remove-tag-${tag.id}`}
          >
            <XMarkIcon className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        </div>
      )}
    </Badge>
  );
}
