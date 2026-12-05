import { Router } from 'express';
import { uploadCropImage } from '../config/multer.js';
import { analyzeCropImage } from '../controllers/cropHealth.controller.js';

const router = Router();

router.post('/analyze', uploadCropImage.single('image'), analyzeCropImage);

export default router;
