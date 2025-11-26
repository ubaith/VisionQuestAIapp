import { GoogleGenAI, GenerateContentResponse, Content } from "@google/genai";
import { ImageData, Message } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const sendChatMessage = async (
  images: ImageData[],
  history: Message[]
): Promise<string> => {
  try {
    // Construct the contents array for the API
    const contents: Content[] = [];
    let imagesAttached = false;

    for (const msg of history) {
      const parts: any[] = [{ text: msg.text }];

      // Attach all provided images to the very first user message
      if (msg.role === 'user' && !imagesAttached && images.length > 0) {
        // Reverse order so the Reference image (usually added first in array) appears first
        // But for the model, order matters. We want Image 1 then Image 2.
        // We append them to the BEGINNING of parts. 
        // Iterate in reverse so the first image in array ends up at index 0 of parts
        for (let i = images.length - 1; i >= 0; i--) {
            parts.unshift({
                inlineData: {
                  mimeType: images[i].mimeType,
                  data: images[i].base64,
                },
            });
        }
        imagesAttached = true;
      }

      contents.push({
        role: msg.role,
        parts: parts,
      });
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: contents,
      config: {
        temperature: 0.1, // Very low temperature for precise, factual analysis
        topK: 32,
        topP: 0.95,
        systemInstruction: `You are an expert Visual Inventory Auditor. 
Your specific task is to compare two images to identify missing items.

STRICT IMAGE PROTOCOL:
- IMAGE 1 (The first image provided) is the REFERENCE (The complete, correct set of items/books).
- IMAGE 2 (The second image provided) is the INSPECTION (The current state to check).

YOUR METHODOLOGY:
1. Analyze Image 1 (Reference) to establish the complete inventory baseline.
2. Analyze Image 2 (Inspection) and cross-reference every item against the baseline.
3. Identify EXACTLY which items from Image 1 are NOT present in Image 2.
4. Report ONLY the missing or displaced items. If Image 2 is identical to Image 1, state that clearly.

Do not hallucinate differences. Be extremely precise. Focus on spine text, colors, and positioning.`,
      }
    });

    if (response.text) {
        return response.text;
    }
    
    return "I couldn't generate a response. Please try again.";

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to send message");
  }
};