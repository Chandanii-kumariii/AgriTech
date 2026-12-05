import { generateSevenDayPlan } from '../services/actionPlanner.service.js';

export async function postGenerateActionPlan(req, res, next) {
  try {
    const cropName = String(req.body?.cropName || '').trim().slice(0, 80);
    if (!cropName) {
      const error = new Error('Please select a crop before generating a 7-day action plan.');
      error.statusCode = 400;
      throw error;
    }

    const district = String(req.body?.district || '').trim().slice(0, 80);
    const farmSize = String(req.body?.farmSize || '').trim().slice(0, 60);
    const cropSymptoms = String(req.body?.cropSymptoms || '').trim().slice(0, 500);
    const cropAnalysisSummary = String(req.body?.cropAnalysisSummary || '')
      .trim()
      .slice(0, 300);
    const weatherRisk = req.body?.weatherRisk || null;
    const language = (req.body?.language || req.body?.lang) === 'hi' ? 'hi' : 'en';

    const plan = await generateSevenDayPlan({
      district,
      cropName,
      farmSize,
      weatherRisk,
      cropSymptoms,
      cropAnalysisSummary,
      language,
    });

    return res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (err) {
    return next(err);
  }
}
