import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import graphRoutes from './routes/graphRoutes';
import aiRoutes from './routes/aiRoutes';
import predictionRoutes from './routes/predictionRoutes';
import { securityMiddleware, authRateLimiter, jsonValidation } from './middleware/security';

export const createApp = () => {
  const app = express();

  // CORS configuration - allow frontend domain in production
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    process.env.FRONTEND_URL || '',
  ].filter(Boolean);

  app.use(cors({
    origin: process.env.NODE_ENV === 'production' ? allowedOrigins : true,
    credentials: true,
  }));
  app.use(express.json());
  app.use(morgan('combined'));
  app.use(securityMiddleware);
  app.use(authRateLimiter);
  app.use(jsonValidation);

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/graph', graphRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/predictions', predictionRoutes);

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', environment: process.env.NODE_ENV || 'development' });
  });

  app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  });

  return app;
};
