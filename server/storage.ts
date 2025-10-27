import { type ContentItem, type Tag } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createContent(content: Omit<ContentItem, "id">): Promise<ContentItem>;
  getContent(id: string): Promise<ContentItem | undefined>;
  updateContentTags(id: string, tags: Tag[]): Promise<ContentItem | undefined>;
  updateContentStatus(id: string, status: ContentItem["status"]): Promise<void>;
}

export class MemStorage implements IStorage {
  private contents: Map<string, ContentItem>;

  constructor() {
    this.contents = new Map();
  }

  async createContent(content: Omit<ContentItem, "id">): Promise<ContentItem> {
    const id = randomUUID();
    const contentItem: ContentItem = { ...content, id };
    this.contents.set(id, contentItem);
    return contentItem;
  }

  async getContent(id: string): Promise<ContentItem | undefined> {
    return this.contents.get(id);
  }

  async updateContentTags(id: string, tags: Tag[]): Promise<ContentItem | undefined> {
    const content = this.contents.get(id);
    if (!content) return undefined;
    
    const updated = { ...content, tags };
    this.contents.set(id, updated);
    return updated;
  }

  async updateContentStatus(id: string, status: ContentItem["status"]): Promise<void> {
    const content = this.contents.get(id);
    if (content) {
      this.contents.set(id, { ...content, status });
    }
  }
}

export const storage = new MemStorage();
