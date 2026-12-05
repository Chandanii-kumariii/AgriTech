import { askFarmAdvisor } from '../services/farmAdvisor.service.js';

export async function postAdvisorQuestion(req, res, next) {
  try {
    const question = String(req.body?.question || '').trim().slice(0, 600);
    if (!question) {
      const error = new Error('Please enter a farming question for the AI Farm Advisor.');
      error.statusCode = 400;
      throw error;
    }

    const district = String(req.body?.district || '').trim().slice(0, 80);
    const cropName = String(req.body?.cropName || '').trim().slice(0, 80);
    const farmSize = String(req.body?.farmSize || '').trim().slice(0, 60);
    const cropSymptoms = String(req.body?.cropSymptoms || '').trim().slice(0, 500);
    const cropAnalysisSummary = String(req.body?.cropAnalysisSummary || '')
      .trim()
      .slice(0, 300);
    const weatherRisk = req.body?.weatherRisk || null;
    const language = (req.body?.language || req.body?.lang) === 'hi' ? 'hi' : 'en';

    const result = await askFarmAdvisor({
      question,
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
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}
