import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

/**
 * Generates a sarcastic game over message from the perspective of the Gorilla.
 */
export const generateGorillaTaunt = async (score: number): Promise<string> => {
  if (!API_KEY) {
    return "I caught you! (Add API Key for better insults)";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a sarcastic, intelligent gorilla who just caught a human runner in a jungle game. The human scored ${score} points (distance). 
      Give me a very short, witty, and slightly mean taunt (max 15 words) mocking their performance.`,
      config: {
        maxOutputTokens: 50,
        temperature: 1.2, // High creativity
      },
    });

    return response.text?.trim() || "Better luck next time, slowpoke!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Roar! I caught you! (AI unavailable)";
  }
};
