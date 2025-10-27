import { CodeBracketIcon } from "@heroicons/react/24/outline";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ApiDocModal() {
  const curlExample = `curl -X POST ${window.location.origin}/api/generate-tags \\
  -F "file=@article.txt"`;

  const jsExample = `const formData = new FormData();
formData.append('file', fileInput.files[0]);

const response = await fetch('/api/generate-tags', {
  method: 'POST',
  body: formData
});

const data = await response.json();
console.log(data.tags);`;

  const responseExample = `{
  "tags": [
    {
      "text": "artificial intelligence",
      "confidence": 0.95
    },
    {
      "text": "machine learning",
      "confidence": 0.88
    }
  ],
  "contentId": "uuid-here"
}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2" data-testid="button-api-docs">
          <CodeBracketIcon className="w-4 h-4" />
          API Docs
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">API Documentation</DialogTitle>
          <DialogDescription>
            Integrate MediaTag's AI tagging into your workflow programmatically
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 mt-4">
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-foreground">Endpoint</h3>
            <div className="bg-muted rounded-lg p-4">
              <code className="text-sm font-mono">
                <span className="text-green-600 font-semibold">POST</span>{" "}
                <span className="text-foreground">/api/generate-tags</span>
              </code>
            </div>
          </div>
          
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-foreground">Request</h3>
            <p className="text-sm text-muted-foreground">
              Upload a file using multipart/form-data
            </p>
            <div className="bg-muted rounded-lg p-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 font-semibold">Parameter</th>
                    <th className="text-left py-2 font-semibold">Type</th>
                    <th className="text-left py-2 font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="py-2 font-mono">file</td>
                    <td className="py-2">File</td>
                    <td className="py-2">Text (.txt, .md) or video (.mp4, .mov) file</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-foreground">Examples</h3>
            
            <Tabs defaultValue="curl" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="curl">cURL</TabsTrigger>
                <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                <TabsTrigger value="response">Response</TabsTrigger>
              </TabsList>
              
              <TabsContent value="curl">
                <pre className="bg-muted rounded-lg p-4 overflow-x-auto">
                  <code className="text-sm font-mono">{curlExample}</code>
                </pre>
              </TabsContent>
              
              <TabsContent value="javascript">
                <pre className="bg-muted rounded-lg p-4 overflow-x-auto">
                  <code className="text-sm font-mono">{jsExample}</code>
                </pre>
              </TabsContent>
              
              <TabsContent value="response">
                <pre className="bg-muted rounded-lg p-4 overflow-x-auto">
                  <code className="text-sm font-mono">{responseExample}</code>
                </pre>
              </TabsContent>
            </Tabs>
          </div>
          
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-foreground">Response Fields</h3>
            <div className="bg-muted rounded-lg p-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 font-semibold">Field</th>
                    <th className="text-left py-2 font-semibold">Type</th>
                    <th className="text-left py-2 font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="py-2 font-mono">tags</td>
                    <td className="py-2">Array</td>
                    <td className="py-2">Array of tag objects</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-2 font-mono">tags[].text</td>
                    <td className="py-2">String</td>
                    <td className="py-2">The tag text</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-2 font-mono">tags[].confidence</td>
                    <td className="py-2">Number</td>
                    <td className="py-2">Confidence score (0-1), optional</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono">contentId</td>
                    <td className="py-2">String</td>
                    <td className="py-2">Unique identifier for the content</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-foreground">Error Responses</h3>
            <div className="bg-muted rounded-lg p-4 space-y-2">
              <div className="text-sm">
                <span className="font-semibold">400 Bad Request:</span> Invalid file format or missing file
              </div>
              <div className="text-sm">
                <span className="font-semibold">413 Payload Too Large:</span> File exceeds size limit
              </div>
              <div className="text-sm">
                <span className="font-semibold">500 Internal Server Error:</span> AI processing error
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
