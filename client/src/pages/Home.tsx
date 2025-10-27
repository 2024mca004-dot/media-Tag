import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { FileUploadZone } from "@/components/FileUploadZone";
import { TagEditor } from "@/components/TagEditor";
import { ExportPreview } from "@/components/ExportPreview";
import { LoadingState } from "@/components/LoadingState";
import { ApiDocModal } from "@/components/ApiDocModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { TagIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import type { Tag, ContentItem } from "@shared/schema";

export default function Home() {
  const [currentContentId, setCurrentContentId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: contentItem, isLoading } = useQuery<ContentItem>({
    queryKey: ["/api/content", currentContentId],
    enabled: !!currentContentId,
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await apiRequest("POST", "/api/generate-tags", formData);
      const data = await response.json();
      return data;
    },
    onSuccess: (data) => {
      setCurrentContentId(data.contentId);
      queryClient.invalidateQueries({ queryKey: ["/api/content", data.contentId] });
      toast({
        title: "Tags generated successfully",
        description: `Generated ${data.tags.length} tags for your content`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to process file. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateTagsMutation = useMutation({
    mutationFn: async ({ contentId, tags }: { contentId: string; tags: Tag[] }) => {
      const response = await apiRequest("PATCH", `/api/content/${contentId}/tags`, { tags });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/content", currentContentId] });
    },
  });

  const handleFileSelect = (file: File) => {
    uploadMutation.mutate(file);
  };

  const handleTagsChange = (tags: Tag[]) => {
    if (currentContentId) {
      updateTagsMutation.mutate({ contentId: currentContentId, tags });
    }
  };

  const handleExport = (format: 'csv' | 'json') => {
    if (!contentItem) return;

    const content = format === 'csv' 
      ? generateCSV(contentItem.tags)
      : generateJSON(contentItem);

    const blob = new Blob([content], { 
      type: format === 'csv' ? 'text/csv' : 'application/json' 
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${contentItem.fileName.replace(/\.[^/.]+$/, "")}-tags.${format}`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: `Tags exported as ${format.toUpperCase()}`,
    });
  };

  const generateCSV = (tags: Tag[]) => {
    const header = "tag,confidence\n";
    const rows = tags.map(tag => 
      `"${tag.text}",${tag.confidence !== undefined ? tag.confidence.toFixed(2) : "N/A"}`
    ).join("\n");
    return header + rows;
  };

  const generateJSON = (content: ContentItem) => {
    return JSON.stringify({
      fileName: content.fileName,
      tags: content.tags.map(tag => ({
        text: tag.text,
        ...(tag.confidence !== undefined && { confidence: tag.confidence })
      })),
      exportedAt: new Date().toISOString()
    }, null, 2);
  };

  const handleReset = () => {
    setCurrentContentId(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 md:px-8 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TagIcon className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold text-foreground">MediaTag</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <ApiDocModal />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 md:px-8 lg:px-12 py-8 md:py-12">
        <div className="max-w-6xl mx-auto space-y-8">
          {!currentContentId && !uploadMutation.isPending && (
            <>
              <div className="text-center space-y-4 mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                  AI-Powered Content Tagging
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Upload articles or videos and get instant, relevant tag suggestions
                  to improve organization and discoverability
                </p>
              </div>

              <div className="max-w-2xl mx-auto">
                <FileUploadZone
                  onFileSelect={handleFileSelect}
                  disabled={uploadMutation.isPending}
                />
              </div>

              <div className="max-w-3xl mx-auto">
                <Alert>
                  <AlertDescription className="text-sm">
                    <strong>Supported formats:</strong> Text files (.txt, .md) and video files (.mp4, .mov).
                    For videos, audio will be transcribed and analyzed for tag generation.
                  </AlertDescription>
                </Alert>
              </div>
            </>
          )}

          {uploadMutation.isPending && (
            <div className="max-w-2xl mx-auto">
              <LoadingState message="Analyzing content and generating tags..." />
            </div>
          )}

          {contentItem && !uploadMutation.isPending && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-foreground">
                  Edit & Export Tags
                </h2>
                <Button
                  variant="outline"
                  onClick={handleReset}
                  className="gap-2"
                  data-testid="button-upload-new"
                >
                  <ArrowPathIcon className="w-4 h-4" />
                  Upload New File
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TagEditor
                  tags={contentItem.tags}
                  onTagsChange={handleTagsChange}
                  fileName={contentItem.fileName}
                  fileSize={contentItem.fileSize}
                />

                <ExportPreview
                  tags={contentItem.tags}
                  fileName={contentItem.fileName}
                  onExport={handleExport}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="border-t mt-16">
        <div className="container mx-auto px-6 md:px-8 lg:px-12 py-6">
          <p className="text-center text-sm text-muted-foreground">
            Open-source AI content tagging tool. Built with OpenAI and React.
          </p>
        </div>
      </footer>
    </div>
  );
}
