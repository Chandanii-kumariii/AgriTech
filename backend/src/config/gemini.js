import { GoogleGenAI } from '@google/genai';
import { env } from './env.js';

let geminiClient = null;

/**
 * Returns a configured GoogleGenAI client instance when GEMINI_API_KEY is present.
 */
export function getGeminiClient() {
  if (!env.geminiApiKey) {
    const error = new Error('GEMINI_API_KEY is not configured in backend/.env');
    error.statusCode = 503;
    throw error;
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }

  return geminiClient;
}
