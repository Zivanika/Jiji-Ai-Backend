import express from 'express';
import { askJiji, healthCheck } from '../controllers/jijiController.js';
import { askJijiValidation } from '../middleware/validation.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/ask-jiji', requireAuth, askJijiValidation, askJiji);

router.get('/health', healthCheck);

export default router;
