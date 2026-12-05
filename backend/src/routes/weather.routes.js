import { Router } from 'express';
import { getWeatherRisk, listDistricts } from '../controllers/weather.controller.js';

const router = Router();

router.get('/districts', listDistricts);
router.get('/risk', getWeatherRisk);

export default router;
