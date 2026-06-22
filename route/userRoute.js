import express from 'express';
import { createUser, getUsers, updateUser, deleteUser } from '../controller/userController.js';
import { auth } from '../middleware/authMiddleware.js';
import { validateRegister } from '../middleware/validator.js';

export const userRouter = express.Router();

// Create - registering a new user (Donor, NGO, or Admin)
userRouter.post('/', validateRegister, createUser);

// Read - get all users, or one user by id (id is optional)
userRouter.get('/', auth, getUsers);
userRouter.get('/:id', auth, getUsers);

// Update - edit your own account (or Admin can edit anyone)
userRouter.put('/:id', auth, updateUser);

// Delete - remove your own account (or Admin can remove anyone)
userRouter.delete('/:id', auth, deleteUser);
