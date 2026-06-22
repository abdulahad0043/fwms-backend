import express from 'express';
import { getOverview } from '../controller/adminController.js';
import { auth, authorize } from '../middleware/authMiddleware.js';

export const adminRouter = express.Router();

// Only Admins can see the full system overview (all users + donations + requests)
adminRouter.get('/overview', auth, authorize('Admin'), getOverview);
