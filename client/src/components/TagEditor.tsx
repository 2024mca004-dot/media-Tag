import { useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import { TagPill } from "./TagPill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Tag } from "@shared/schema";

interface TagEditorProps {
  tags: Tag[];
  onTagsChange: (tags: Tag[]) => void;
  fileName: string;
  fileSize: number;
}

export function TagEditor({ tags, onTagsChange, fileName, fileSize }: TagEditorProps) {
  const [newTagText, setNewTagText] = useState("");
  const [isAddingTag, setIsAddingTag] = useState(false);

  const handleAddTag = () => {
    if (newTagText.trim()) {
      const newTag: Tag = {
        id: `tag-${Date.now()}`,
        text: newTagText.trim(),
      };
      onTagsChange([...tags, newTag]);
      setNewTagText("");
      setIsAddingTag(false);
    }
  };

  const handleEditTag = (id: string, newText: string) => {
    onTagsChange(
      tags.map(tag => 
        tag.id === id ? { ...tag, text: newText } : tag
      )
    );
  };

  const handleRemoveTag = (id: string) => {
    onTagsChange(tags.filter(tag => tag.id !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTag();
    } else if (e.key === 'Escape') {
      setNewTagText("");
      setIsAddingTag(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <Card className="w-full">
      <CardHeader className="space-y-1">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-xl font-semibold truncate" data-testid="text-filename">
              {fileName}
            </CardTitle>
            <CardDescription className="mt-1" data-testid="text-filesize">
              {formatFileSize(fileSize)}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-foreground">
              Generated Tags ({tags.length})
            </h3>
            
            {!isAddingTag && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAddingTag(true)}
                data-testid="button-add-tag"
                className="gap-2"
              >
                <PlusIcon className="w-4 h-4" />
                Add Tag
              </Button>
            )}
          </div>
          
          <div className="flex flex-wrap gap-2">
            {tags.map(tag => (
              <TagPill
                key={tag.id}
                tag={tag}
                onEdit={handleEditTag}
                onRemove={handleRemoveTag}
              />
            ))}
            
            {isAddingTag && (
              <div className="flex items-center gap-2">
                <Input
                  value={newTagText}
                  onChange={(e) => setNewTagText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onBlur={() => {
                    if (!newTagText.trim()) {
                      setIsAddingTag(false);
                    }
                  }}
                  placeholder="Enter tag name"
                  autoFocus
                  className="h-8 w-40"
                  data-testid="input-new-tag"
                />
                <Button
                  size="sm"
                  onClick={handleAddTag}
                  disabled={!newTagText.trim()}
                  data-testid="button-save-new-tag"
                >
                  Add
                </Button>
              </div>
            )}
            
            {tags.length === 0 && !isAddingTag && (
              <p className="text-sm text-muted-foreground py-8 text-center w-full">
                No tags yet. Click "Add Tag" to create one.
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
