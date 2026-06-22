import express from 'express';
import { getSummary, createLog } from '../controller/analyticsController.js';
import { auth } from '../middleware/authMiddleware.js';
import { validateAnalyticsLog } from '../middleware/validator.js';

export const analyticsRouter = express.Router();

// Public dashboard stats - no login needed to view the impact numbers
analyticsRouter.get('/summary', getSummary);

// Logging a new entry requires being logged in
analyticsRouter.post('/log', auth, validateAnalyticsLog, createLog);
