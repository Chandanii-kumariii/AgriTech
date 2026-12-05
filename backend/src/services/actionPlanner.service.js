import { Type } from '@google/genai';
import { env } from '../config/env.js';
import {
  generateStructuredJson,
  getLanguageInstruction,
  normalizeLanguage,
} from '../utils/geminiHelper.js';

const PLANNER_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    planSummary: {
      type: Type.STRING,
      description:
        'A concise 1-2 sentence overview of the 7-day farming priorities based on crop, forecast, and risks.',
    },
    days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: {
            type: Type.STRING,
            description: 'Day label from Day 1 through Day 7.',
          },
          title: {
            type: Type.STRING,
            description: 'Practical, easy-to-follow daily task for the farmer.',
          },
          category: {
            type: Type.STRING,
            enum: [
              'Irrigation',
              'Crop Inspection',
              'Preventive Action',
              'Drainage',
              'Field Care',
            ],
          },
          priority: {
            type: Type.STRING,
            enum: ['High', 'Medium', 'Routine'],
          },
          reason: {
            type: Type.STRING,
            description:
              'Short explanation linking the task to the weather forecast, identified risk, or crop need.',
          },
        },
        required: ['day', 'title', 'category', 'priority', 'reason'],
      },
    },
  },
  required: ['planSummary', 'days'],
};

const SYSTEM_INSTRUCTION = `You are KisanIQ 7-Day Farm Action Planner for Bihar farmers.
Create a practical 7-day action plan (Day 1 through Day 7) tailored to the selected crop, weather forecast, and identified risks.

STRICT RULES:
1. Return exactly 7 items labeled "Day 1" through "Day 7".
2. Include irrigation precautions, crop inspection, and preventive actions wherever relevant to the forecast and crop.
3. Open-Meteo provides a 5-day forecast (Days 1-5); for Days 6-7, recommend practical follow-up checks and checking updated weather forecasts rather than inventing specific weather numbers for Days 6-7.
4. NEVER invent pesticide dosages, chemical treatments, or unsupported yield claims.
5. Keep each task concise, practical, and easy for a farmer to execute and check off.`;

function formatForecastLines(weatherRisk) {
  const forecast = weatherRisk?.dailyForecast;
  if (!Array.isArray(forecast) || forecast.length === 0) {
    return 'Open-Meteo daily forecast: Unavailable (focus on safe general inspection and drainage checks).';
  }

  return forecast
    .map(
      (d, idx) =>
        `Day ${idx + 1} (${d.date}): ${d.condition}, Max ${d.maxTempC}°C / Min ${d.minTempC}°C, Rain ${d.rainfallMm} mm (${d.rainChancePct}%), Max Wind ${d.maxWindKmh} km/h`
    )
    .join('\n');
}

export async function generateSevenDayPlan({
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
  const riskSummary = weatherRisk?.risk
    ? `Estimated Weather Risk: ${weatherRisk.risk.riskLevel} (${weatherRisk.risk.riskScore}/100). Reasons: ${(weatherRisk.risk.reasons || []).join(' | ')}`
    : 'Estimated Weather Risk: Not loaded.';

  const prompt = [
    `${langInstruction} (Keep category and priority strictly in the allowed English schema enum values.)`,
    `District: ${district || 'Bihar'}`,
    `Selected Crop: ${cropName || 'Wheat'}`,
    `Farm Size: ${farmSize || 'Not specified'}`,
    `Reported Crop Symptoms: ${cropSymptoms || 'None reported'}`,
    cropAnalysisSummary ? `Recent Photo Check: ${cropAnalysisSummary}` : '',
    riskSummary,
    '',
    '5-DAY OPEN-METEO FORECAST:',
    formatForecastLines(weatherRisk),
    '',
    'Generate a structured 7-day farming action plan (Day 1 to Day 7).',
  ]
    .filter(Boolean)
    .join('\n');

  const parsed = await generateStructuredJson({
    contents: prompt,
    systemInstruction: `${SYSTEM_INSTRUCTION}\n\n${langInstruction}`,
    responseSchema: PLANNER_SCHEMA,
    temperature: 0.25,
    emptyMessage: 'Unable to generate 7-day action plan from AI. Please try again.',
  });

  const rawDays = Array.isArray(parsed.days) ? parsed.days.slice(0, 7) : [];
  const normalizedTasks = Array.from({ length: 7 }, (_, idx) => {
    const item = rawDays[idx] || {};
    const validCategories = new Set([
      'Irrigation',
      'Crop Inspection',
      'Preventive Action',
      'Drainage',
      'Field Care',
    ]);
    const validPriorities = new Set(['High', 'Medium', 'Routine']);

    return {
      id: `ai-day-${idx + 1}-${Date.now()}`,
      day: `Day ${idx + 1}`,
      title:
        String(item.title || '').trim() ||
        (isHindi
          ? 'सुबह के प्रकाश में खेत की पत्तियों और मिट्टी की नमी की जांच करें।'
          : 'Walk field in morning daylight to check crop leaves and soil moisture.'),
      category: validCategories.has(item.category) ? item.category : 'Crop Inspection',
      priority: validPriorities.has(item.priority) ? item.priority : 'Routine',
      reason:
        String(item.reason || '').trim() ||
        (isHindi
          ? 'मौजूदा कृषि परिस्थितियों के अनुसार नियमित सुरक्षात्मक निगरानी।'
          : 'Routine preventive monitoring aligned with current farm conditions.'),
      completed: false,
    };
  });

  return {
    district: district || 'Bihar',
    cropName: cropName || 'Wheat',
    language: normalizedLang,
    model: env.geminiModel,
    generatedAt: new Date().toISOString(),
    sourceType: 'AI_RECOMMENDATION',
    sourceDistinction: {
      aiNotice: isHindi
        ? 'KisanIQ योजना: यह आपकी फसल और मौसम जानकारी के आधार पर तैयार की गई है।'
        : 'AI-Generated Plan: Created by KisanIQ using Gemini AI, your selected crop, and Open-Meteo weather data.',
      officialNotice: isHindi
        ? 'आधिकारिक सलाह नहीं: आधिकारिक मौसम व कृषि सलाह मौसम विभाग, बिहार कृषि विभाग और स्थानीय कृषि विज्ञान केंद्र द्वारा जारी की जाती है।'
        : 'Not an Official Advisory: Verified official advisories are issued by IMD, Bihar Agriculture Department, and local Krishi Vigyan Kendra (KVK).',
    },
    planSummary:
      String(parsed.planSummary || '').trim() ||
      (isHindi
        ? `${district || 'बिहार'} में ${cropName || 'फसल'} के लिए 7-दिवसीय सुरक्षा एवं सिंचाई कार्य योजना।`
        : `7-day preventive and irrigation-aware checklist for ${cropName || 'your crop'} in ${district || 'Bihar'}.`),
    tasks: normalizedTasks,
  };
}
