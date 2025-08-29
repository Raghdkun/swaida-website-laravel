import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export type AiTool = 
  | 'improve' 
  | 'summarize' 
  | 'headline' 
  | 'bias' 
  | 'simplify'
  | 'translate'
  | 'tone_professional'
  | 'tone_casual'
  | 'expand'
  | 'shorten';

const getPrompt = (text: string, tool: AiTool, language: 'english' | 'arabic'): string => {
  const baseInstruction = `You are a professional editor for a news organization. Your task is to process the following text. The final output must be in ${language}. Do not add any commentary, explanations, or labels (like "Revised text:"). Only provide the processed text itself.`;
  
  let taskInstruction = '';
  switch (tool) {
    case 'summarize':
      taskInstruction = 'Summarize the text concisely for a news brief.';
      break;
    case 'headline':
      taskInstruction = 'Generate 3-5 compelling, SEO-friendly headlines for the news article text. Present them as a numbered list.';
      break;
    case 'bias':
      taskInstruction = 'Analyze the text for potential bias (e.g., political, confirmation, framing bias). Briefly explain any bias found and suggest a more neutral phrasing. If no significant bias is found, state that the text appears neutral.';
      break;
    case 'simplify':
      taskInstruction = 'Rewrite the text to be easily understandable by a general audience (around an 8th-grade reading level), while maintaining the core meaning.';
      break;
    case 'translate':
      taskInstruction = `Translate the following text into ${language}.`;
      break;
    case 'tone_professional':
      taskInstruction = 'Rewrite the text in a formal, professional tone suitable for a news report or business communication.';
      break;
    case 'tone_casual':
      taskInstruction = 'Rewrite the text in a more casual, conversational tone, as if explaining it to a friend.';
      break;
    case 'expand':
      taskInstruction = 'Expand upon the following text, adding more detail, context, and relevant information to make it more comprehensive.';
      break;
    case 'shorten':
      taskInstruction = 'Shorten the following text, making it more concise and to the point while retaining the core information.';
      break;
    case 'improve':
    default:
      taskInstruction = 'Revise the text to make it suitable for a news article or a professional written piece. Focus on clarity, objectivity, conciseness, and impact. Ensure the tone is formal and informative.';
      break;
  }

  return `${baseInstruction}\n\nTask: ${taskInstruction}\n\nOriginal text: "${text}"`;
}

export const enhanceText = async (text: string, tool: AiTool, language: 'english' | 'arabic' = 'english'): Promise<string> => {
  try {
    const prompt = getPrompt(text, tool, language);
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    const enhancedText = response.text;
    if (!enhancedText) {
        throw new Error("Received an empty response from the AI.");
    }
    
    return enhancedText.trim();
  } catch (error) {
    console.error("Error enhancing text with Gemini API:", error);
    throw new Error("Failed to communicate with the AI service.");
  }
};