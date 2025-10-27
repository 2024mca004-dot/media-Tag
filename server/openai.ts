import OpenAI from "openai";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

export interface GeneratedTag {
  text: string;
  confidence?: number;
}

export async function generateTagsFromText(content: string): Promise<GeneratedTag[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an expert content tagger. Analyze the provided content and generate 5-10 relevant, specific tags that would help with content organization and discoverability. 
          
          Rules:
          - Tags should be concise (1-3 words each)
          - Focus on key topics, themes, and concepts
          - Include industry-specific terminology when relevant
          - Avoid generic tags
          - Return tags in order of relevance
          
          Respond with a JSON object containing an array of tags. Each tag should have:
          - text: the tag text (lowercase)
          - confidence: a number between 0 and 1 indicating how confident you are in this tag
          
          Format: { "tags": [{"text": "tag name", "confidence": 0.95}] }`
        },
        {
          role: "user",
          content: `Generate tags for this content:\n\n${content.slice(0, 8000)}`
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 500
    });

    const messageContent = response.choices[0].message.content;
    console.log("OpenAI response:", messageContent);
    
    if (!messageContent) {
      console.error("Empty response from OpenAI");
      throw new Error("Empty response from AI");
    }

    let result;
    try {
      result = JSON.parse(messageContent);
    } catch (parseError) {
      console.error("Failed to parse AI response:", messageContent);
      throw new Error("Invalid JSON response from AI");
    }
    
    if (!result.tags || !Array.isArray(result.tags)) {
      console.error("Invalid response structure:", result);
      
      // Fallback: generate basic tags from content keywords
      return generateFallbackTags(content);
    }

    if (result.tags.length === 0) {
      console.warn("AI returned empty tags array, using fallback");
      return generateFallbackTags(content);
    }

    return result.tags.slice(0, 10).map((tag: any) => ({
      text: tag.text || tag.name || String(tag),
      confidence: typeof tag.confidence === 'number' ? tag.confidence : undefined
    }));
  } catch (error) {
    console.error("Error generating tags:", error);
    
    // Provide fallback tags instead of failing completely
    if (content && content.length > 0) {
      console.log("Using fallback tag generation");
      return generateFallbackTags(content);
    }
    
    throw new Error("Failed to generate tags using AI");
  }
}

function generateFallbackTags(content: string): GeneratedTag[] {
  // Extract potential keywords from content
  const words = content
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 4); // Only words longer than 4 chars
  
  // Count word frequency
  const wordCount = new Map<string, number>();
  words.forEach(word => {
    wordCount.set(word, (wordCount.get(word) || 0) + 1);
  });
  
  // Get top 8 most frequent words
  const sortedWords = Array.from(wordCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({
      text: word,
      confidence: Math.min(0.6, 0.3 + (count / words.length) * 2)
    }));
  
  return sortedWords.length > 0 ? sortedWords : [
    { text: "content", confidence: 0.5 },
    { text: "document", confidence: 0.4 }
  ];
}

// Fallback tag generation from video filename
function generateFallbackVideoTags(fileName: string): GeneratedTag[] {
  console.log("Using fallback tag generation for video");
  
  // Extract meaningful words from filename
  const baseName = fileName.replace(/\.[^/.]+$/, ''); // remove extension
  const words = baseName
    .split(/[-_\s.]+/)
    .filter(word => word.length > 2)
    .map(word => word.toLowerCase())
    .slice(0, 8);
  
  // Add generic video category tags
  const categoryTags = ['video', 'media'];
  
  const combined = words.concat(categoryTags);
  const uniqueWords = Array.from(new Set(combined));
  
  return uniqueWords.slice(0, 10).map(word => ({
    text: word,
    confidence: 0.5
  }));
}

// Note: OpenAI Whisper API is not available through Replit AI Integrations
// For video files, we'll extract text from filename and use GPT-5 to generate contextual tags
export async function generateTagsFromVideo(fileName: string, fileSize: number): Promise<GeneratedTag[]> {
  try {
    // Since Whisper is not available, we'll use a fallback approach
    // Generate tags based on filename and video metadata
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an expert video content tagger. Based on the video filename and metadata, generate 5-10 relevant tags that would likely describe the video content.
          
          Rules:
          - Infer content type from filename
          - Include category tags (e.g., "tutorial", "presentation", "interview")
          - Include topic tags based on filename keywords
          - Be conservative with confidence scores since you can't see the actual video
          
          Respond with a JSON object containing an array of tags. Each tag should have:
          - text: the tag text (lowercase)
          - confidence: a number between 0 and 1 (use lower confidence since we can't transcribe)
          
          Format: { "tags": [{"text": "tag name", "confidence": 0.6}] }`
        },
        {
          role: "user",
          content: `Generate tags for this video:\nFilename: ${fileName}\nFile size: ${(fileSize / 1024 / 1024).toFixed(2)} MB`
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 300
    });

    const content = response.choices[0].message.content;
    
    if (!content || content.trim() === '') {
      console.log("Empty response from OpenAI for video");
      return generateFallbackVideoTags(fileName);
    }

    const result = JSON.parse(content);
    
    if (!result.tags || !Array.isArray(result.tags) || result.tags.length === 0) {
      console.log("Invalid response format from AI for video");
      return generateFallbackVideoTags(fileName);
    }

    return result.tags.slice(0, 10).map((tag: any) => ({
      text: tag.text || tag.name || String(tag),
      confidence: typeof tag.confidence === 'number' ? Math.min(tag.confidence, 0.7) : 0.5
    }));
  } catch (error) {
    console.error("Error generating video tags:", error);
    // Use fallback instead of throwing
    return generateFallbackVideoTags(fileName);
  }
}
