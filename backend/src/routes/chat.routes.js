import express from 'express';
import { protectRoute } from '../middleware/auth.middleware.js';
import { generateStreamTokenController } from '../controller/chat.controller.js';

const router = express.Router();

router.get('/token', protectRoute, generateStreamTokenController);

export default router;