import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';

// Route imports
import { authRouter } from './route/authRoute.js';
import { userRouter } from './route/userRoute.js';
import { donationRouter } from './route/donationRoute.js';
import { requestRouter } from './route/requestRoute.js';
import { analyticsRouter } from './route/analyticsRoute.js';
import { adminRouter } from './route/adminRoute.js';

// Middleware imports
import { errorMiddleware, notFound } from './middleware/errorMiddleware.js';

const app = express();

// Connect to MongoDB
connectDB();

// Allow the React frontend (running on a different port, e.g. localhost:5173)
// to call this API from the browser. Without this, the browser blocks the
// requests due to the same-origin policy.
app.use(cors());

// Built-in middleware to parse incoming JSON request bodies
app.use(express.json());

// Simple health check route
app.get('/', (req, res) => {
    res.send('Food Waste Management System API is running...');
});

// Mount all route groups under their base paths
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/donations', donationRouter);
app.use('/api/requests', requestRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/admin', adminRouter);

// 404 handler - runs if no route above matched
app.use(notFound);

// Centralized error handler - must be the LAST middleware
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
