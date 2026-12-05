import fs from 'fs/promises';
import { analyzeCropHealth } from '../services/cropHealth.service.js';

export async function analyzeCropImage(req, res, next) {
  const uploadedFile = req.file;

  try {
    if (!uploadedFile) {
      const error = new Error('Please upload a crop or leaf photograph (JPEG, PNG, or WEBP).');
      error.statusCode = 400;
      throw error;
    }

    const cropName = String(req.body?.cropName || '').trim().slice(0, 80);
    if (!cropName) {
      const error = new Error('Please select or enter the crop name.');
      error.statusCode = 400;
      throw error;
    }

    const symptoms = String(req.body?.symptoms || '').trim().slice(0, 500);
    const district = String(req.body?.district || '').trim().slice(0, 80);
    const language = (req.body?.language || req.body?.lang) === 'hi' ? 'hi' : 'en';

    const result = await analyzeCropHealth({
      filePath: uploadedFile.path,
      mimeType: uploadedFile.mimetype,
      cropName,
      symptoms,
      district,
      language,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  } finally {
    if (uploadedFile?.path) {
      await fs.unlink(uploadedFile.path).catch(() => {});
    }
  }
}
