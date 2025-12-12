import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { GeminiModel, ParsedMedicalData, DailyLog } from "../types";

// Initialize the client
// NOTE: In a real environment, never expose keys in client-side code without proxy/security rules.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const GeminiService = {
  // 1. Standard Chat (Medical Questions) - Uses Gemini 3 Pro
  chat: async (history: {role: string, parts: {text: string}[]}[], message: string): Promise<string> => {
    try {
      const chatSession = ai.chats.create({
        model: GeminiModel.PRO,
        history: history,
        config: {
          systemInstruction: "You are HealthGuard AI, a helpful medical assistant. Provide clear, safe, and accurate health information. Always advise consulting a doctor for serious issues.",
        }
      });

      const response = await chatSession.sendMessage({ message });
      return response.text || "I couldn't generate a response.";
    } catch (error) {
      console.error("Chat Error:", error);
      return "Sorry, I encountered an error connecting to the AI service.";
    }
  },

  // 2. Smart Diet Plan - Uses Gemini 3 Pro (Complex Reasoning)
  generateDietPlan: async (diagnosis: string): Promise<string> => {
    try {
      const response = await ai.models.generateContent({
        model: GeminiModel.PRO,
        contents: `Create a one-day meal plan (Breakfast, Lunch, Dinner, Snack) for a patient with the following condition: "${diagnosis}". Keep it simple and healthy. Format with Markdown.`,
      });
      return response.text || "Unable to generate plan.";
    } catch (error) {
      console.error("Diet Plan Error:", error);
      return "Error generating diet plan.";
    }
  },

  // 3. Grounded Search (Up-to-date Info) - Uses Gemini 2.5 Flash + Google Search
  searchGrounded: async (query: string): Promise<{text: string, links: string[]}> => {
    try {
      const response = await ai.models.generateContent({
        model: GeminiModel.FLASH,
        contents: query,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      // Extract grounding links
      const links: string[] = [];
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach((chunk: any) => {
          if (chunk.web?.uri) {
            links.push(chunk.web.uri);
          }
        });
      }

      return {
        text: response.text || "No results found.",
        links: [...new Set(links)] // Unique links
      };
    } catch (error) {
      console.error("Search Error:", error);
      return { text: "Error performing search.", links: [] };
    }
  },

  // 4. Maps Grounding (Location Info) - Uses Gemini 2.5 Flash + Google Maps
  findNearby: async (query: string, lat: number, lng: number): Promise<{text: string, links: string[]}> => {
    try {
      const response = await ai.models.generateContent({
        model: GeminiModel.FLASH,
        contents: query,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: lat,
                longitude: lng
              }
            }
          }
        }
      });

      const links: string[] = [];
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
       if (chunks) {
        chunks.forEach((chunk: any) => {
          if (chunk.web?.uri) { // Maps tool sometimes returns web uris for places
             links.push(chunk.web.uri);
          }
        });
      }

      return {
        text: response.text || "No places found.",
        links: [...new Set(links)]
      };
    } catch (error) {
      console.error("Maps Error:", error);
      return { text: "Error finding places.", links: [] };
    }
  },

  // 5. Structured Data Extraction (The Smart Import Feature)
  parseDocument: async (input: { text?: string, base64?: string, mimeType?: string }): Promise<ParsedMedicalData | null> => {
    try {
      const parts = [];
      if (input.base64 && input.mimeType) {
        parts.push({ inlineData: { mimeType: input.mimeType, data: input.base64 } });
      }
      if (input.text) {
        parts.push({ text: `Analyze this medical text/document content: "${input.text}"` });
      }

      // Add instruction to parts
      parts.push({ text: "Extract all medications, future appointments, and medical conditions. Infer specific times for medications (e.g., 'morning' = 09:00). Return JSON." });

      const response = await ai.models.generateContent({
        model: GeminiModel.FLASH,
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              medications: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                     name: { type: Type.STRING },
                     frequency: { type: Type.STRING },
                     time: { type: Type.STRING, description: "24h format HH:mm" }
                  }
                }
              },
              appointments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    doctor: { type: Type.STRING },
                    date: { type: Type.STRING },
                    time: { type: Type.STRING, description: "24h format HH:mm" }
                  }
                }
              },
              conditions: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              summary: { type: Type.STRING }
            }
          }
        }
      });
      
      const text = response.text;
      if (!text) return null;
      return JSON.parse(text) as ParsedMedicalData;
    } catch (error) {
      console.error("Structured Parse Error:", error);
      return null;
    }
  },

  // Legacy helpers kept for compatibility if needed, but parseDocument replaces them for the main feature
  extractDiagnosisFromDocument: async (base64Data: string, mimeType: string): Promise<string> => {
     const res = await GeminiService.parseDocument({ base64: base64Data, mimeType });
     return res ? res.summary : "";
  },

  extractDiagnosisFromText: async (text: string): Promise<string> => {
     const res = await GeminiService.parseDocument({ text });
     return res ? res.summary : "";
  },

  // 6. Image Analysis
  analyzeImage: async (base64Data: string, mimeType: string, prompt: string): Promise<string> => {
    try {
      const response = await ai.models.generateContent({
        model: GeminiModel.FLASH,
        contents: {
          parts: [
            { inlineData: { mimeType, data: base64Data } },
            { text: prompt }
          ]
        }
      });
      return response.text || "No analysis generated.";
    } catch (error) {
      console.error("Image Analysis Error:", error);
      return "Error analyzing image.";
    }
  },

  // 7. Image Editing
  editImage: async (base64Data: string, mimeType: string, prompt: string): Promise<string | null> => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { mimeType, data: base64Data } },
            { text: prompt }
          ]
        }
      });
      
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data) {
            return part.inlineData.data;
          }
        }
      }
      return null;
    } catch (error) {
      console.error("Image Editing Error:", error);
      return null;
    }
  },

  // 8. Monthly Health Report - Uses Gemini 3 Pro for deep analysis
  analyzeHealthTrends: async (logs: DailyLog[], profile: any): Promise<string> => {
    try {
      const context = {
        patientProfile: profile,
        logs: logs.slice(0, 30) // Analyze last 30 entries
      };

      const response = await ai.models.generateContent({
        model: GeminiModel.PRO,
        contents: `Analyze this monthly health log for a patient. 
        Data: ${JSON.stringify(context)}.
        
        Provide a "Monthly Recovery Report" in Markdown covering:
        1. **Recovery Status**: Are they getting better? (Look at mood/symptoms trend).
        2. **Medication Adherence**: Analysis of 'medicationTaken' field.
        3. **Diet Consistency**: Analysis of 'dietFollowed' field.
        4. **Key Recommendations**: What should they focus on next month?
        
        Keep it professional, encouraging, and concise.`
      });
      return response.text || "Unable to generate report.";
    } catch (error) {
      console.error("Report Generation Error:", error);
      return "Error analyzing health trends.";
    }
  },

  // 9. Daily Funny Motivational Quote
  generateFunnyQuote: async (): Promise<string> => {
    try {
      const response = await ai.models.generateContent({
        model: GeminiModel.FLASH,
        contents: "Generate one short, funny, and motivational quote for a patient recovering from illness. Keep it under 20 words. Make it witty, cheerful, and maybe a bit silly (like a dad joke about health). Do not use quotation marks.",
      });
      return response.text || "Laughter is the best medicine, unless you have diarrhea.";
    } catch (error) {
      return "Smile! It confuses people who think you're grumpy.";
    }
  }
};