
import { GoogleGenAI, Type } from "@google/genai";
import { BatchAnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Agentic AI Service: Handles Review Intelligence with high recall
 */
export const geminiService = {
  async analyzeBatch(reviews: string[], existingTaxonomy: string[]): Promise<BatchAnalysisResult> {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Act as a Senior Product Analyst. Analyze this batch of app reviews.
        
        TASK:
        1. Extract the primary issues or feedback.
        2. Deduplicate them into "Canonical Topics". Use the existing taxonomy if it fits.
        3. For each topic, determine the aggregate sentiment.
        4. Select 2-3 short "Sample Reviews" that best represent that topic.
        
        EXISTING TAXONOMY:
        ${existingTaxonomy.join(", ")}
        
        REVIEWS TO PROCESS:
        ${reviews.map(r => `- ${r}`).join("\n")}
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  count: { type: Type.INTEGER },
                  sentiment: { type: Type.STRING, enum: ['positive', 'negative', 'neutral'] },
                  samples: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "Snippets of reviews for this topic"
                  }
                },
                required: ["name", "description", "count", "sentiment", "samples"]
              }
            }
          },
          required: ["topics"]
        }
      }
    });

    try {
      return JSON.parse(response.text) as BatchAnalysisResult;
    } catch (e) {
      console.error("AI extraction error:", e);
      return { topics: [] };
    }
  }
};
