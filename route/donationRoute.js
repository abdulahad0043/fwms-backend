import express from 'express';
import {
    createDonation,
    getDonations,
    updateDonation,
    deleteDonation
} from '../controller/donationController.js';
import { auth } from '../middleware/authMiddleware.js';
import { validateDonation } from '../middleware/validator.js';

export const donationRouter = express.Router();

// Public routes - anyone can browse donations
// getDonations handles BOTH cases: list all (no :id) or get one (with :id)
donationRouter.get('/', getDonations);
donationRouter.get('/:id', getDonations);

// Protected routes - must be logged in to create/edit/delete
// (ownership of a specific donation is checked inside the controller)
donationRouter.post('/', auth, validateDonation, createDonation);
donationRouter.put('/:id', auth, updateDonation);
donationRouter.delete('/:id', auth, deleteDonation);
