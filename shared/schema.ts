import { z } from "zod";

// Content Upload Schema
export const uploadFileSchema = z.object({
  fileName: z.string(),
  fileType: z.enum(["text", "video"]),
  fileSize: z.number(),
  content: z.string().optional(),
});

export type UploadFile = z.infer<typeof uploadFileSchema>;

// Tag Schema
export const tagSchema = z.object({
  id: z.string(),
  text: z.string().min(1).max(50),
  confidence: z.number().min(0).max(1).optional(),
});

export type Tag = z.infer<typeof tagSchema>;

// Content Item Schema (stores uploaded content with generated tags)
export const contentItemSchema = z.object({
  id: z.string(),
  fileName: z.string(),
  fileType: z.enum(["text", "video"]),
  fileSize: z.number(),
  uploadedAt: z.string(),
  content: z.string(),
  tags: z.array(tagSchema),
  status: z.enum(["uploading", "processing", "completed", "error"]),
});

export type ContentItem = z.infer<typeof contentItemSchema>;

// Tag Generation Request/Response
export const generateTagsRequestSchema = z.object({
  content: z.string(),
  fileType: z.enum(["text", "video"]),
  fileName: z.string(),
});

export const generateTagsResponseSchema = z.object({
  tags: z.array(z.object({
    text: z.string(),
    confidence: z.number().optional(),
  })),
  contentId: z.string(),
});

export type GenerateTagsRequest = z.infer<typeof generateTagsRequestSchema>;
export type GenerateTagsResponse = z.infer<typeof generateTagsResponseSchema>;

// Export Format Types
export type ExportFormat = "csv" | "json";

export const exportTagsSchema = z.object({
  contentId: z.string(),
  format: z.enum(["csv", "json"]),
});

export type ExportTagsRequest = z.infer<typeof exportTagsSchema>;
