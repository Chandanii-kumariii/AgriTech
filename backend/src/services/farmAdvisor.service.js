import { Type } from '@google/genai';
import { env } from '../config/env.js';
import {
  generateStructuredJson,
  getLanguageInstruction,
  normalizeLanguage,
} from '../utils/geminiHelper.js';

const ADVISOR_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    directAnswer: {
      type: Type.STRING,
      description:
        'A clear, simple, practical answer tailored to the farmer question and farm context.',
    },
    actionableSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 4 practical, easy-to-follow steps the farmer can apply right away.',
    },
    contextUsedSummary: {
      type: Type.STRING,
      description:
        'Brief summary of which farm inputs (district, crop, farm size, weather risk, crop symptoms) were considered.',
    },
    cautionsAndLimits: {
      type: Type.STRING,
      description:
        'Honest note on uncertainty, safety precautions, and when to verify with a local Krishi Vigyan Kendra (KVK) or official advisory.',
    },
  },
  required: [
    'directAnswer',
    'actionableSteps',
    'contextUsedSummary',
    'cautionsAndLimits',
  ],
};

const SYSTEM_INSTRUCTION = `You are KisanIQ, an agricultural decision-support advisor assisting smallholder farmers in Bihar, India.
Answer the farmer's question using the provided district, crop, farm size, weather risk, and crop symptoms context.

STRICT GUIDELINES:
1. Keep language simple, practical, respectful, and actionable for farmers.
2. Tailor advice to the exact farm context provided (district weather risk, crop, farm size, and reported symptoms).
3. AVOID UNSUPPORTED CLAIMS: Do not invent yield guarantees, market prices, government scheme rules, or chemical/pesticide dosages or commercial brand names.
4. If weather data or symptom details are missing or uncertain, state what is unknown rather than guessing.
5. Clearly remind the farmer to verify serious crop issues or chemical treatments with a local Krishi Vigyan Kendra (KVK) or Block Agriculture Officer.`;

function formatWeatherContext(weatherRisk) {
  if (!weatherRisk?.weather || !weatherRisk?.risk) {
    return 'Live weather risk: Unavailable at this moment (do not assume weather conditions).';
  }

  const { weather, risk } = weatherRisk;
  return [
    `Estimated Weather Risk Level: ${risk.riskLevel} (score ${risk.riskScore}/100)`,
    `Forecast Today: Rainfall ${weather.rainfallMm} mm (${weather.rainfallProbabilityPct}% chance), Max Temp ${weather.maxTemperatureC}°C, Min Temp ${weather.minTemperatureC}°C, Wind ${weather.windSpeedKmh} km/h, Humidity ${weather.humidityPct}%`,
    `Risk Reasons: ${(risk.reasons || []).join(' | ')}`,
  ].join('\n');
}

export async function askFarmAdvisor({
  question,
  district,
  cropName,
  farmSize,
  weatherRisk,
  cropSymptoms,
  cropAnalysisSummary,
  language = 'en',
}) {
  const normalizedLang = normalizeLanguage(language);
  const isHindi = normalizedLang === 'hi';
  const langInstruction = getLanguageInstruction(normalizedLang);
  const prompt = [
    langInstruction,
    `Farmer Question: ${question}`,
    '',
    'FARM CONTEXT:',
    `- District: ${district || 'Bihar (unspecified)'}`,
    `- Crop: ${cropName || 'General Bihar seasonal crop'}`,
    `- Farm Size: ${farmSize || 'Not specified'}`,
    `- Reported Crop Symptoms: ${cropSymptoms || 'None reported'}`,
    cropAnalysisSummary ? `- Recent Photo Inspection Note: ${cropAnalysisSummary}` : '',
    formatWeatherContext(weatherRisk),
  ]
    .filter(Boolean)
    .join('\n');

  const parsed = await generateStructuredJson({
    contents: prompt,
    systemInstruction: `${SYSTEM_INSTRUCTION}\n\n${langInstruction}`,
    responseSchema: ADVISOR_SCHEMA,
    temperature: 0.3,
    emptyMessage: 'AI Farm Advisor could not generate an answer. Please try again.',
  });

  const actionableSteps = Array.isArray(parsed.actionableSteps)
    ? parsed.actionableSteps.map((s) => String(s || '').trim()).filter(Boolean)
    : [];

  return {
    question,
    language: normalizedLang,
    model: env.geminiModel,
    generatedAt: new Date().toISOString(),
    advisoryType: 'AI_RECOMMENDATION',
    advisoryLabel: isHindi
      ? 'कृषि सहायक सुझाव — यह आधिकारिक सरकारी या कृषि विज्ञान केंद्र की सलाह नहीं है।'
      : 'AI-Generated Recommendation — Not an official government, IMD, or KVK advisory.',
    answer: {
      directAnswer:
        String(parsed.directAnswer || '').trim() ||
        (isHindi
          ? 'कृपया खेत की नमी जांचें और विशेष सलाह के लिए स्थानीय कृषि विज्ञान केंद्र से संपर्क करें।'
          : 'Please review local field moisture and consult your nearest KVK officer for specific guidance.'),
      actionableSteps:
        actionableSteps.length > 0
          ? actionableSteps
          : [
              isHindi
                ? 'कोई भी कदम उठाने से पहले सुबह खेत की नमी और जल निकासी की जांच करें।'
                : 'Inspect field drainage and soil moisture in morning daylight before taking action.',
            ],
      contextUsedSummary:
        String(parsed.contextUsedSummary || '').trim() ||
        `${district || 'Bihar'}, ${cropName || ''}`.trim(),
      cautionsAndLimits:
        String(parsed.cautionsAndLimits || '').trim() ||
        (isHindi
          ? 'यह सुझाव आपकी दी गई जानकारी पर आधारित है। किसी भी रसायन या गंभीर समस्या के लिए स्थानीय कृषि विज्ञान केंद्र विशेषज्ञ से पुष्टि करें।'
          : 'This is AI guidance based on your inputs. Confirm chemical or urgent decisions with a local Krishi Vigyan Kendra (KVK) expert.'),
    },
  };
}
