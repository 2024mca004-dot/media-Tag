import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { generateTagsFromText, generateTagsFromVideo } from "./openai";
import type { Tag } from "@shared/schema";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
  fileFilter: (_req, file, cb) => {
    const allowedExtensions = ['.txt', '.md', '.mp4', '.mov'];
    const extension = '.' + file.originalname.split('.').pop()?.toLowerCase();
    
    if (allowedExtensions.includes(extension)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed: ${allowedExtensions.join(', ')}`));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Generate tags from uploaded file
  app.post("/api/generate-tags", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const file = req.file;
      const extension = file.originalname.split('.').pop()?.toLowerCase();
      const isVideo = extension === 'mp4' || extension === 'mov';
      const isText = extension === 'txt' || extension === 'md';

      let generatedTags: { text: string; confidence?: number }[] = [];
      let content = "";

      if (isText) {
        content = file.buffer.toString('utf-8');
        
        if (content.length === 0) {
          return res.status(400).json({ error: "File is empty" });
        }
        
        generatedTags = await generateTagsFromText(content);
      } else if (isVideo) {
        // For videos, use filename-based tag generation since Whisper is not available
        generatedTags = await generateTagsFromVideo(file.originalname, file.size);
        content = `Video file: ${file.originalname}`;
      }

      // Create tags with unique IDs
      const tags: Tag[] = generatedTags.map((tag, index) => ({
        id: `tag-${Date.now()}-${index}`,
        text: tag.text,
        confidence: tag.confidence
      }));

      // Store the content item
      const contentItem = await storage.createContent({
        fileName: file.originalname,
        fileType: isVideo ? "video" : "text",
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        content: content.slice(0, 10000), // Store first 10k chars
        tags,
        status: "completed"
      });

      res.json({
        tags: tags.map(t => ({ text: t.text, confidence: t.confidence })),
        contentId: contentItem.id
      });
    } catch (error) {
      console.error("Error processing file:", error);
      const message = error instanceof Error ? error.message : "Failed to process file";
      res.status(500).json({ error: message });
    }
  });

  // Get content by ID
  app.get("/api/content/:id", async (req, res) => {
    try {
      const content = await storage.getContent(req.params.id);
      
      if (!content) {
        return res.status(404).json({ error: "Content not found" });
      }

      res.json(content);
    } catch (error) {
      console.error("Error fetching content:", error);
      res.status(500).json({ error: "Failed to fetch content" });
    }
  });

  // Update tags for content
  app.patch("/api/content/:id/tags", async (req, res) => {
    try {
      const { tags } = req.body;
      
      if (!Array.isArray(tags)) {
        return res.status(400).json({ error: "Tags must be an array" });
      }

      const updated = await storage.updateContentTags(req.params.id, tags);
      
      if (!updated) {
        return res.status(404).json({ error: "Content not found" });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error updating tags:", error);
      res.status(500).json({ error: "Failed to update tags" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
