import { useState } from "react";
import { ArrowDownTrayIcon, ClipboardIcon, CheckIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Tag } from "@shared/schema";

interface ExportPreviewProps {
  tags: Tag[];
  fileName: string;
  onExport: (format: 'csv' | 'json') => void;
}

export function ExportPreview({ tags, fileName, onExport }: ExportPreviewProps) {
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  const generateCSV = () => {
    const header = "tag,confidence\n";
    const rows = tags.map(tag => 
      `"${tag.text}",${tag.confidence !== undefined ? tag.confidence.toFixed(2) : "N/A"}`
    ).join("\n");
    return header + rows;
  };

  const generateJSON = () => {
    return JSON.stringify({
      fileName,
      tags: tags.map(tag => ({
        text: tag.text,
        ...(tag.confidence !== undefined && { confidence: tag.confidence })
      })),
      exportedAt: new Date().toISOString()
    }, null, 2);
  };

  const handleCopy = async (format: 'csv' | 'json') => {
    const content = format === 'csv' ? generateCSV() : generateJSON();
    await navigator.clipboard.writeText(content);
    setCopiedFormat(format);
    setTimeout(() => setCopiedFormat(null), 2000);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Export Tags</CardTitle>
      </CardHeader>
      
      <CardContent>
        <Tabs defaultValue="json" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="json" data-testid="tab-json">JSON</TabsTrigger>
            <TabsTrigger value="csv" data-testid="tab-csv">CSV</TabsTrigger>
          </TabsList>
          
          <TabsContent value="json" className="space-y-4">
            <div className="relative">
              <pre className="bg-muted rounded-lg p-4 overflow-x-auto text-sm font-mono max-h-64 overflow-y-auto">
                <code data-testid="preview-json">{generateJSON()}</code>
              </pre>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy('json')}
                className="absolute top-2 right-2"
                data-testid="button-copy-json"
              >
                {copiedFormat === 'json' ? (
                  <CheckIcon className="w-4 h-4 text-green-600" />
                ) : (
                  <ClipboardIcon className="w-4 h-4" />
                )}
              </Button>
            </div>
            
            <Button
              onClick={() => onExport('json')}
              className="w-full gap-2"
              data-testid="button-download-json"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              Download JSON
            </Button>
          </TabsContent>
          
          <TabsContent value="csv" className="space-y-4">
            <div className="relative">
              <pre className="bg-muted rounded-lg p-4 overflow-x-auto text-sm font-mono max-h-64 overflow-y-auto">
                <code data-testid="preview-csv">{generateCSV()}</code>
              </pre>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy('csv')}
                className="absolute top-2 right-2"
                data-testid="button-copy-csv"
              >
                {copiedFormat === 'csv' ? (
                  <CheckIcon className="w-4 h-4 text-green-600" />
                ) : (
                  <ClipboardIcon className="w-4 h-4" />
                )}
              </Button>
            </div>
            
            <Button
              onClick={() => onExport('csv')}
              className="w-full gap-2"
              data-testid="button-download-csv"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              Download CSV
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
