import express from 'express';
import { login } from '../controller/authController.js';
import { validateLogin } from '../middleware/validator.js';

export const authRouter = express.Router();

// POST /api/auth/login -> log in and receive a JWT
// (Creating a new account now happens through the User CRUD: POST /api/users)
authRouter.post('/login', validateLogin, login);
