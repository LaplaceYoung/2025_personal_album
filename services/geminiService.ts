
import { GoogleGenAI, Type } from "@google/genai";

// Create instance safely
const getAiClient = () => {
  const apiKey = process.env.API_KEY || "";
  return new GoogleGenAI({ apiKey });
};

export interface RefinedSearch {
  title: string;
  artist: string;
}

export const refineAlbumSearch = async (query: string): Promise<RefinedSearch[]> => {
  if (!query.trim()) return [];

  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find the exact official album title and primary artist name for the search query: "${query}". 
      Focus on albums released or popular in 2024-2025. 
      Use Google Search to verify the existence of the album and its exact metadata to ensure iTunes can find it.
      Provide up to 3 most likely matches.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "The official album title" },
              artist: { type: Type.STRING, description: "The primary artist name" },
            },
            required: ["title", "artist"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    
    try {
      return JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse Gemini JSON response", e);
      return [];
    }
  } catch (error) {
    console.error("Gemini grounding error:", error);
    return [];
  }
};
