import { Router } from 'express';
import { postAdvisorQuestion } from '../controllers/advisor.controller.js';

const router = Router();

router.post('/ask', postAdvisorQuestion);

export default router;
