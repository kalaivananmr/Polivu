
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getCleaningTip(query: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an expert cleaning consultant for Polivu ECO. A user asks: "${query}". 
      Give a helpful, eco-friendly cleaning tip using our types of products (Repellents, Automobile, Poultry, Agriculture, Household). 
      Keep it brief and encouraging.`,
    });
    return response.text || "Sorry, I couldn't think of a tip right now. Try again later!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Our AI assistant is currently resting. Please try again in a moment.";
  }
}
