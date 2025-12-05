import dotenv from 'dotenv';
dotenv.config();

import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import connectDB from './config/database';
import evaluationRoutes from './routes/evaluationRoutes';
import vendorRoutes from './routes/vendorRoutes';

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to database
connectDB();

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
        status: 'ok',
        message: 'RFP Backend is running',
        timestamp: new Date().toISOString()
    });
});

// Routes
app.use('/api/rfps', evaluationRoutes);
app.use('/api/vendors', vendorRoutes);

// Error handling middleware
app.use((err: any, _req: Request, res: Response, _next: any) => {
    console.error('Error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV}`);
    // Server started
});

export default app;
