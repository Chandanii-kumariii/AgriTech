import { BIHAR_DISTRICTS, findBiharDistrict } from '../data/biharDistricts.js';
import { getDistrictWeatherRisk } from '../services/weatherRisk.service.js';

export function listDistricts(_req, res) {
  res.status(200).json({
    success: true,
    districts: BIHAR_DISTRICTS,
  });
}

export async function getWeatherRisk(req, res, next) {
  try {
    const requestedId = req.query.district || 'patna';
    const lang = req.query.lang === 'hi' ? 'hi' : 'en';
    const district = findBiharDistrict(requestedId);

    if (!district) {
      return res.status(400).json({
        success: false,
        message: `Unsupported Bihar district "${requestedId}". Choose one of: ${BIHAR_DISTRICTS.map((d) => d.id).join(', ')}.`,
      });
    }

    const assessment = await getDistrictWeatherRisk(district, lang);

    return res.status(200).json({
      success: true,
      data: assessment,
    });
  } catch (err) {
    return next(err);
  }
}
