import { Router } from 'express';
import healthRoutes from './health.routes.js';
import weatherRoutes from './weather.routes.js';
import cropHealthRoutes from './cropHealth.routes.js';
import advisorRoutes from './advisor.routes.js';
import plannerRoutes from './planner.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/weather', weatherRoutes);
router.use('/crop-health', cropHealthRoutes);
router.use('/advisor', advisorRoutes);
router.use('/planner', plannerRoutes);

export default router;
