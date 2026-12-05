import fs from 'fs/promises';
import { Type } from '@google/genai';
import { env } from '../config/env.js';
import {
  generateStructuredJson,
  getLanguageInstruction,
  normalizeLanguage,
} from '../utils/geminiHelper.js';

const CROP_HEALTH_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isImageClear: {
      type: Type.BOOLEAN,
      description: 'Whether the image clearly shows a crop or plant leaf suitable for visual inspection.',
    },
    possibleProblem: {
      type: Type.STRING,
      description:
        'A cautious, plain-language summary of the most plausible crop issue(s), or a clear statement that the image is too uncertain to identify a problem.',
    },
    confidenceLevel: {
      type: Type.STRING,
      enum: ['LOW', 'MODERATE', 'HIGH'],
      description:
        'Visual assessment confidence only. Must be LOW if image is blurry, dark, distant, non-crop, or ambiguous.',
    },
    uncertaintyExplanation: {
      type: Type.STRING,
      description:
        'Honest explanation of confidence or uncertainty and what cannot be confirmed from a single photograph.',
    },
    observedSymptoms: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Visible leaf/crop symptoms observed in the photo and farmer notes.',
    },
    possibleCauses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Plausible causes such as fungal stress, moisture imbalance, nutrient stress, or pest feeding.',
    },
    recommendedNextSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Safe, practical, non-chemical field checks and next steps. Must NEVER include pesticide dosages or chemical mixing ratios.',
    },
    preventionMeasures: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Practical preventive farming practices such as drainage, spacing, or field hygiene.',
    },
    whenToContactExpert: {
      type: Type.STRING,
      description:
        'Clear guidance on when and why to contact a local Krishi Vigyan Kendra (KVK) or qualified agriculture officer.',
    },
  },
  required: [
    'isImageClear',
    'possibleProblem',
    'confidenceLevel',
    'uncertaintyExplanation',
    'observedSymptoms',
    'possibleCauses',
    'recommendedNextSteps',
    'preventionMeasures',
    'whenToContactExpert',
  ],
};

const SYSTEM_INSTRUCTION = `You are KisanIQ, an agricultural decision-support assistant helping farmers in Bihar, India.
Analyze the uploaded crop or leaf photograph along with the selected crop and farmer-described symptoms.

STRICT SAFETY RULES:
1. NEVER claim a 100% certain diagnosis from a photograph alone. Use cautious phrasing like "Possible...", "May indicate...", or "Visual signs resemble...".
2. If the photo is blurry, too dark, too far away, does not clearly show a plant/crop, or is ambiguous, set isImageClear to false, set confidenceLevel to "LOW", and clearly explain the uncertainty.
3. NEVER invent or prescribe pesticide dosages, chemical concentrations, spray mixing ratios, or specific commercial chemical product treatments.
4. Only suggest safe, practical, non-chemical field checks and cultural practices (e.g., inspecting undersides of leaves, checking drainage, removing heavily damaged leaves if appropriate, taking clearer daylight photos).
5. Always recommend consulting a qualified local agriculture expert (such as Krishi Vigyan Kendra / KVK or Block Agriculture Officer) for serious, rapidly spreading, or uncertain crop issues and before applying any chemical treatment.
6. Keep all language simple, practical, and respectful for farmers.`;

function normalizeStringArray(value, fallback) {
  if (!Array.isArray(value)) return fallback;
  const cleaned = value
    .map((item) => String(item || '').trim())
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : fallback;
}

function normalizeConfidence(value, isImageClear) {
  if (!isImageClear) return 'LOW';
  const upper = String(value || '').toUpperCase();
  if (upper === 'LOW' || upper === 'MODERATE' || upper === 'HIGH') {
    return upper;
  }
  return 'LOW';
}

export async function analyzeCropHealth({
  filePath,
  mimeType,
  cropName,
  symptoms,
  district,
  language = 'en',
}) {
  const normalizedLang = normalizeLanguage(language);
  const isHindi = normalizedLang === 'hi';
  const langInstruction = getLanguageInstruction(normalizedLang);
  const imageBuffer = await fs.readFile(filePath);
  const base64Image = imageBuffer.toString('base64');

  const prompt = [
    langInstruction,
    `Farmer crop selected: ${cropName}`,
    district ? `Region context: ${district}, Bihar, India` : 'Region context: Bihar, India',
    symptoms
      ? `Farmer-described symptoms: ${symptoms}`
      : 'Farmer-described symptoms: None provided.',
    'Please inspect the attached image carefully and return a structured JSON crop health assessment following all safety rules. Keep confidenceLevel strictly as one of LOW, MODERATE, or HIGH.',
  ].join('\n');

  const parsed = await generateStructuredJson({
    contents: [
      {
        inlineData: {
          data: base64Image,
          mimeType,
        },
      },
      prompt,
    ],
    systemInstruction: `${SYSTEM_INSTRUCTION}\n\n${langInstruction}`,
    responseSchema: CROP_HEALTH_SCHEMA,
    temperature: 0.2,
    emptyMessage:
      'Gemini AI did not return an analysis for this image. Please try another clear crop photo.',
  });

  const isImageClear = Boolean(parsed.isImageClear);
  const confidenceLevel = normalizeConfidence(parsed.confidenceLevel, isImageClear);

  return {
    cropName,
    district: district || 'Bihar',
    language: normalizedLang,
    model: env.geminiModel,
    analyzedAt: new Date().toISOString(),
    assessment: {
      isImageClear,
      possibleProblem:
        String(parsed.possibleProblem || '').trim() ||
        (isHindi
          ? 'अनिश्चित दृश्य अवलोकन — खेत में प्रत्यक्ष जांच आवश्यक है'
          : 'Uncertain visual observation — further field check recommended'),
      confidenceLevel,
      uncertaintyExplanation:
        String(parsed.uncertaintyExplanation || '').trim() ||
        (isHindi
          ? 'केवल एक तस्वीर से फसल रोग की पक्की पुष्टि नहीं हो सकती; खेत में जांच सलाहनीय है।'
          : 'A single photograph cannot confirm a plant disease with certainty; field inspection is advised.'),
      observedSymptoms: normalizeStringArray(parsed.observedSymptoms, [
        isHindi
          ? 'प्रस्तुत तस्वीर से पत्ती के स्पष्ट लक्षण पहचानने में कठिनाई हुई।'
          : 'Unable to isolate clear leaf symptoms from the submitted photo.',
      ]),
      possibleCauses: normalizeStringArray(parsed.possibleCauses, [
        isHindi
          ? 'केवल तस्वीर के आधार पर सटीक कारण तय नहीं किया जा सका।'
          : 'Could not be determined reliably from the image alone.',
      ]),
      recommendedNextSteps: normalizeStringArray(parsed.recommendedNextSteps, [
        isHindi
          ? 'दिन के साफ प्रकाश में पत्ती के दोनों तरफ की स्पष्ट तस्वीर लें और खेत में जांच करें।'
          : 'Take a sharp close-up photo in natural daylight and inspect the underside of leaves.',
      ]),
      preventionMeasures: normalizeStringArray(parsed.preventionMeasures, [
        isHindi
          ? 'खेत में जल निकासी साफ रखें और सुबह के समय नियमित निरीक्षण करें।'
          : 'Keep field drainage clear and scout plants regularly in morning daylight.',
      ]),
      whenToContactExpert:
        String(parsed.whenToContactExpert || '').trim() ||
        (isHindi
          ? 'यदि लक्षण कई पौधों में फैल रहे हों या किसी उपचार से पहले स्थानीय कृषि विज्ञान केंद्र या कृषि अधिकारी से संपर्क करें।'
          : 'Contact your local Krishi Vigyan Kendra (KVK) or Block Agriculture Officer if symptoms spread across multiple plants or before applying any chemical treatment.'),
    },
    safetyDisclaimer: isHindi
      ? 'केवल दृश्य मार्गदर्शन: यह प्रयोगशाला निदान नहीं है। कोई भी रासायनिक मात्रा नहीं बताई गई है; गंभीर समस्या के लिए स्थानीय कृषि विज्ञान केंद्र विशेषज्ञ से संपर्क करें।'
      : 'AI Visual Guidance Only: This is not a confirmed lab diagnosis. No pesticide dosages or chemical treatments are prescribed. Always consult a qualified agriculture expert or KVK officer for serious or spreading crop problems.',
  };
}
