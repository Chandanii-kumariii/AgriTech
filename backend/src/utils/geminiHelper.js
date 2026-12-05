import { getGeminiClient } from '../config/gemini.js';
import { env } from '../config/env.js';

export function normalizeLanguage(rawLang) {
  return String(rawLang || '').trim().toLowerCase() === 'hi' ? 'hi' : 'en';
}

export function getLanguageInstruction(rawLang) {
  if (normalizeLanguage(rawLang) === 'hi') {
    return 'LANGUAGE REQUIREMENT: Respond in simple, natural Hindi using Devanagari script. Do NOT transliterate English words into Hindi script (for example, never write एआई, फार्म, एडवाइज़र, स्प्रे, or चेक; instead use natural Hindi words like कृषि सलाहकार, छिड़काव, जांच). Where helpful for clarity, include the original English technical crop or disease term in brackets (e.g., पत्ती झुलसा (Leaf Blight)). Never translate the brand name KisanIQ.';
  }
  return 'LANGUAGE REQUIREMENT: Respond in clear, simple English suitable for farmers. Never translate the brand name KisanIQ.';
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientUnavailable(err) {
  const status = err?.status || err?.statusCode;
  const message = String(err?.message || '');
  return status === 503 || /UNAVAILABLE|high demand/i.test(message);
}

/**
 * Calls Google Gemini with structured JSON output and maps SDK errors cleanly.
 */
export async function generateStructuredJson({
  contents,
  systemInstruction,
  responseSchema,
  temperature = 0.2,
  emptyMessage = 'Gemini AI did not return a response. Please try again.',
}) {
  const ai = getGeminiClient();

  let response;
  try {
    try {
      response = await ai.models.generateContent({
        model: env.geminiModel,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
          temperature,
        },
      });
    } catch (firstErr) {
      if (!isTransientUnavailable(firstErr)) throw firstErr;
      await sleep(1200);
      response = await ai.models.generateContent({
        model: env.geminiModel,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
          temperature,
        },
      });
    }
  } catch (err) {
    const status = err?.status || err?.statusCode;
    const message = err?.message || 'Gemini AI request failed.';

    if (status === 401 || status === 403 || /api key/i.test(message)) {
      const authError = new Error(
        'Gemini API authentication failed. Please verify GEMINI_API_KEY in backend/.env.'
      );
      authError.statusCode = 502;
      throw authError;
    }

    if (status === 429) {
      const rateError = new Error(
        'Gemini AI quota or rate limit reached. Please wait a moment and try again.'
      );
      rateError.statusCode = 429;
      throw rateError;
    }

    if (isTransientUnavailable(err)) {
      const busyError = new Error(
        'AI service is temporarily busy due to high demand. Please try again in a few seconds.'
      );
      busyError.statusCode = 503;
      throw busyError;
    }

    const apiError = new Error(`Unable to complete AI request: ${message}`);
    apiError.statusCode = 502;
    throw apiError;
  }

  const rawText = response?.text;
  if (!rawText) {
    const emptyError = new Error(emptyMessage);
    emptyError.statusCode = 502;
    throw emptyError;
  }

  try {
    return JSON.parse(rawText);
  } catch {
    const parseError = new Error('Received an invalid response format from Gemini AI.');
    parseError.statusCode = 502;
    throw parseError;
  }
}
