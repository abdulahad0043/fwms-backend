import express from 'express';
import {
    createRequest,
    getRequests,
    updateRequestStatus,
    deleteRequest
} from '../controller/requestController.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validator.js';

export const requestRouter = express.Router();

// Only NGOs are allowed to claim/request a donation
requestRouter.post('/', auth, authorize('NGO'), validateRequest, createRequest);

// getRequests handles BOTH cases: list all (no :id) or get one (with :id)
// Logged-in users see requests scoped to their role (handled inside controller)
requestRouter.get('/', auth, getRequests);
requestRouter.get('/:id', auth, getRequests);

// Update status (e.g. Donor/Admin marks it Accepted/Delivered)
requestRouter.put('/:id', auth, updateRequestStatus);

// Delete/cancel a request (the NGO who made it, or Admin)
requestRouter.delete('/:id', auth, deleteRequest);
