
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const breakdownTask = async (taskDescription: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Break down the following task into 3-5 actionable sub-tasks. Task: "${taskDescription}". Return ONLY a JSON array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini Error:", error);
    return ["Focus on the first step", "Break it down further", "Keep moving forward"];
  }
};

export const getDailyZenTip = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Give a one-sentence, highly motivating and unique productivity tip for someone using a checklist app. Keep it under 15 words.",
    });
    return response.text.trim();
  } catch (error) {
    return "The secret of getting ahead is getting started.";
  }
};
