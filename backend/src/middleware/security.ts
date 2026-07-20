import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

export const securityMiddleware = [
  helmet({
    contentSecurityPolicy: false,
  }),
];

export const authRateLimiter = rateLimit({
  windowMs: 60_000,
  max: 100,
  message: { message: 'Too many requests, please try again later.' },
});

export const jsonValidation = (req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'GET' || req.method === 'HEAD') {
    return next();
  }
  if (!req.is('application/json')) {
    return res.status(415).json({ message: 'Content type must be application/json' });
  }
  next();
};
