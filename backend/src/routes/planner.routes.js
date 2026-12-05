import { Router } from 'express';
import { postGenerateActionPlan } from '../controllers/planner.controller.js';

const router = Router();

router.post('/generate', postGenerateActionPlan);

export default router;
